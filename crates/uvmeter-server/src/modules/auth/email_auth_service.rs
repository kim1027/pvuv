use tracing::warn;
use uvmeter_infra::cloudflare::turnstile::TurnstileVerifier;

use crate::http::error::ApiError;
use crate::modules::auth::auth_mailer::AuthMailer;
use crate::modules::auth::auth_throttle::AuthThrottle;
use crate::modules::auth::auth_token_repository::AuthTokenRepository;
use crate::modules::auth::domain::{AccountLocale, AuthTokenPurpose, EmailAddress, User};
use crate::modules::auth::error::AuthError;
use crate::modules::auth::password::PasswordHasher;
use crate::modules::auth::service::AuthService;
use crate::modules::auth::user_repository::UserRepository;

/// 邮箱 + 密码登录（2026-12-05，设计稿 02 / 02f–02s）：注册、确认邮箱、登录、再发确认信、忘记密码、重设密码。
///
/// 守住的几条（设计稿 02 文件头）：
/// - **不暴露谁有账号**：注册、忘记密码、再发确认信一律回「收到了」；拿已注册的邮箱注册时改发「你已经有账号了」的信；
///   登录失败只说「邮箱和密码对不上」，不说哪一半错；账号不存在时也算一次哈希（`PasswordHasher::verify`），响应快慢一样。
/// - **防刷**：会发信、能被拿来试密码的四个接口（注册、登录、再发、忘记）先过 Cloudflare Turnstile，再读表单；
///   之上再按邮箱限频（`AuthThrottle`）。没配 Turnstile 密钥就不开放这些接口（`EmailAuthUnavailable`）。
/// - **一个邮箱一个账号**：与 Google 登录共用 `t_users`，见 `UserRepository::sign_in_google`。
///
/// 发信失败只记日志、不告诉用户（告诉了就等于说出了「这个邮箱有账号」）；用户收不到会点「再发一封」。
#[derive(Debug, Clone)]
pub struct EmailAuthService {
    auth: AuthService,
    users: UserRepository,
    tokens: AuthTokenRepository,
    throttle: AuthThrottle,
    passwords: PasswordHasher,
    mailer: AuthMailer,
    turnstile: Option<TurnstileVerifier>,
}

impl EmailAuthService {
    pub fn new(
        auth: AuthService,
        users: UserRepository,
        tokens: AuthTokenRepository,
        throttle: AuthThrottle,
        passwords: PasswordHasher,
        mailer: AuthMailer,
        turnstile: Option<TurnstileVerifier>,
    ) -> Self {
        Self {
            auth,
            users,
            tokens,
            throttle,
            passwords,
            mailer,
            turnstile,
        }
    }

    /// 注册（02k → 02l）。邮箱没人用：建号（未确认，记下注册页的语言 `locale`）并发确认信；有人用、已确认：发「你已经有账号了」；
    /// 有人用、还没确认：换成这次的密码与语言再发确认信（见下）；账号已删除：什么都不做。四种情况回话相同。
    /// 信的语言见 `AccountLocale::for_mail`。
    pub async fn sign_up(
        &self,
        email: &str,
        password: &str,
        turnstile_token: &str,
        locale: Option<&str>,
    ) -> Result<(), ApiError> {
        // 语言先查：认不出是前端的 bug，不值得白白用掉一次性的 Turnstile 令牌
        let requested = AccountLocale::requested(locale)?;
        self.human_check(turnstile_token).await?;
        let email = EmailAddress::parse(email).ok_or(AuthError::EmailInvalid)?;
        PasswordHasher::check(password)?;
        let hash = self.passwords.hash(password).await?;

        let existing = match self.users.find_by_email(&email).await? {
            Some(found) => Some(found),
            None => match self.users.insert_password(&email, &hash, requested).await? {
                Some(created) => {
                    let mail_locale = AccountLocale::for_mail(created.account_locale(), requested);
                    self.send_confirm(&email, created.id, mail_locale).await;
                    return Ok(());
                }
                // 同一邮箱的另一个注册请求刚刚建了号：按已有账号处理
                None => self.users.find_by_email(&email).await?,
            },
        };
        let Some(found) = existing else {
            return Ok(());
        };
        if found.deleted_at != 0 {
            return Ok(());
        }
        if found.email_verified_at != 0 {
            let mail_locale = AccountLocale::for_mail(found.account_locale(), requested);
            self.send_guarded(&email, self.mailer.send_already_registered(&email, mail_locale))
                .await;
            return Ok(());
        }
        // 还没确认的账号又注册了一次：以最后一次的密码为准。抢先拿别人邮箱注册的人设的密码，会被邮箱主人这次注册覆盖掉
        // （确认链接只到得了邮箱主人手里）；只用 Google 建的账号一定已确认，走不到这里。
        // 语言同理以这一次为准（这一次带了才改），信也按这一次的语言发
        self.users.set_password(found.id, &hash).await?;
        if let Some(chosen) = requested {
            self.users.set_locale(found.id, chosen).await?;
        }
        // 刚把这一次的语言写进了账号：账号上的语言就是它，没带才是原来的
        let account_locale = requested.or(found.account_locale());
        let mail_locale = AccountLocale::for_mail(account_locale, requested);
        self.send_confirm(&email, found.id, mail_locale).await;
        Ok(())
    }

    /// 点确认链接（02m）：确认邮箱并登录。链接过期、用过或不存在回 02n。
    pub async fn verify_email(&self, token: &str) -> Result<(User, String), ApiError> {
        let user_id = self
            .tokens
            .consume(token, AuthTokenPurpose::VerifyEmail)
            .await?
            .ok_or(AuthError::LinkExpired)?;
        self.users.mark_verified(user_id).await?;
        self.sign_in_user(user_id).await
    }

    /// 登录（02 / 02f / 02g / 02i）。`locale` 只用于没确认邮箱时顺手重发的确认信（账号没选过语言时按它发），不写进账号。
    pub async fn sign_in(
        &self,
        email: &str,
        password: &str,
        turnstile_token: &str,
        locale: Option<&str>,
    ) -> Result<(User, String), ApiError> {
        let requested = AccountLocale::requested(locale)?;
        self.human_check(turnstile_token).await?;
        let Some(email) = EmailAddress::parse(email) else {
            return Err(AuthError::InvalidCredentials.into());
        };
        // 锁着的时候连对的密码也不收：否则撞库脚本只要慢一点就能一直试下去
        if self.throttle.sign_in_locked(&email).await? {
            return Err(AuthError::TooManyAttempts.into());
        }
        let found = self.users.find_by_email(&email).await?;
        let stored = found.as_ref().and_then(|row| row.password_hash.as_deref());
        if !self.passwords.verify(password, stored).await {
            self.throttle.record_failure(&email).await?;
            return Err(AuthError::InvalidCredentials.into());
        }
        let Some(found) = found else {
            return Err(AuthError::InvalidCredentials.into());
        };
        if found.deleted_at != 0 {
            return Err(AuthError::AccountDeleted.into());
        }
        if found.email_verified_at == 0 {
            // 02n 的说法「sign in and we'll send a fresh one」：顺手再发一封（受限频）
            let mail_locale = AccountLocale::for_mail(found.account_locale(), requested);
            self.send_confirm(&email, found.id, mail_locale).await;
            return Err(AuthError::EmailNotConfirmed.into());
        }
        self.sign_in_user(found.id).await
    }

    /// 再发一封确认信（02g「Send a new link」、02l「Send again」）。只有设了密码、还没确认的账号会收到。
    pub async fn resend_confirm(&self, email: &str, turnstile_token: &str, locale: Option<&str>) -> Result<(), ApiError> {
        let requested = AccountLocale::requested(locale)?;
        self.human_check(turnstile_token).await?;
        let Some(email) = EmailAddress::parse(email) else {
            return Ok(());
        };
        let pending = self
            .users
            .find_by_email(&email)
            .await?
            .filter(|row| row.deleted_at == 0 && row.email_verified_at == 0);
        if let Some(found) = pending {
            let mail_locale = AccountLocale::for_mail(found.account_locale(), requested);
            self.send_confirm(&email, found.id, mail_locale).await;
        }
        Ok(())
    }

    /// 忘记密码（02o → 02p）。账号在就发重设信（只用过 Google 的账号也发：这是它设第一个密码的路）。
    pub async fn forgot_password(&self, email: &str, turnstile_token: &str, locale: Option<&str>) -> Result<(), ApiError> {
        let requested = AccountLocale::requested(locale)?;
        self.human_check(turnstile_token).await?;
        let Some(email) = EmailAddress::parse(email) else {
            return Ok(());
        };
        let Some(found) = self.users.find_by_email(&email).await?.filter(|row| row.deleted_at == 0) else {
            return Ok(());
        };
        if !self.throttle.take_send(&email).await? {
            return Ok(());
        }
        let token = self.tokens.issue(found.id, AuthTokenPurpose::ResetPassword).await?;
        let mail_locale = AccountLocale::for_mail(found.account_locale(), requested);
        if let Err(err) = self.mailer.send_reset(&email, &token, mail_locale).await {
            warn!(error = ?err, "send reset email failed");
        }
        Ok(())
    }

    /// 打开重设页时先看链接还能不能用（02q 显示「For 邮箱」，不能用直接显示 02r，不用等填完密码）。不消耗链接。
    pub async fn peek_reset(&self, token: &str) -> Result<String, ApiError> {
        let user_id = self
            .tokens
            .peek(token, AuthTokenPurpose::ResetPassword)
            .await?
            .ok_or(AuthError::LinkExpired)?;
        let found = self.users.find_alive(user_id).await?.ok_or(AuthError::LinkExpired)?;
        Ok(found.email)
    }

    /// 重设密码（02q）：换密码、邮箱算已确认（链接到了邮箱里）、作废别的重设链接、登出其它设备，再登录这一台。
    pub async fn reset_password(&self, token: &str, password: &str) -> Result<(User, String), ApiError> {
        // 先查长度再用链接：密码太短不能把链接白白用掉
        PasswordHasher::check(password)?;
        let user_id = self
            .tokens
            .consume(token, AuthTokenPurpose::ResetPassword)
            .await?
            .ok_or(AuthError::LinkExpired)?;
        let hash = self.passwords.hash(password).await?;
        self.users.set_password(user_id, &hash).await?;
        self.users.mark_verified(user_id).await?;
        self.tokens.revoke(user_id, AuthTokenPurpose::ResetPassword).await?;
        self.auth.revoke_all_sessions(user_id).await?;
        self.sign_in_user(user_id).await
    }

    /// 开会话并记一次登录。账号在这期间被删了回「账号已删除」。
    async fn sign_in_user(&self, user_id: i64) -> Result<(User, String), ApiError> {
        let found = self.users.find_alive(user_id).await?.ok_or(AuthError::AccountDeleted)?;
        self.users.touch_login(user_id).await?;
        let raw = self.auth.open_session(user_id).await?;
        Ok((User::from(found), raw))
    }

    /// Turnstile 校验。没配密钥、或问不到 Cloudflare：不放行（`EmailAuthUnavailable`，设计稿 02e 的说法）。
    async fn human_check(&self, token: &str) -> Result<(), AuthError> {
        let verifier = self.turnstile.as_ref().ok_or(AuthError::EmailAuthUnavailable)?;
        let outcome = verifier.verify(token).await.map_err(|err| {
            warn!(error = ?err, "turnstile siteverify failed");
            AuthError::EmailAuthUnavailable
        })?;
        if !outcome.success {
            warn!(codes = ?outcome.error_codes, "turnstile check rejected");
            return Err(AuthError::HumanCheckFailed);
        }
        Ok(())
    }

    /// 发确认信（受限频）。发信失败只记日志。
    async fn send_confirm(&self, email: &EmailAddress, user_id: i64, locale: AccountLocale) {
        let sent = async {
            if !self.throttle.take_send(email).await? {
                return Ok(());
            }
            let token = self.tokens.issue(user_id, AuthTokenPurpose::VerifyEmail).await?;
            self.mailer.send_confirm(email, &token, locale).await
        };
        if let Err(err) = sent.await {
            warn!(error = ?err, "send confirm email failed");
        }
    }

    /// 发一封不带链接的信（受限频）。发信失败只记日志。
    async fn send_guarded(&self, email: &EmailAddress, send: impl Future<Output = anyhow::Result<()>>) {
        let sent = async {
            if !self.throttle.take_send(email).await? {
                return Ok(());
            }
            send.await
        };
        if let Err(err) = sent.await {
            warn!(error = ?err, "send account email failed");
        }
    }
}
