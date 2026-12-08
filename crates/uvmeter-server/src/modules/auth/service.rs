use chrono::{Duration, Utc};
use tracing::warn;
use uvmeter_infra::google::GoogleOAuthClient;

use crate::config::AuthConfig;
use crate::http::error::ApiError;
use crate::modules::auth::domain::{AccountLocale, GoogleLoginRequest, User};
use crate::modules::auth::error::AuthError;
use crate::modules::auth::opaque_token::OpaqueToken;
use crate::modules::auth::session_repository::SessionRepository;
use crate::modules::auth::user_repository::UserRepository;

/// 登录业务的公共部分：Google 登录、会话（开、查、登出）。邮箱 + 密码在 `EmailAuthService`，开会话借这里的 [`Self::open_session`]。
///
/// 任何邮箱已验证的 Google 账号都能登录（2026-12-03 产品决定，去掉了原来的允许邮箱名单 `ALLOWED_EMAILS`）。
#[derive(Debug, Clone)]
pub struct AuthService {
    google: Option<GoogleOAuthClient>,
    users: UserRepository,
    sessions: SessionRepository,
    /// 回调地址必须是 `{app_base_url}/oauth/callback`。
    callback_url: String,
    session_days: i64,
}

impl AuthService {
    pub fn new(
        google: Option<GoogleOAuthClient>,
        users: UserRepository,
        sessions: SessionRepository,
        config: &AuthConfig,
    ) -> Self {
        Self {
            google,
            users,
            sessions,
            callback_url: format!("{}/oauth/callback", config.app_base_url.trim_end_matches('/')),
            session_days: config.session_days,
        }
    }

    /// Google 登录。成功返回用户与会话令牌明文（由调用方写进 cookie）。同一邮箱已有的账号（邮箱注册的）直接进那个账号，
    /// 见 `UserRepository::sign_in_google`。
    pub async fn login_with_google(&self, request: &GoogleLoginRequest) -> Result<(User, String), ApiError> {
        // 回调地址逐字比对：它决定授权码换给谁，不能信前端随便传。
        if request.redirect_uri != self.callback_url {
            return Err(AuthError::InvalidRedirect.into());
        }
        let google = self.google.as_ref().ok_or(AuthError::GoogleNotConfigured)?;
        let claims = match google.exchange_code(&request.code, &request.redirect_uri).await {
            Ok(claims) => claims,
            Err(err) => {
                warn!(error = ?err, "google code exchange failed");
                return Err(AuthError::GoogleExchangeFailed.into());
            }
        };
        if !claims.email_verified {
            return Err(AuthError::EmailUnverified.into());
        }

        let user = self
            .users
            .sign_in_google(&claims)
            .await?
            .ok_or(AuthError::AccountDeleted)?;
        let raw = self.open_session(user.user_id.0).await?;
        Ok((user, raw))
    }

    /// 给账号开一个会话，返回令牌明文（调用方写进 cookie）。
    pub async fn open_session(&self, user_id: i64) -> anyhow::Result<String> {
        let (raw, hash) = OpaqueToken::generate();
        let expires_at = Utc::now() + Duration::days(self.session_days);
        self.sessions.create(&hash, user_id, expires_at.timestamp_millis()).await?;
        Ok(raw)
    }

    /// 登出账号的全部会话（重设密码时）。
    pub async fn revoke_all_sessions(&self, user_id: i64) -> anyhow::Result<()> {
        self.sessions.revoke_all(user_id).await
    }

    /// 改界面语言（`PATCH /api/auth/me`，控制台顶条「Language」）。`raw` 缺省或认不出回 `LocaleInvalid`；
    /// 账号在这期间被删了回「账号已删除」。
    pub async fn update_locale(&self, user_id: i64, raw: Option<&str>) -> Result<User, ApiError> {
        let locale = raw.and_then(AccountLocale::parse).ok_or(AuthError::LocaleInvalid)?;
        let user = self
            .users
            .set_locale(user_id, locale)
            .await?
            .ok_or(AuthError::AccountDeleted)?;
        Ok(user)
    }

    /// 由会话令牌明文取当前用户；令牌不存在或已过期返回 `None`。
    pub async fn user_for_token(&self, raw: &str) -> Result<Option<User>, ApiError> {
        Ok(self.sessions.find_user(&OpaqueToken::hash(raw)).await?)
    }

    /// 登出：软删除会话（不做物理删除）。幂等，会话不存在也算成功。
    pub async fn logout(&self, raw: &str) -> Result<(), ApiError> {
        Ok(self.sessions.revoke(&OpaqueToken::hash(raw)).await?)
    }
}
