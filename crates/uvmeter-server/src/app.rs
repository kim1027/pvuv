use std::path::Path;
use std::time::Duration;

use chrono::NaiveDate;

use anyhow::Context;
use clap::Parser;
use sea_orm::DatabaseConnection;
use tracing::warn;
use uvmeter_infra::cloudflare::api_client::CloudflareApiClient;
use uvmeter_infra::cloudflare::email_sending::EmailSendingClient;
use uvmeter_infra::cloudflare::turnstile::TurnstileVerifier;
use uvmeter_infra::cloudflare::kv::KvNamespaceClient;
use uvmeter_infra::cloudflare::queue_pull::QueuePullClient;
use uvmeter_infra::google::GoogleOAuthClient;
use uvmeter_infra::logging::Logging;
use uvmeter_infra::shutdown::ShutdownSignal;
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::cli::{Cli, Command};
use crate::config::AppConfig;
use crate::http::health::HealthProbe;
use crate::http::logger::HttpLogger;
use crate::http::server::HttpServer;
use crate::http::state::AppState;
use crate::infra::postgres::PostgresDatabase;
use crate::infra::mailer::Mailer;
use crate::modules::auth::auth_housekeeping::AuthHousekeeping;
use crate::modules::auth::auth_mailer::AuthMailer;
use crate::modules::auth::auth_throttle::AuthThrottle;
use crate::modules::auth::auth_token_repository::AuthTokenRepository;
use crate::modules::auth::email_auth_service::EmailAuthService;
use crate::modules::auth::password::PasswordHasher;
use crate::modules::auth::service::AuthService;
use crate::modules::auth::session_cookie::SessionCookie;
use crate::modules::auth::session_repository::SessionRepository;
use crate::modules::auth::user_repository::UserRepository;
use crate::modules::billing::catalog_sync::{CatalogSyncOptions, WaffoCatalogSync};
use crate::modules::billing::checkout_repository::CheckoutRepository;
use crate::modules::billing::checkout_service::CheckoutService;
use crate::modules::billing::free_beta::FreeBeta;
use crate::modules::billing::gateway::WaffoGateway;
use crate::modules::billing::payment_event_service::PaymentEventService;
use crate::modules::billing::payment_repository::PaymentRepository;
use crate::modules::billing::price_repository::PriceRepository;
use crate::modules::billing::subscription_repository::SubscriptionRepository;
use crate::modules::billing::subscription_service::SubscriptionService;
use crate::modules::billing::usage_service::UsageService;
use crate::modules::event::consumer::EventConsumer;
use crate::modules::event::event_repository::PgEventStore;
use crate::infra::partition::MonthlyPartitionMaintainer;
use crate::modules::event::user_agent::UserAgentReader;
use crate::modules::visit::rebuilder::DerivedRebuilder;
use crate::modules::visit::visit_projector::VisitProjector;
use crate::modules::event::source::{CfQueueSource, FileSource};
use crate::modules::expiry::data_expiry::DataExpiry;
use crate::modules::site::edge_publisher::SiteEdgePublisher;
use crate::modules::site::service::SiteService;
use crate::modules::site::site_repository::SiteRepository;
use crate::modules::billing::rule_limit::RuleLimit;
use crate::modules::funnel::funnel_report_repository::FunnelReportRepository;
use crate::modules::funnel::funnel_repository::FunnelRepository;
use crate::modules::funnel::service::FunnelService;
use crate::modules::goal::goal_report_repository::GoalReportRepository;
use crate::modules::goal::goal_repository::GoalRepository;
use crate::modules::goal::service::GoalService;
use crate::modules::report::report_cache::ReportCache;
use crate::modules::report::retention_repository::RetentionRepository;
use crate::modules::report::retention_service::RetentionService;
use crate::modules::report::report_repository::ReportRepository;
use crate::modules::report::service::ReportService;
use crate::modules::stats::service::StatsService;
use crate::modules::stats::stats_repository::StatsRepository;
use crate::modules::tool::service::ToolService;

/// 组装根：读配置、建连接、按子命令启动对应角色。所有依赖在这里手动注入，不用容器。
pub struct App {
    config: AppConfig,
    db: DatabaseConnection,
    /// 整个进程共用一个发号器（克隆共享状态），`serve` 与 `consume` 同进程时也不会发出重复 ID。
    ids: SnowflakeGenerator,
}

impl App {
    /// 未设置 `RUST_LOG` 时的默认日志级别。SeaORM / sqlx 的语句日志已在连接上关掉，这里再压一道防漏。
    const DEFAULT_LOG_FILTER: &'static str = "info,sqlx=warn,sea_orm=warn,sea_orm_migration=info";

    pub async fn run() -> anyhow::Result<()> {
        let cli = Cli::parse();
        // 拿到 run 结束：丢掉它时后台线程把剩下的日志写完（见 `Logging::init`）
        let _log_guard = Logging::init(Self::DEFAULT_LOG_FILTER);
        let config = AppConfig::load(&cli.config)?;
        let db = PostgresDatabase::connect(&config.postgres).await?;
        let ids = SnowflakeGenerator::for_this_machine()?;
        let app = Self { config, db, ids };

        match cli.command {
            Command::Migrate => app.migrate().await,
            Command::Serve => app.serve().await,
            Command::Consume { from_file } => app.consume(from_file.as_deref()).await,
            Command::RebuildDerived { from, to, site } => app.rebuild_derived(site.as_deref(), from, to).await,
            Command::ExpireData => app.data_expiry().run().await,
            Command::All => {
                app.migrate().await?;
                tokio::try_join!(app.serve(), app.consume(None))?;
                Ok(())
            }
            Command::WaffoCatalog {
                apply,
                publish,
                yes,
                webhook_url,
            } => {
                let options = CatalogSyncOptions {
                    apply,
                    publish,
                    yes,
                    webhook_url,
                };
                app.waffo_catalog(&options).await
            }
        }
    }

    async fn migrate(&self) -> anyhow::Result<()> {
        PostgresDatabase::migrate(&self.db).await?;
        MonthlyPartitionMaintainer::new(self.db.clone()).ensure().await
    }

    /// `uvmeter rebuild-derived`（见 `DerivedRebuilder`）。先确保分区：回填会写 `t_visits` 的各月分区。
    async fn rebuild_derived(&self, site_id: Option<&str>, from: NaiveDate, to: NaiveDate) -> anyhow::Result<()> {
        MonthlyPartitionMaintainer::new(self.db.clone()).ensure().await?;
        let rebuilder = DerivedRebuilder::new(self.db.clone(), UserAgentReader::load()?, self.visit_projector());
        rebuilder.run(site_id, from, to).await
    }

    fn visit_projector(&self) -> VisitProjector {
        VisitProjector::new(self.db.clone(), self.ids.clone())
    }

    fn report_cache(&self) -> ReportCache {
        ReportCache::new(self.db.clone(), self.ids.clone())
    }

    fn data_expiry(&self) -> DataExpiry {
        DataExpiry::new(
            MonthlyPartitionMaintainer::new(self.db.clone()),
            self.visit_projector(),
            self.report_cache(),
            AuthHousekeeping::new(self.auth_tokens(), self.auth_throttle()),
        )
    }

    fn auth_tokens(&self) -> AuthTokenRepository {
        AuthTokenRepository::new(self.db.clone(), self.ids.clone())
    }

    fn auth_throttle(&self) -> AuthThrottle {
        AuthThrottle::new(self.db.clone(), self.ids.clone())
    }

    /// 邮箱 + 密码登录。发信没配时信写进日志（本地开发）；Turnstile 没配时这几个接口回「暂不可用」（见 `AppConfig::turnstile`）。
    fn email_auth(&self, auth: AuthService, users: UserRepository) -> anyhow::Result<EmailAuthService> {
        let email_client = self.config.email.as_ref().map(EmailSendingClient::new).transpose()?;
        let turnstile = self.config.turnstile.as_ref().map(TurnstileVerifier::new).transpose()?;
        if turnstile.is_none() {
            warn!("turnstile is not configured (UVMETER_TURNSTILE__SECRET_KEY): email sign-in / sign-up are unavailable");
        }
        Ok(EmailAuthService::new(
            auth,
            users,
            self.auth_tokens(),
            self.auth_throttle(),
            PasswordHasher::new()?,
            AuthMailer::new(Mailer::new(email_client), &self.config.auth.app_base_url),
            turnstile,
        ))
    }

    async fn serve(&self) -> anyhow::Result<()> {
        let state = self.app_state()?;
        let logger = HttpLogger::new(&self.config.log)?;
        HttpServer::serve(state, logger, &self.config.server.listen).await
    }

    /// 装配 HTTP 角色用到的全部服务。
    fn app_state(&self) -> anyhow::Result<AppState> {
        let auth_config = &self.config.auth;
        let google = self.config.google.as_ref().map(GoogleOAuthClient::new).transpose()?;
        let users = UserRepository::new(self.db.clone(), self.ids.clone());
        let auth = AuthService::new(
            google,
            users.clone(),
            SessionRepository::new(self.db.clone(), self.ids.clone()),
            auth_config,
        );
        let email_auth = self.email_auth(auth.clone(), users)?;
        let sites = SiteService::new(
            SiteRepository::new(self.db.clone(), self.ids.clone()),
            self.site_edge_publisher()?,
        );
        let stats_repository = StatsRepository::new(self.db.clone());
        let stats = StatsService::new(sites.clone(), stats_repository.clone());
        let report_repository = ReportRepository::new(self.db.clone());
        let free_beta = FreeBeta::new(&self.config.billing);
        let rule_limit = RuleLimit::new(free_beta);
        let goal_repository = GoalRepository::new(self.db.clone(), self.ids.clone());
        let goal_report_repository = GoalReportRepository::new(self.db.clone());
        let reports = ReportService::new(
            sites.clone(),
            report_repository.clone(),
            stats_repository.clone(),
            stats.clone(),
            goal_repository.clone(),
            goal_report_repository.clone(),
        );
        let goals = GoalService::new(
            sites.clone(),
            goal_repository.clone(),
            goal_report_repository.clone(),
            report_repository.clone(),
            rule_limit,
        );
        let report_cache = self.report_cache();
        let retention = RetentionService::new(sites.clone(), RetentionRepository::new(self.db.clone()), report_cache.clone());
        let funnels = FunnelService::new(
            sites.clone(),
            FunnelRepository::new(self.db.clone(), self.ids.clone()),
            FunnelReportRepository::new(self.db.clone()),
            report_cache,
            report_repository,
            goal_repository,
            goal_report_repository,
            rule_limit,
        );
        let waffo = self.waffo_gateway()?;
        let subscriptions = SubscriptionRepository::new(self.db.clone(), self.ids.clone());
        let prices = PriceRepository::new(self.db.clone(), self.ids.clone());
        let payments = PaymentRepository::new(self.db.clone(), self.ids.clone());
        let checkouts = CheckoutRepository::new(self.db.clone());
        Ok(AppState {
            health: HealthProbe::new(self.db.clone()),
            auth,
            email_auth,
            session_cookie: SessionCookie::new(auth_config.cookie_secure, auth_config.session_days),
            sites: sites.clone(),
            stats,
            reports,
            goals,
            funnels,
            retention,
            checkout:CheckoutService::new(
                waffo.clone(),
                prices.clone(),
                subscriptions.clone(),
                checkouts.clone(),
                self.ids.clone(),
                &auth_config.app_base_url,
                free_beta,
            ),
            subscription: SubscriptionService::new(
                waffo.clone(),
                subscriptions.clone(),
                prices,
                payments.clone(),
                free_beta,
            ),
            usage: UsageService::new(sites, stats_repository),
            payment_events: PaymentEventService::new(waffo, subscriptions, checkouts, payments),
            tools: ToolService::new(),
        })
    }

    /// 配了 `[waffo]` 才接收款；没配时计费接口回「支付暂不可用」、回调回 503，套餐一律按免费档算。
    /// 私钥格式不对直接启动失败：带着坏密钥跑起来，要到第一个用户点「订阅」才发现。
    fn waffo_gateway(&self) -> anyhow::Result<Option<WaffoGateway>> {
        self.config.waffo.as_ref().map(WaffoGateway::new).transpose()
    }

    /// `uvmeter waffo-catalog`：同步 Waffo 商品目录（见 `WaffoCatalogSync`）。
    async fn waffo_catalog(&self, options: &CatalogSyncOptions) -> anyhow::Result<()> {
        let gateway = self
            .waffo_gateway()?
            .context("waffo-catalog requires [waffo] config (UVMETER_WAFFO__MERCHANT_ID / __STORE_ID / __PRIVATE_KEY)")?;
        let prices = PriceRepository::new(self.db.clone(), self.ids.clone());
        WaffoCatalogSync::new(gateway, prices).run(options).await
    }

    /// 配了 Cloudflare 账号与 `SITE_CONFIG` 命名空间才同步边缘；否则只写库（本地开发）。
    fn site_edge_publisher(&self) -> anyhow::Result<SiteEdgePublisher> {
        let Some(cloudflare) = &self.config.cloudflare else {
            return Ok(SiteEdgePublisher::new(None));
        };
        let Some(namespace_id) = &cloudflare.site_config_kv_id else {
            return Ok(SiteEdgePublisher::new(None));
        };
        let api = CloudflareApiClient::new(&cloudflare.account_id, &cloudflare.api_token)?;
        let kv = KvNamespaceClient::new(api, namespace_id.clone());
        Ok(SiteEdgePublisher::new(Some(kv)))
    }

    /// 消费角色。启动时先确保分区存在，之后后台定期巡检。
    async fn consume(&self, from_file: Option<&Path>) -> anyhow::Result<()> {
        let maintainer = MonthlyPartitionMaintainer::new(self.db.clone());
        maintainer.ensure().await?;
        maintainer.spawn_periodic();

        let consume = &self.config.consume;
        let store = PgEventStore::new(self.db.clone(), self.ids.clone());
        let visits = self.visit_projector();
        // 编译上千条 UA 规则，约一秒；只在启动时做一次
        let user_agents = UserAgentReader::load()?;
        let backoff = Duration::from_millis(consume.idle_backoff_ms);

        // 文件源读完即退出，不需要等退出信号。
        if let Some(path) = from_file {
            let source = FileSource::open(path, consume.batch_size).await?;
            return EventConsumer::new(source, store, visits, user_agents, backoff).run().await;
        }

        // 常驻的消费进程顺带每天删一遍过期数据（文件源读完就退出，不挂）
        self.data_expiry().spawn_daily();

        let cloudflare = self
            .config
            .cloudflare
            .as_ref()
            .context("consuming from the queue requires [cloudflare] config (or pass --from-file)")?;
        let queue_id = cloudflare
            .queue_id
            .clone()
            .context("consuming from the queue requires cloudflare.queue_id")?;
        let api = CloudflareApiClient::new(&cloudflare.account_id, &cloudflare.api_token)?;
        let client = QueuePullClient::new(api, queue_id);
        let consumer = EventConsumer::new(CfQueueSource::new(client, consume.clone()), store, visits, user_agents, backoff);
        // 直接取消消费 future 是安全的：未 ack 的消息会重投，主键去重保证不重复落库。
        tokio::select! {
            result = consumer.run() => result,
            () = ShutdownSignal::wait() => Ok(()),
        }
    }
}
