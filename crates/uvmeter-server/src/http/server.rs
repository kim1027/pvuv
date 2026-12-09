use anyhow::Context;
use axum::Router;
use axum::middleware;
use axum::routing::get;
use tokio::net::TcpListener;
use tower_http::trace::TraceLayer;
use tracing::info;
use uvmeter_infra::shutdown::ShutdownSignal;

use crate::http::error::ApiError;
use crate::http::health::HealthController;
use crate::http::logger::HttpLogger;
use crate::http::request_id::RequestIdMiddleware;
use crate::http::state::AppState;
use crate::modules::auth::AuthModule;
use crate::modules::billing::BillingModule;
use crate::modules::funnel::FunnelModule;
use crate::modules::goal::GoalModule;
use crate::modules::report::ReportModule;
use crate::modules::site::SiteModule;
use crate::modules::stats::StatsModule;
use crate::modules::tool::ToolModule;

/// HTTP 服务：装配各业务模块的路由并监听。
///
/// 所有接口挂在 `/api` 下：前端只打同源的 `/api`（生产由前端 Worker 原样转发到这里，dev 由 Vite 代理），
/// 不剥前缀，转发层就不用认识任何路径规则。
pub struct HttpServer;

impl HttpServer {
    /// `logger` 单独传而不进 `AppState`：它只给中间件用，handler 不该拿到它。
    pub fn router(state: AppState, logger: HttpLogger) -> Router {
        let api = Router::new()
            .route("/health", get(HealthController::check))
            .merge(AuthModule::router())
            .merge(BillingModule::router())
            .merge(SiteModule::router())
            .merge(StatsModule::router())
            .merge(ReportModule::router())
            .merge(GoalModule::router())
            .merge(FunnelModule::router())
            .merge(ToolModule::router());
        Router::new()
            .nest("/api", api)
            .fallback(Self::not_found)
            .layer(TraceLayer::new_for_http())
            // 后加的在外层：请求日志放在 TraceLayer 的 span 之外，不带 `data.span`——
            // span 里的 uri 含 query（可能是一次性令牌），而且一条日志正文已经说全了，不必再展开字段
            .layer(middleware::from_fn_with_state(logger, HttpLogger::log))
            // 最外层：请求日志与 handler 里的日志都在请求 id 的作用域里打
            .layer(middleware::from_fn(RequestIdMiddleware::handle))
            .with_state(state)
    }

    /// 监听直到收到退出信号；进行中的请求处理完再退出。
    pub async fn serve(state: AppState, logger: HttpLogger, listen: &str) -> anyhow::Result<()> {
        let listener = TcpListener::bind(listen)
            .await
            .with_context(|| format!("bind {listen}"))?;
        info!(%listen, "http server listening");
        axum::serve(listener, Self::router(state, logger))
            .with_graceful_shutdown(ShutdownSignal::wait())
            .await
            .context("http server")
    }

    /// 未知路由也回信封，前端 http-client 不必区分「接口不存在」和别的失败形态。
    async fn not_found() -> ApiError {
        ApiError::business(404, "ERR_COMMON_NOT_FOUND", "Not found.")
    }
}
