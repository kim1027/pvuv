//! 目标域（系统设计 `docs/design/2026-12-04-site-reports.md` 第 3 期 · 15 Goals）：目标规则的增删改（M4）、
//! 15 整页报表、M4 的候选（站点发过的事件、匹配的页面）。
//!
//! 目标是「已存事件上的一条规则」（`rule::GoalRule`），转化不落库、每次现算；筛选与真人访客总数取自 `report`，
//! 被判原因的位名取自 `stats` 的 `BreakdownAssembler`，都不另写一份。

pub mod controller;
pub mod domain;
pub mod error;
pub mod goal_report_repository;
pub mod goal_repository;
pub mod rule;
pub mod service;

use axum::Router;
use axum::routing::{get, patch};

use crate::http::state::AppState;
use crate::modules::goal::controller::GoalController;

/// 目标域的路由装配（挂在 `/api` 下）。
pub struct GoalModule;

impl GoalModule {
    pub fn router() -> Router<AppState> {
        Router::new()
            .route("/sites/{site_id}/goals", get(GoalController::list).post(GoalController::create))
            .route(
                "/sites/{site_id}/goals/{goal_id}",
                patch(GoalController::update).delete(GoalController::delete),
            )
            .route("/sites/{site_id}/reports/goals", get(GoalController::report))
            .route("/sites/{site_id}/events/seen", get(GoalController::seen_events))
            .route("/sites/{site_id}/pages/seen", get(GoalController::seen_pages))
    }
}
