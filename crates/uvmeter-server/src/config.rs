use std::path::Path;

use anyhow::Context;
use chrono::NaiveDate;
use config::{Config, Environment, File};
use serde::Deserialize;
use uvmeter_infra::cloudflare::email_sending::EmailSendingConfig;
use uvmeter_infra::cloudflare::turnstile::TurnstileConfig;
use uvmeter_infra::google::GoogleConfig;
use uvmeter_infra::waffo::WaffoConfig;

/// 源站配置。来源优先级：环境变量 > 配置文件。
///
/// 密钥类字段（数据库密码、Cloudflare 令牌、Google client secret）只应通过环境变量注入，例如
/// `UVMETER_CLOUDFLARE__API_TOKEN`，不要写进提交到仓库的配置文件。
#[derive(Debug, Clone, Deserialize)]
pub struct AppConfig {
    #[serde(default)]
    pub server: ServerConfig,
    pub postgres: PostgresConfig,
    #[serde(default)]
    pub auth: AuthConfig,
    /// 不配时控制台的 Google 登录回业务错误，其余接口不受影响。
    #[serde(default)]
    pub google: Option<GoogleConfig>,
    /// consume 从真实队列拉取、站点配置同步边缘 KV 时需要；本地开发一般不配。
    #[serde(default)]
    pub cloudflare: Option<CloudflareConfig>,
    #[serde(default)]
    pub consume: ConsumeConfig,
    /// Waffo Pancake 收款（`UVMETER_WAFFO__MERCHANT_ID` / `__STORE_ID` / `__PRIVATE_KEY` / `__ENVIRONMENT`）。
    /// 不配时计费接口回「支付暂不可用」，套餐一律按免费档算，其余接口不受影响。
    #[serde(default)]
    pub waffo: Option<WaffoConfig>,
    #[serde(default)]
    pub billing: BillingConfig,
    /// 发账号邮件（Cloudflare Email Service，`UVMETER_EMAIL__ACCOUNT_ID` / `__API_TOKEN` / `__FROM_ADDRESS` / `__FROM_NAME`）。
    /// 不配时邮件不发出、正文只写进日志（本地开发看链接用）；线上必须配，否则没人收得到确认 / 重设邮件。
    #[serde(default)]
    pub email: Option<EmailSendingConfig>,
    /// Cloudflare Turnstile 的服务端密钥（`UVMETER_TURNSTILE__SECRET_KEY`）。不配时邮箱注册 / 登录 / 重设密码一律回
    /// 「暂不可用」：不能在没有防刷的情况下开放会发信、会被撞库的接口。Google 登录不受影响。
    #[serde(default)]
    pub turnstile: Option<TurnstileConfig>,
    #[serde(default)]
    pub log: LogConfig,
}

/// 日志（`UVMETER_LOG__*`）。
///
/// 同一前缀下的 `UVMETER_LOG__FORMAT` 不在这里：它要在读配置**之前**定下来（配置加载失败也得按它的格式报错），
/// 由 `uvmeter_infra::logging::LogFormat` 直接读环境变量；这里不声明它，反序列化时当未知字段忽略。
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct LogConfig {
    /// 请求日志里只打 `[Request End]`、不打 `[Request Start]` 的 HTTP 方法，逗号分隔、大小写不敏感，
    /// 如 `UVMETER_LOG__SINGLE_LINE_METHODS=GET,HEAD,OPTIONS`（2026-12-09 用户：开放到环境变量，有配置走配置，没有走默认）。
    ///
    /// - 不设：用 `HttpLogger` 的缺省名单（HEAD / OPTIONS）；
    /// - 设成空串：所有方法都打开始那条；
    /// - 方法名不合法：启动即报错，不悄悄退回缺省。
    ///
    /// 用逗号分隔的字符串而不是数组：`config` 库要从环境变量读出数组得全局打开 `try_parsing`，
    /// 那会把所有看起来像数字 / 布尔的环境变量（ID、密钥）一起转类型，前导零之类会丢；解析放在 `HttpLogger::new`。
    pub single_line_methods: Option<String>,
}

/// 计费开关（`UVMETER_BILLING__*`）。
#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct BillingConfig {
    /// 免费内测（2026-12-04 产品负责人：「开关打开，目前所有的使用都免费……所有基于付费校验的逻辑暂时关闭；
    /// 开关关闭后，走原先设计的付费模式」）。打开时：不开收银台（结账回 40331）、`GET /api/billing/subscription` 带
    /// `free_beta: true` 且 `payable: false`，用量与站点数上限一律不拦（Phase 4 的上限实现必须先看它）。
    /// 已有订阅的取消 / 恢复、客户门户、账单、Waffo 回调照常 —— 那是用户已经付过的钱，不能因为内测就管不了。
    ///
    /// **全站只有这一个开关**：前端（定价页的内测横幅等）从 `GET /api/auth/me` 的 `free_beta` 读它，不另设构建期变量
    /// （2026-12-04「把后端配置的开关，通过用户信息接口返回，共用一个逻辑」），改了只需重新部署 backend。
    ///
    /// **缺省打开**：忘了配时宁可多送一段免费，也不在用户以为免费的时候拦下或收钱。关掉要显式设 `false`。
    pub free_beta: bool,
    /// 内测结束日（`UVMETER_BILLING__FREE_BETA_ENDS=2027-02-01`，UTC，取某月 1 日）。不设 = 不限期。
    /// 设了就进入通知期，到那天零点自动结束（设计稿 07f / 10k / 10l，规则与「为什么至少提前一个月设」见 `FreeBeta`）。
    pub free_beta_ends: Option<NaiveDate>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct ServerConfig {
    pub listen: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PostgresConfig {
    /// 线上是 Supabase：必须用 **session 模式**的连接串（pooler 的 5432 端口或直连），
    /// transaction 模式（6543）不支持 SeaORM（底层 sqlx）依赖的预处理语句。
    pub url: String,
    #[serde(default = "PostgresConfig::default_max_connections")]
    pub max_connections: u32,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct AuthConfig {
    /// 控制台地址，线上是 `https://uvmeter.ai`。OAuth 回调地址必须以它开头，防止把授权码换给别的站点。
    pub app_base_url: String,
    /// 会话 cookie 是否带 `Secure`。线上 https 必须为 true；本地 http 开发设 false，否则浏览器不存。
    pub cookie_secure: bool,
    /// 会话有效期（天）。
    pub session_days: i64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CloudflareConfig {
    pub account_id: String,
    /// 需要 Queues 读写与 Workers KV 写权限。
    pub api_token: String,
    /// 上报队列 ID（不是队列名），`wrangler queues info uvmeter-ingest` 可查。consume 角色需要。
    #[serde(default)]
    pub queue_id: Option<String>,
    /// 边缘 `SITE_CONFIG` KV 命名空间 ID。站点增改删时同步，不配则只写库（边缘会拒收该站点的上报）。
    #[serde(default)]
    pub site_config_kv_id: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct ConsumeConfig {
    /// 单次拉取条数，Cloudflare 上限 100。
    pub batch_size: u32,
    /// 拉取后的租约时长：超时未 ack 的消息会被重投，必须大于一批写库的最坏耗时。
    pub visibility_timeout_ms: u64,
    /// 队列为空或出错时的等待时间，避免空转打满 API 配额。
    pub idle_backoff_ms: u64,
}

impl AppConfig {
    /// 环境变量前缀，例如 `UVMETER_POSTGRES__URL`。
    const ENV_PREFIX: &'static str = "UVMETER";

    pub fn load(path: &Path) -> anyhow::Result<Self> {
        let mut config: Self = Config::builder()
            .add_source(File::from(path).required(false))
            .add_source(
                Environment::with_prefix(Self::ENV_PREFIX)
                    .prefix_separator("_")
                    .separator("__"),
            )
            .build()
            .and_then(Config::try_deserialize)
            .with_context(|| format!("load config from {} and UVMETER_* env", path.display()))?;
        config.server.apply_platform_port();
        Ok(config)
    }
}

impl ServerConfig {
    /// Railway 等平台通过 `PORT` 注入监听端口；显式配了 `UVMETER_SERVER__LISTEN` 时以它为准。
    fn apply_platform_port(&mut self) {
        if std::env::var_os("UVMETER_SERVER__LISTEN").is_some() {
            return;
        }
        let Ok(port) = std::env::var("PORT") else {
            return;
        };
        self.listen = format!("0.0.0.0:{port}");
    }
}

impl Default for ServerConfig {
    fn default() -> Self {
        Self {
            listen: "0.0.0.0:15200".to_owned(),
        }
    }
}

impl PostgresConfig {
    /// 默认连接池大小。Supabase 免费档的 session pooler 连接上限较低，serve 与 consume 同进程时 10 足够。
    fn default_max_connections() -> u32 {
        10
    }
}

impl Default for AuthConfig {
    fn default() -> Self {
        Self {
            app_base_url: "http://localhost:5393".to_owned(),
            cookie_secure: true,
            session_days: 30,
        }
    }
}

impl Default for BillingConfig {
    fn default() -> Self {
        Self {
            free_beta: true,
            free_beta_ends: None,
        }
    }
}

impl Default for ConsumeConfig {
    fn default() -> Self {
        Self {
            batch_size: 100,
            visibility_timeout_ms: 60_000,
            idle_backoff_ms: 1_000,
        }
    }
}
