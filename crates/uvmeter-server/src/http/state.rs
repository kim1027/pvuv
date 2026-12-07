use crate::http::health::HealthProbe;
use crate::modules::auth::email_auth_service::EmailAuthService;
use crate::modules::auth::service::AuthService;
use crate::modules::auth::session_cookie::SessionCookie;
use crate::modules::billing::checkout_service::CheckoutService;
use crate::modules::billing::payment_event_service::PaymentEventService;
use crate::modules::billing::subscription_service::SubscriptionService;
use crate::modules::billing::usage_service::UsageService;
use crate::modules::funnel::service::FunnelService;
use crate::modules::goal::service::GoalService;
use crate::modules::report::retention_service::RetentionService;
use crate::modules::report::service::ReportService;
use crate::modules::site::service::SiteService;
use crate::modules::stats::service::StatsService;
use crate::modules::tool::service::ToolService;

/// 注入给 handler 的共享状态。各服务内部只持有连接池与 HTTP 客户端（都是引用计数），整体 clone 很便宜。
#[derive(Debug, Clone)]
pub struct AppState {
    pub health: HealthProbe,
    pub auth: AuthService,
    /// 邮箱 + 密码登录（2026-12-05）。
    pub email_auth: EmailAuthService,
    pub session_cookie: SessionCookie,
    pub sites: SiteService,
    pub stats: StatsService,
    /// 站点报表 11–14 与 W4。
    pub reports: ReportService,
    /// 15 Goals：目标的增删改与报表。
    pub goals: GoalService,
    /// 16 Funnels：漏斗的增删改、预览与报表。
    pub funnels: FunnelService,
    /// 17 Retention。
    pub retention: RetentionService,
    /// 计费：结账、我的订阅、Waffo 回调。
    pub checkout: CheckoutService,
    pub subscription: SubscriptionService,
    /// 用量（Plan & usage 与侧栏套餐块的数字）。
    pub usage: UsageService,
    pub payment_events: PaymentEventService,
    /// 公开工具页（`/utm-builder` 等）的纯计算，不要登录。
    pub tools: ToolService,
}
