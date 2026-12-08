//! 站点报表域（系统设计 `docs/design/2026-12-04-site-reports.md` 第 2 期）：11 Pages · 12 Sources · 13 Audience ·
//! 14 Traffic quality · W4 最近 30 分钟，以及它们共用的跨报表筛选（W3，`filter`）。
//!
//! 与 `stats`（04 看板）分开：04 不带筛选、读原始事件；报表读派生表 `t_visits` 并认筛选。14 与 04 共用的
//! 判定 / 按天 / 明细查询留在 `stats`，这里经 `EventWindow` 带上筛选去调。目标、漏斗（第 3、4 期）从 `filter` 取筛选；
//! 慢报表（16 漏斗、17 留存）的结果缓存 `report_cache` 也放在这里，两者共用。
//! 17 Retention（第 5 期）只读、没有定义，按系统设计 §9 放在这里（`retention_repository` / `retention_service`）。

pub mod controller;
pub mod domain;
pub mod filter;
pub mod live_cache;
pub mod page_insights;
pub mod report_cache;
pub mod report_repository;
pub mod retention_repository;
pub mod retention_service;
pub mod service;

use axum::Router;
use axum::routing::get;

use crate::http::state::AppState;
use crate::modules::report::controller::ReportController;

/// 报表域的路由装配（挂在 `/api` 下）。
pub struct ReportModule;

impl ReportModule {
    pub fn router() -> Router<AppState> {
        Router::new()
            .route("/sites/{site_id}/reports/dashboard", get(ReportController::dashboard))
            .route("/sites/{site_id}/reports/pages", get(ReportController::pages))
            .route("/sites/{site_id}/reports/sources", get(ReportController::sources))
            .route("/sites/{site_id}/reports/audience", get(ReportController::audience))
            .route("/sites/{site_id}/reports/quality", get(ReportController::quality))
            .route("/sites/{site_id}/reports/live", get(ReportController::live))
            .route("/sites/{site_id}/reports/retention", get(ReportController::retention))
    }
}
