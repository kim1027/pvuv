use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 访问表（`t_visits`）：一次访问一行，派生自 `t_events`，按 `day` 月分区（迁移 `m20261204_000002_visits`）。
///
/// 只由 `VisitProjector` 写：每批事件进来后按受影响的访问从事件表**整行重算**再 upsert（冲突目标是唯一约束
/// `(site_id, day, session_id)`），所以消息重投、事件乱序都不会让它算错；回填与批量改判走同一个方法。
/// 主键 `(id, day)`：`id` 是雪花 id，分区表的主键要带分区键。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_visits")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    pub site_id: String,
    /// UTC 日期，分区键。
    #[sea_orm(primary_key, auto_increment = false)]
    pub day: Date,
    pub session_id: String,
    pub visitor_id: String,
    /// 访客侧的用户标识（SDK `identify()`），这次访问里最近出现的非空值。
    pub user_id: Option<String>,
    pub started_at: DateTimeUtc,
    pub ended_at: DateTimeUtc,
    pub entry_path: String,
    pub exit_path: String,
    /// 「算真人」= `pageviews_clean > 0`。
    pub pageviews_clean: i64,
    pub pageviews_excluded: i64,
    pub duration_ms: i64,
    /// `uvmeter_core::classify::channel::Channel::as_str`。
    pub channel: String,
    pub referrer_host: Option<String>,
    pub utm_source: Option<String>,
    pub utm_medium: Option<String>,
    pub utm_campaign: Option<String>,
    pub utm_term: Option<String>,
    pub utm_content: Option<String>,
    pub click_id_type: Option<String>,
    pub country: Option<String>,
    pub region: Option<String>,
    pub city: Option<String>,
    pub device: Option<String>,
    pub browser: Option<String>,
    pub os: Option<String>,
    pub lang: Option<String>,
    pub screen_width: Option<i32>,
    /// 访问内最差的判定：bot > suspect > crawler > clean。
    pub worst_verdict: String,
    pub created_at: i64,
    pub updated_at: i64,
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
