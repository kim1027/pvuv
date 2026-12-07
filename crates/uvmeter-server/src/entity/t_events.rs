use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 事件原始表（`t_events`），按 `ts` 月分区（分区由 `MonthlyPartitionMaintainer` 提前建）。
///
/// 主键是 `(id, ts)`：`id` 是雪花 ID，PG 要求分区表的主键 / 唯一约束都包含分区键，所以带上 `ts`。
/// 另有唯一约束 `(event_id, ts)`：`event_id` 是队列消息 ID，消息重投时不变，
/// 配合 `ON CONFLICT (event_id, ts) DO NOTHING` 实现「写入失败重投」的幂等（雪花 ID 每次重投都是新的，做不了这件事）。
///
/// 不派生 `Eq`：`props` 是 JSON，`serde_json::Value` 只实现了 `PartialEq`。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
#[sea_orm(table_name = "t_events")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    /// 边缘接收时间（不采信客户端时间）。保持 TIMESTAMPTZ：它是分区键，月分区按日期边界划。
    #[sea_orm(primary_key, auto_increment = false)]
    pub ts: DateTimeUtc,
    pub event_id: String,
    pub site_id: String,
    pub event: String,
    pub visitor_id: String,
    pub session_id: String,
    /// 站长调 SDK `identify()` 传的**访客侧**用户标识（任意字符串），不是 `t_users.id`：
    /// 名字与 SDK 上报字段、`uvmeter-core` 的 `IngestEvent` 一一对应，不改。
    pub user_id: Option<String>,

    pub url: String,
    pub hostname: String,
    pub path: String,
    pub referrer: Option<String>,
    pub utm_source: Option<String>,
    pub utm_medium: Option<String>,
    pub utm_campaign: Option<String>,
    pub utm_term: Option<String>,
    pub utm_content: Option<String>,
    pub click_id_type: Option<String>,
    pub click_id: Option<String>,

    pub country: Option<String>,
    pub region: Option<String>,
    pub city: Option<String>,
    pub timezone: Option<String>,
    pub asn: Option<i64>,
    pub as_organization: Option<String>,
    pub colo: Option<String>,
    pub http_protocol: Option<String>,
    pub tls_version: Option<String>,
    pub user_agent: Option<String>,
    pub ip_hash: String,
    pub ip_prefix_hash: String,

    pub screen_width: Option<i32>,
    pub screen_height: Option<i32>,
    pub lang: Option<String>,
    pub duration_ms: Option<i64>,
    #[sea_orm(column_type = "JsonBinary", nullable)]
    pub props: Option<Json>,
    /// 站长 `track(name, props, { key })` 传的去重键（上报字段 `key`，迁移 `m20261207_000001_event_dedupe_key`）。
    /// 同站点、同事件名、同键只算最早的一条（`GoalReportRepository::first_of_key`）；没传为 NULL，每条都算。
    pub dedupe_key: Option<String>,

    /// 以下五列是报表维度，消费端写入时算好（`EventRow`），存量由 `uvmeter rebuild-derived` 补（迁移 `m20261204_000002_visits`）。
    /// 外部来源主机（小写、去 `www.`），站内跳转为 NULL。
    pub referrer_host: Option<String>,
    pub browser: Option<String>,
    /// 主版本号。
    pub browser_version: Option<String>,
    pub os: Option<String>,
    pub os_version: Option<String>,
    /// `phone` / `tablet` / `desktop`。
    pub device: Option<String>,

    pub bot_score: i16,
    pub verdict: String,
    /// 位图是 u32，用 BIGINT 存，避免最高位落到 INTEGER 的符号位上。
    pub bot_flags: i64,
    pub score_stage: String,

    /// 入库时间（Unix 毫秒），与 `ts`（边缘接收时间）不同：两者之差就是队列积压。
    pub created_at: i64,
    pub updated_at: i64,
    /// 0 = 未删除。事件只追加，目前没有写它的路径；统计查询照样只认未删除的，与其他表同一规则。
    pub deleted_at: i64,
}

impl ActiveModelBehavior for ActiveModel {}

impl AuditedEntity for Entity {
    fn updated_at() -> Column {
        Column::UpdatedAt
    }

    fn deleted_at() -> Column {
        Column::DeletedAt
    }
}
