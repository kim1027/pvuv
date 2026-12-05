use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 目标（`t_goals`，15 Goals）：站点上的一条转化规则。转化不落库，报表按规则从 `t_events` 现算（`GoalReportRepository`）。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_goals")]
pub struct Model {
    /// 雪花 id，接口上是字符串（`goal_id`）。
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    /// 所属站点（`t_sites.site_id`）。
    pub site_id: String,
    /// 站内不分大小写唯一（只看未删除的，`t_goals_site_name_key`）。
    pub name: String,
    /// `event` | `page`（`GoalKind::as_str`）。
    pub kind: String,
    /// 事件名（精确、区分大小写）或页面路径（`*` 通配）。
    pub pattern: String,
    pub revenue: bool,
    /// ISO 4217，`revenue = true` 时必有（库里 CHECK 兜底）。
    pub currency: Option<String>,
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
