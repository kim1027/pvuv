use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 按邮箱的频率限制记录（`t_auth_throttle`，迁移 `m20261205_000004_email_auth`）：一次输错密码、一封发出的信各一行，
/// 按 `created_at` 数最近一段时间里有几行。只存邮箱的 SHA-256（没注册的邮箱也会出现）。读写都经 `AuthThrottle`，
/// 超过一天的行没用了，`DataExpiry` 每天删掉。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_auth_throttle")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    pub email_hash: String,
    /// `sign_in_failed` | `email_sent`（`ThrottleKind`）。
    pub kind: String,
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
