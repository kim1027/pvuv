//! 统计查询域：看板（04）用的概览、趋势、Top 页面、来源、流量质量；以及流量质量的明细（爬虫名字 · 被判原因 · 来源网络）——
//! 明细 2026-12-04 起只给 14 Traffic quality（`report` 模块经 `StatsService::exclusion_breakdown` 调），04 收短后不再有自己的接口；
//! 2026-12-08 起另有 14.4 Pages（bot / crawler 打开了哪些页面，`StatsService::bot_pages`）。

pub mod breakdown;
pub mod controller;
pub mod domain;
pub mod service;
pub mod stats_repository;
pub mod unusual;

use axum::Router;
use axum::routing::get;

use crate::http::state::AppState;
use crate::modules::stats::controller::StatsController;

/// 统计域的路由装配（挂在 `/api` 下）。
pub struct StatsModule;

impl StatsModule {
    pub fn router() -> Router<AppState> {
        Router::new()
            .route("/sites/{site_id}/stats/overview", get(StatsController::overview))
            .route("/sites/{site_id}/stats/daily", get(StatsController::daily))
            .route("/sites/{site_id}/stats/pages", get(StatsController::pages))
            .route("/sites/{site_id}/stats/sources", get(StatsController::sources))
            .route("/sites/{site_id}/stats/quality", get(StatsController::quality))
    }
}
