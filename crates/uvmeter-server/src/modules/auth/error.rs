use crate::http::error::ApiError;

/// 登录域的业务错误（码段 `x01xx`：前三位是 HTTP 语义，后两位是模块内序号）。
///
/// 40301（`ERR_AUTH_EMAIL_NOT_ALLOWED`，邮箱不在允许名单）随允许名单一起于 2026-12-03 去掉，号码作废不复用：
/// 旧版前端可能还缓存着对它的处理，挪给别的错误会显示错的文案。
#[derive(Debug, Clone, Copy)]
pub enum AuthError {
    /// 回调地址不是本站的：防止把授权码换给别的站点。
    InvalidRedirect,
    /// Google 换码失败（授权码过期、已用过、回调地址不一致等）。
    GoogleExchangeFailed,
    /// Google 账号邮箱未验证。
    EmailUnverified,
    /// 服务端没配 Google 凭据。
    GoogleNotConfigured,
    /// 账号已被删除（软删除）：同一个 Google 账号再登录不复活、也不另建新号。
    AccountDeleted,
    /// Cloudflare Turnstile 没通过（设计稿 02j）。
    HumanCheckFailed,
    /// 密码不够长或太长（设计稿 02k / 02q 的就地提示，前端先拦一道）。
    PasswordLength,
    /// 不像邮箱地址。
    EmailInvalid,
    /// 邮箱或密码不对（设计稿 02f）：不说是哪一个错，免得被用来试出谁有账号。
    InvalidCredentials,
    /// 密码对了，但邮箱还没确认（设计稿 02g）：已经顺手重发了确认信（受频率限制）。
    EmailNotConfirmed,
    /// 这个邮箱输错密码太多次（设计稿 02i）：15 分钟内 5 次。
    TooManyAttempts,
    /// 链接过期、用过或不存在（设计稿 02n / 02r）。
    LinkExpired,
    /// 服务端没配 Turnstile 密钥，或问不到 Cloudflare：不能在没有防刷的情况下放行（设计稿 02e 的说法）。
    EmailAuthUnavailable,
    /// 界面语言不是 `en` / `zh`（`PATCH /api/auth/me` 与注册等请求的 `locale`，2026-12-07 i18n 第 3 期）。
    /// 正常操作走不到：取值都来自前端写死的选项，出现了就是前端的 bug。
    LocaleInvalid,
}

impl From<AuthError> for ApiError {
    fn from(err: AuthError) -> Self {
        match err {
            AuthError::InvalidRedirect => {
                ApiError::business(40001, "ERR_AUTH_REDIRECT_INVALID", "Invalid OAuth redirect address.")
            }
            AuthError::GoogleExchangeFailed => ApiError::business(
                40101,
                "ERR_AUTH_GOOGLE_EXCHANGE",
                "Google sign-in failed. Please try again.",
            ),
            AuthError::EmailUnverified => ApiError::business(
                40102,
                "ERR_AUTH_EMAIL_UNVERIFIED",
                "This Google account's email is not verified.",
            ),
            AuthError::AccountDeleted => {
                ApiError::business(40302, "ERR_AUTH_ACCOUNT_DELETED", "This account has been deleted.")
            }
            AuthError::GoogleNotConfigured => ApiError::business(
                50301,
                "ERR_AUTH_GOOGLE_UNCONFIGURED",
                "Google sign-in is not configured on this server.",
            ),
            AuthError::HumanCheckFailed => {
                ApiError::business(40002, "ERR_AUTH_HUMAN_CHECK", "We couldn't check that you're a person.")
            }
            AuthError::PasswordLength => ApiError::business(
                40003,
                "ERR_AUTH_PASSWORD_LENGTH",
                "Use a password of at least 8 characters.",
            ),
            AuthError::EmailInvalid => {
                ApiError::business(40004, "ERR_AUTH_EMAIL_INVALID", "That doesn't look like an email address.")
            }
            AuthError::InvalidCredentials => ApiError::business(
                40103,
                "ERR_AUTH_CREDENTIALS",
                "That email and password don't match.",
            ),
            AuthError::EmailNotConfirmed => {
                ApiError::business(40303, "ERR_AUTH_EMAIL_NOT_CONFIRMED", "Confirm your email first.")
            }
            AuthError::LinkExpired => {
                ApiError::business(41001, "ERR_AUTH_LINK_EXPIRED", "This link has expired or was already used.")
            }
            AuthError::TooManyAttempts => {
                ApiError::business(42901, "ERR_AUTH_TOO_MANY", "Too many tries for this email.")
            }
            AuthError::EmailAuthUnavailable => ApiError::business(
                50302,
                "ERR_AUTH_EMAIL_UNAVAILABLE",
                "Email sign-in isn't working right now.",
            ),
            AuthError::LocaleInvalid => {
                ApiError::business(40005, "ERR_AUTH_LOCALE_INVALID", "That language isn't supported.")
            }
        }
    }
}
