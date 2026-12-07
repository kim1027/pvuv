//! 公开工具页用的接口（2026-12-07，第一张工具页 `/utm-builder`）：不要登录、不读库、不落库，只做纯计算。
//!
//! 渠道判定直接调 `uvmeter-core` 的 `ChannelClassifier`（与消费端 `VisitProjector` 同一份规则），这里不另写一份。

pub mod controller;
pub mod domain;
pub mod error;
pub mod service;

use axum::Router;
use axum::routing::get;

use crate::http::state::AppState;
use crate::modules::tool::controller::ToolController;

/// 工具域的路由装配（挂在 `/api` 下）。
pub struct ToolModule;

impl ToolModule {
    pub fn router() -> Router<AppState> {
        Router::new().route("/tools/channel", get(ToolController::channel))
    }
}
