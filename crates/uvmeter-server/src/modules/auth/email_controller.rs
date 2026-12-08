use axum::extract::State;
use axum_extra::extract::CookieJar;

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::ApiJson;
use crate::http::state::AppState;
use crate::modules::auth::controller::AuthController;
use crate::modules::auth::domain::{
    AcceptedView, EmailOnlyRequest, EmailPasswordRequest, LinkTokenRequest, ResetPasswordRequest, ResetPeekView, SessionView,
    User,
};

/// 邮箱 + 密码登录的接口（挂在 `/api/auth/email` 下，全部免登录）。登录成功的几个接口与 Google 登录一样，
/// 会话令牌只经 `Set-Cookie` 下发，响应体是登录态（`SessionView`）。
pub struct EmailAuthController;

impl EmailAuthController {
    /// `POST /api/auth/email/sign-up`：回「收到了」，不说邮箱有没有被用过。
    pub async fn sign_up(
        State(state): State<AppState>,
        ApiJson(request): ApiJson<EmailPasswordRequest>,
    ) -> Result<ApiOk<AcceptedView>, ApiError> {
        state
            .email_auth
            .sign_up(
                &request.email,
                &request.password,
                &request.turnstile_token,
                request.locale.as_deref(),
            )
            .await?;
        Ok(ApiOk(AcceptedView { accepted: true }))
    }

    /// `POST /api/auth/email/verify`：确认邮箱并登录。
    pub async fn verify(
        State(state): State<AppState>,
        jar: CookieJar,
        ApiJson(request): ApiJson<LinkTokenRequest>,
    ) -> Result<(CookieJar, ApiOk<SessionView>), ApiError> {
        let signed_in = state.email_auth.verify_email(&request.token).await?;
        Ok(Self::signed_in(&state, jar, signed_in))
    }

    /// `POST /api/auth/email/sign-in`。
    pub async fn sign_in(
        State(state): State<AppState>,
        jar: CookieJar,
        ApiJson(request): ApiJson<EmailPasswordRequest>,
    ) -> Result<(CookieJar, ApiOk<SessionView>), ApiError> {
        let signed_in = state
            .email_auth
            .sign_in(
                &request.email,
                &request.password,
                &request.turnstile_token,
                request.locale.as_deref(),
            )
            .await?;
        Ok(Self::signed_in(&state, jar, signed_in))
    }

    /// `POST /api/auth/email/resend`：再发一封确认信，回话同注册。
    pub async fn resend(
        State(state): State<AppState>,
        ApiJson(request): ApiJson<EmailOnlyRequest>,
    ) -> Result<ApiOk<AcceptedView>, ApiError> {
        state
            .email_auth
            .resend_confirm(&request.email, &request.turnstile_token, request.locale.as_deref())
            .await?;
        Ok(ApiOk(AcceptedView { accepted: true }))
    }

    /// `POST /api/auth/email/forgot`：回话同注册。
    pub async fn forgot(
        State(state): State<AppState>,
        ApiJson(request): ApiJson<EmailOnlyRequest>,
    ) -> Result<ApiOk<AcceptedView>, ApiError> {
        state
            .email_auth
            .forgot_password(&request.email, &request.turnstile_token, request.locale.as_deref())
            .await?;
        Ok(ApiOk(AcceptedView { accepted: true }))
    }

    /// `POST /api/auth/email/reset/peek`：重设链接还能不能用（不消耗）。
    pub async fn reset_peek(
        State(state): State<AppState>,
        ApiJson(request): ApiJson<LinkTokenRequest>,
    ) -> Result<ApiOk<ResetPeekView>, ApiError> {
        let email = state.email_auth.peek_reset(&request.token).await?;
        Ok(ApiOk(ResetPeekView { email }))
    }

    /// `POST /api/auth/email/reset`：设新密码并登录（其它设备的会话全部登出）。
    pub async fn reset(
        State(state): State<AppState>,
        jar: CookieJar,
        ApiJson(request): ApiJson<ResetPasswordRequest>,
    ) -> Result<(CookieJar, ApiOk<SessionView>), ApiError> {
        let signed_in = state
            .email_auth
            .reset_password(&request.token, &request.password)
            .await?;
        Ok(Self::signed_in(&state, jar, signed_in))
    }

    fn signed_in(state: &AppState, jar: CookieJar, (user, token): (User, String)) -> (CookieJar, ApiOk<SessionView>) {
        let jar = jar.add(state.session_cookie.issue(token));
        (jar, ApiOk(AuthController::session(state, Some(user))))
    }
}
