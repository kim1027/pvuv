use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 漏斗（`t_funnels`，16 Funnels）：站点上一串按顺序的步骤。结果不落这张表，按步骤从 `t_events` 现算（`FunnelReportRepository`），
/// 算好的进 `t_report_cache`。
///
/// 不派生 `Eq`：`steps` 是 JSON，`serde_json::Value` 只实现了 `PartialEq`。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
#[sea_orm(table_name = "t_funnels")]
pub struct Model {
    /// 雪花 id，接口上是字符串（`funnel_id`）。
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    /// 所属站点（`t_sites.site_id`）。
    pub site_id: String,
    /// 站内不分大小写唯一（只看未删除的，`t_funnels_site_name_key`）。
    pub name: String,
    /// `visit` | `7d`（`FunnelWithin::as_str`）。
    pub within: String,
    /// `[{ "kind": "page" | "event", "pattern": "…" }]`（`FunnelStep`）。
    #[sea_orm(column_type = "JsonBinary")]
    pub steps: Json,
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
