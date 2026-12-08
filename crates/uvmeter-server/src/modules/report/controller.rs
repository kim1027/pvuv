use axum::extract::{Path, State};

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::ApiQuery;
use crate::http::state::AppState;
use crate::modules::auth::current_user::CurrentUser;
use crate::modules::report::domain::{
    AudienceReport, DashboardReport, LiveReport, PagesReport, QualityQuery, QualityReport, ReportQuery, RetentionQuery, RetentionReport, SourcesReport,
};

/// 站点报表接口（挂在 `/api` 下，需要登录且站点属于当前账号）。
/// 查询参数：`?period_days=7&filter=channel:Email&filter=country:IE`（`ReportQuery`）；`live` 不收参数。
pub struct ReportController;

impl ReportController {
    /// `GET /api/sites/{site_id}/reports/pages`（11）
    pub async fn pages(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<ReportQuery>,
    ) -> Result<ApiOk<PagesReport>, ApiError> {
        Ok(ApiOk(state.reports.pages(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/reports/dashboard`（04 的对比数据：磁贴、渠道、搜索落地页、What changed）
    pub async fn dashboard(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<ReportQuery>,
    ) -> Result<ApiOk<DashboardReport>, ApiError> {
        Ok(ApiOk(state.reports.dashboard(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/reports/sources`（12）
    pub async fn sources(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<ReportQuery>,
    ) -> Result<ApiOk<SourcesReport>, ApiError> {
        Ok(ApiOk(state.reports.sources(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/reports/audience`（13）
    pub async fn audience(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<ReportQuery>,
    ) -> Result<ApiOk<AudienceReport>, ApiError> {
        Ok(ApiOk(state.reports.audience(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/reports/quality`（14）：另收 `crawler=<名字>`（14.4 Pages 的卡片内筛选，`QualityQuery`）。
    pub async fn quality(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<QualityQuery>,
    ) -> Result<ApiOk<QualityReport>, ApiError> {
        Ok(ApiOk(state.reports.quality(&user, &site_id, &query).await?))
    }

    /// `GET /api/sites/{site_id}/reports/live`（W4 最近 30 分钟）
    pub async fn live(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
    ) -> Result<ApiOk<LiveReport>, ApiError> {
        Ok(ApiOk(state.reports.live(&user, &site_id).await?))
    }

    /// `GET /api/sites/{site_id}/reports/retention`（17）：另收 `who=visitors|users`（`RetentionQuery`）。
    pub async fn retention(
        State(state): State<AppState>,
        CurrentUser(user): CurrentUser,
        Path(site_id): Path<String>,
        ApiQuery(query): ApiQuery<RetentionQuery>,
    ) -> Result<ApiOk<RetentionReport>, ApiError> {
        Ok(ApiOk(state.retention.report(&user, &site_id, &query).await?))
    }
}
