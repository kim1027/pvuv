use axum::extract::{Path, State};

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::{ApiJson, ApiQuery};
use crate::http::state::AppState;
use crate::modules::auth::current_user::CurrentUser;
use crate::modules::goal::domain::{
    Goal, GoalChanges, GoalDeleted, GoalInput, GoalsReport, GoalsReportQuery, SeenEvent, SeenEventsQuery, SeenPage, SeenPagesQuery,
};

/// 目标接口（挂在 `/api` 下，需要登录且站点属于当前账号）。
pub struct GoalController;

impl GoalController {
    /// `GET /api/sites/{site_id}/goals`
    pub async fn list(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
    ) -> Result<ApiOk<Vec<Goal>>, ApiError> {
        Ok(ApiOk(state.goals.list(&user, &site_id).await?))
    }

    /// `POST /api/sites/{site_id}/goals`（M4）
    pub async fn create(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiJson(input): ApiJson<GoalInput>,
    ) -> Result<ApiOk<Goal>, ApiError> {
        Ok(ApiOk(state.goals.create(&user, &site_id, input).await?))
    }

    /// `PATCH /api/sites/{site_id}/goals/{goal_id}`（M4 编辑）
    pub async fn update(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path((site_id, goal_id)): Path<(String, String)>,
        ApiJson(changes): ApiJson<GoalChanges>,
    ) -> Result<ApiOk<Goal>, ApiError> {
        Ok(ApiOk(state.goals.update(&user, &site_id, &goal_id, changes).await?))
    }

    /// `DELETE /api/sites/{site_id}/goals/{goal_id}`（M4b）
    pub async fn delete(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path((site_id, goal_id)): Path<(String, String)>,
    ) -> Result<ApiOk<GoalDeleted>, ApiError> {
        state.goals.delete(&user, &site_id, &goal_id).await?;
        Ok(ApiOk(GoalDeleted { goal_id }))
    }

    /// `GET /api/sites/{site_id}/reports/goals?period_days=&filter=&goal_id=&by=&credit=`（15）
    pub async fn report(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<GoalsReportQuery>,
    ) -> Result<ApiOk<GoalsReport>, ApiError> {
        Ok(ApiOk(state.goals.report(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/events/seen?period_days=`（M4 的事件列表）
    pub async fn seen_events(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<SeenEventsQuery>,
    ) -> Result<ApiOk<Vec<SeenEvent>>, ApiError> {
        Ok(ApiOk(state.goals.seen_events(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/pages/seen?pattern=`（M4a 页面预览）
    pub async fn seen_pages(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<SeenPagesQuery>,
    ) -> Result<ApiOk<Vec<SeenPage>>, ApiError> {
        Ok(ApiOk(state.goals.seen_pages(&user, &site_id, &query).await?))
    }
}
