//! 漏斗域（系统设计 `docs/design/2026-12-04-site-reports.md` 第 4 期 · 16 Funnels）：漏斗的增删改与预览（M5）、16 整页报表。
//!
//! 漏斗是「已存事件上的一串规则」：每一步与目标同一套匹配（`goal::rule::GoalRule`），结果每次从 `t_events` 逐步现算，
//! 经 `report::report_cache::ReportCache` 缓存，算得久时回「计算中」（16c）。筛选取自 `report`，16b 的相近页面取自 `goal`。

pub mod controller;
pub mod domain;
pub mod error;
pub mod funnel_report_repository;
pub mod funnel_repository;
pub mod service;

use axum::Router;
use axum::routing::{get, patch, post};

use crate::http::state::AppState;
use crate::modules::funnel::controller::FunnelController;

/// 漏斗域的路由装配（挂在 `/api` 下）。
pub struct FunnelModule;

impl FunnelModule {
    pub fn router() -> Router<AppState> {
        Router::new()
            .route("/sites/{site_id}/funnels", get(FunnelController::list).post(FunnelController::create))
            // 静态段 `preview` 优先于 `{funnel_id}` 参数段（axum 的路由先比静态段），POST 不会被当成某个漏斗
            .route("/sites/{site_id}/funnels/preview", post(FunnelController::preview))
            .route(
                "/sites/{site_id}/funnels/{funnel_id}",
                patch(FunnelController::update).delete(FunnelController::delete),
            )
            .route("/sites/{site_id}/reports/funnels", get(FunnelController::report))
    }
}
