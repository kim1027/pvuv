use axum::extract::{Path, State};

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::{ApiJson, ApiQuery};
use crate::http::state::AppState;
use crate::modules::auth::current_user::CurrentUser;
use crate::modules::funnel::domain::{Funnel, FunnelDeleted, FunnelInput, FunnelPreview, FunnelPreviewInput, FunnelsReport, FunnelsReportQuery};

/// 漏斗接口（挂在 `/api` 下，需要登录且站点属于当前账号）。
pub struct FunnelController;

impl FunnelController {
    /// `GET /api/sites/{site_id}/funnels`
    pub async fn list(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
    ) -> Result<ApiOk<Vec<Funnel>>, ApiError> {
        Ok(ApiOk(state.funnels.list(&user, &site_id).await?))
    }

    /// `POST /api/sites/{site_id}/funnels`（M5、16a 的「Add this funnel」）
    pub async fn create(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiJson(input): ApiJson<FunnelInput>,
    ) -> Result<ApiOk<Funnel>, ApiError> {
        Ok(ApiOk(state.funnels.create(&user, &site_id, input).await?))
    }

    /// `PATCH /api/sites/{site_id}/funnels/{funnel_id}`（M5 编辑）
    pub async fn update(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path((site_id, funnel_id)): Path<(String, String)>,
        ApiJson(input): ApiJson<FunnelInput>,
    ) -> Result<ApiOk<Funnel>, ApiError> {
        Ok(ApiOk(state.funnels.update(&user, &site_id, &funnel_id, input).await?))
    }

    /// `DELETE /api/sites/{site_id}/funnels/{funnel_id}`（M5b）
    pub async fn delete(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path((site_id, funnel_id)): Path<(String, String)>,
    ) -> Result<ApiOk<FunnelDeleted>, ApiError> {
        state.funnels.delete(&user, &site_id, &funnel_id).await?;
        Ok(ApiOk(FunnelDeleted { funnel_id }))
    }

    /// `POST /api/sites/{site_id}/funnels/preview`（M5 的预览：近 7 天）
    pub async fn preview(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiJson(input): ApiJson<FunnelPreviewInput>,
    ) -> Result<ApiOk<FunnelPreview>, ApiError> {
        Ok(ApiOk(state.funnels.preview(&user, &site_id, input).await?))
    }

    /// `GET /api/sites/{site_id}/reports/funnels?period_days=&filter=&funnel_id=&by=`（16）
    pub async fn report(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<FunnelsReportQuery>,
    ) -> Result<ApiOk<FunnelsReport>, ApiError> {
        Ok(ApiOk(state.funnels.report(&user, &site_id, &query).await?))
    }
}
