use axum::extract::State;
use axum_extra::extract::CookieJar;

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::ApiJson;
use crate::http::state::AppState;
use crate::modules::auth::current_user::CurrentUser;
use crate::modules::auth::domain::{GoogleLoginRequest, LogoutView, SessionView, UpdateMeRequest, User};
use crate::modules::auth::session_cookie::SessionCookie;

/// 登录接口（挂在 `/api` 下）。
pub struct AuthController;

impl AuthController {
    /// `POST /api/auth/google`：授权码换会话，会话令牌只通过 `Set-Cookie` 下发。
    pub async fn google(
        State(state): State<AppState>,
        jar: CookieJar,
        ApiJson(request): ApiJson<GoogleLoginRequest>,
    ) -> Result<(CookieJar, ApiOk<SessionView>), ApiError> {
        let (user, token) = state.auth.login_with_google(&request).await?;
        let jar = jar.add(state.session_cookie.issue(token));
        Ok((jar, ApiOk(AuthController::session(&state, Some(user)))))
    }

    /// `POST /api/auth/logout`：免登录（过期会话也要能登出），幂等。
    pub async fn logout(
        State(state): State<AppState>,
        jar: CookieJar,
    ) -> Result<(CookieJar, ApiOk<LogoutView>), ApiError> {
        if let Some(token) = SessionCookie::read(&jar) {
            state.auth.logout(&token).await?;
        }
        let jar = jar.add(state.session_cookie.cleared());
        Ok((jar, ApiOk(LogoutView { logged_out: true })))
    }

    /// `GET /api/auth/me`：免登录。访客回 `user: null`（2026-12-04 起，原来回 401），这样公开页的访客也拿得到 `free_beta`。
    pub async fn me(State(state): State<AppState>, user: Option<CurrentUser>) -> ApiOk<SessionView> {
        ApiOk(AuthController::session(&state, user.map(|CurrentUser(user)| user)))
    }

    /// `PATCH /api/auth/me`：改界面语言，回改后的登录态（与 `GET` 同形，前端直接替换手里的 me）。
    pub async fn update_me(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        ApiJson(request): ApiJson<UpdateMeRequest>,
    ) -> Result<ApiOk<SessionView>, ApiError> {
        let user = state
            .auth
            .update_locale(user.user_id.0, request.locale.as_deref())
            .await?;
        Ok(ApiOk(AuthController::session(&state, Some(user))))
    }

    /// 登录态响应：内测开关只从计费域取一次，各登录接口（含 `EmailAuthController`）共用。
    pub fn session(state: &AppState, user: Option<User>) -> SessionView {
        SessionView {
            user,
            free_beta: state.subscription.free_beta(),
            free_beta_ends_at: state.subscription.free_beta_ends_at(),
        }
    }
}
