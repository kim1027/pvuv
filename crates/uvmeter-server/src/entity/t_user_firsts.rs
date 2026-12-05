use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 登录用户首访表（`t_user_firsts`）：一个 `(site_id, user_id)` 一行，派生自 `t_visits` 里带这个 `user_id` 的**真人**访问
/// （迁移 `m20261205_000003_user_firsts`）。只给 17 Retention 的 Signed-in users。
///
/// 与 `t_visitor_firsts` 同构、同一条写入路径：只由 `VisitProjector` 整行重算后 upsert（冲突目标 `(site_id, user_id)`）；
/// 用户已没有任何真人访问时软删。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_user_firsts")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    pub site_id: String,
    pub user_id: String,
    /// `first_seen_at` 的 UTC 日期，留存按它分同期群。
    pub first_day: Date,
    pub first_seen_at: DateTimeUtc,
    pub last_seen_at: DateTimeUtc,
    pub first_channel: String,
    pub first_referrer_host: Option<String>,
    pub first_utm_campaign: Option<String>,
    pub first_entry_path: String,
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
