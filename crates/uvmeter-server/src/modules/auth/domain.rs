use chrono::{DateTime, Duration, Utc};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uvmeter_infra::snowflake::SnowflakeId;

use crate::modules::auth::error::AuthError;

/// 控制台账号（线上字段 snake_case）。
#[derive(Debug, Clone, Serialize)]
pub struct User {
    /// `t_users.id`（雪花 ID），接口上是字符串：超过 2^53，JS Number 装不下。
    pub user_id: SnowflakeId,
    pub email: String,
    pub name: Option<String>,
    pub avatar_url: Option<String>,
    /// 用户选过的界面语言（`"en"` / `"zh"`），null = 没选过：前端按 localStorage → 浏览器语言 → 英文兜底（i18n 第 3 期）。
    pub locale: Option<AccountLocale>,
}

/// 账号的界面语言（`t_users.locale`，2026-12-07 i18n 第 3 期）。线上与库里都是小写语言代码 `en` / `zh`，
/// 与前端的 `ContentLanguage` 同一组取值（两边一起改）；`zh-CN` 这类地区标签只在前端的 `<html lang>` / hreflang 用，不进这里。
///
/// 只认这两个精确取值：值都来自前端写死的选项，认不出说明是前端的 bug，回 `ERR_AUTH_LOCALE_INVALID` 让它露出来，
/// 不悄悄归并（meme 按主语言子标签归并，是因为它还要读 `Accept-Language`；本仓后端不做语言协商，见系统设计 §2「报错」）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum AccountLocale {
    En,
    Zh,
}

impl AccountLocale {
    /// 认不出的语言回 `None`。库里的值也走这里：应用层是唯一的校验，万一有认不出的旧值，当作没选过。
    pub fn parse(raw: &str) -> Option<Self> {
        match raw {
            "en" => Some(Self::En),
            "zh" => Some(Self::Zh),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::En => "en",
            Self::Zh => "zh",
        }
    }

    /// 免登录请求（注册、登录、忘记密码、再发确认信）里可选的 `locale`：没带是 `Ok(None)`，带了却认不出是错。
    pub fn requested(raw: Option<&str>) -> Result<Option<Self>, AuthError> {
        raw.map(|value| Self::parse(value).ok_or(AuthError::LocaleInvalid)).transpose()
    }

    /// 账号邮件用哪种语言：账号上选过的 → 这次请求带的（还没登录，前端带上当前界面语言）→ 英文。
    /// 账号优先：同一个邮箱的主人选过语言，别人在另一种语言的注册页上填了他的邮箱，信仍按主人的语言发。
    pub fn for_mail(account: Option<Self>, requested: Option<Self>) -> Self {
        account.or(requested).unwrap_or(Self::En)
    }
}

/// `PATCH /api/auth/me` 请求体（控制台顶条「Language」）。`locale` 缺省或为 null 也按非法取值回业务错误：
/// 契约里只有「选一种语言」，没有「清掉偏好」（与 meme 不同，那边 null = 恢复跟随浏览器）。
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateMeRequest {
    #[serde(default)]
    pub locale: Option<String>,
}

/// `POST /api/auth/google` 请求体。
#[derive(Debug, Clone, Deserialize)]
pub struct GoogleLoginRequest {
    /// Google 回调带回的授权码。
    pub code: String,
    /// 发起授权时用的回调地址：换码时必须逐字一致，所以由前端原样回传。
    pub redirect_uri: String,
}

/// 登录态响应（`GET /api/auth/me`、`POST /api/auth/google`、邮箱登录 / 确认 / 重设成功）。会话令牌只在 HttpOnly cookie 里，前端读不到也不需要读。
#[derive(Debug, Clone, Serialize)]
pub struct SessionView {
    /// 当前用户；访客为 null（`/auth/me` 对访客回 200 + null，不回 401 —— 公开页要拿到下面的开关）。
    pub user: Option<User>,
    /// 免费内测开关（`UVMETER_BILLING__FREE_BETA`，取自 `SubscriptionService::free_beta`）。放在这里是因为每个页面
    /// 都会调 `/auth/me`、访客也调：定价页的内测横幅与控制台都读它，前端不另设开关（2026-12-04 产品负责人：
    /// 「把后端配置的开关，通过用户信息接口返回，共用一个逻辑」）。
    pub free_beta: bool,
    /// 内测按日期结束的时刻（`UVMETER_BILLING__FREE_BETA_ENDS`）；定价页的通知期横幅（07f）、控制台的通知条（10k）
    /// 与结束后的说明（10l）读它。不限期内测或正常收费时为 null。
    pub free_beta_ends_at: Option<DateTime<Utc>>,
}

/// 登出响应。
#[derive(Debug, Clone, Serialize)]
pub struct LogoutView {
    pub logged_out: bool,
}

/// 规范化后的邮箱：去掉首尾空白、转小写。一个邮箱一个账号（`t_users_email_key` 按 `lower(email)` 唯一），
/// 所以比较、查找、频率限制都用这个形式。
///
/// 只做最粗的检查（一个 `@`、两边不空、域名里有点、没有空白、不超过 254 字）：地址对不对最终由确认邮件说了算，
/// 规则写细了只会把合法的少见地址挡在外面。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EmailAddress(String);

impl EmailAddress {
    /// RFC 5321 的路径上限。
    const MAX_LEN: usize = 254;

    pub fn parse(raw: &str) -> Option<Self> {
        let email = raw.trim().to_lowercase();
        if email.is_empty() || email.len() > Self::MAX_LEN || email.chars().any(char::is_whitespace) {
            return None;
        }
        let (local, domain) = email.split_once('@')?;
        if local.is_empty() || domain.contains('@') || !domain.contains('.') || domain.starts_with('.') || domain.ends_with('.') {
            return None;
        }
        Some(Self(email))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// 频率限制表里存的形式（SHA-256 十六进制）：没注册的邮箱也会被记一笔，不留明文。
    pub fn hash(&self) -> String {
        hex::encode(Sha256::digest(self.0.as_bytes()))
    }
}

/// 邮件里一次性链接的用途（`t_auth_tokens.purpose`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AuthTokenPurpose {
    /// 确认邮箱（注册后、或没确认就登录时）。
    VerifyEmail,
    /// 重设密码（也是只用过 Google 的账号设第一个密码的路）。
    ResetPassword,
}

impl AuthTokenPurpose {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::VerifyEmail => "verify_email",
            Self::ResetPassword => "reset_password",
        }
    }

    /// 链接多久失效（设计稿 02l「24 hours」、02p「1 hour」）：重设密码能改登录方式，给得短。
    pub fn ttl(self) -> Duration {
        match self {
            Self::VerifyEmail => Duration::hours(24),
            Self::ResetPassword => Duration::hours(1),
        }
    }
}

/// 频率限制记的是哪种事（`t_auth_throttle.kind`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ThrottleKind {
    /// 一次输错密码。
    SignInFailed,
    /// 发出一封账号邮件（确认、重设、已有账号）。
    EmailSent,
}

impl ThrottleKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::SignInFailed => "sign_in_failed",
            Self::EmailSent => "email_sent",
        }
    }
}

/// `POST /api/auth/email/sign-up` 与 `/sign-in` 的请求体。
#[derive(Debug, Clone, Deserialize)]
pub struct EmailPasswordRequest {
    pub email: String,
    pub password: String,
    /// Cloudflare Turnstile 小部件给的令牌（一次性，5 分钟内有效）。
    pub turnstile_token: String,
    /// 可选：当前界面语言（`AccountLocale`）。注册时写进新账号；两个接口顺手发确认信时，账号没选过语言就按它发。
    #[serde(default)]
    pub locale: Option<String>,
}

/// `POST /api/auth/email/forgot` 与 `/resend` 的请求体：只要邮箱，回话一律相同（不透露有没有这个账号）。
#[derive(Debug, Clone, Deserialize)]
pub struct EmailOnlyRequest {
    pub email: String,
    pub turnstile_token: String,
    /// 可选：当前界面语言，账号没选过语言时信按它发（`AccountLocale::for_mail`）。
    #[serde(default)]
    pub locale: Option<String>,
}

/// `POST /api/auth/email/verify` 的请求体：确认链接里的令牌（前端从地址的 `#token=` 读出，不进服务器日志与 Referer）。
#[derive(Debug, Clone, Deserialize)]
pub struct LinkTokenRequest {
    pub token: String,
}

/// `POST /api/auth/email/reset` 的请求体。
#[derive(Debug, Clone, Deserialize)]
pub struct ResetPasswordRequest {
    pub token: String,
    pub password: String,
}

/// `POST /api/auth/email/reset/peek` 的响应：重设链接还能用，属于哪个邮箱（02q 的「For 邮箱」）。
#[derive(Debug, Clone, Serialize)]
pub struct ResetPeekView {
    pub email: String,
}

/// 「收到了」：注册、忘记密码、再发一封确认信的响应。不管邮箱有没有账号、信发没发（被频率限制挡下），都回这一个。
#[derive(Debug, Clone, Serialize)]
pub struct AcceptedView {
    pub accepted: bool,
}
