use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 邮件里的一次性链接（`t_auth_tokens`，迁移 `m20261205_000004_email_auth`）：确认邮箱、重设密码。
/// 链接里是随机令牌，库里只存它的 SHA-256（同 `t_sessions`）：库泄露也拿不到能用的链接。读写都经 `AuthTokenRepository`。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_auth_tokens")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    /// `t_users.id`。
    pub user_id: i64,
    /// `verify_email` | `reset_password`（`AuthTokenPurpose`）。
    pub purpose: String,
    #[sea_orm(unique)]
    pub token_hash: String,
    /// 过期时刻（Unix 毫秒）。
    pub expires_at: i64,
    /// 用掉的时刻（Unix 毫秒），0 = 还没用。
    pub used_at: i64,
    pub created_at: i64,
    pub updated_at: i64,
    /// 0 = 有效。重设了密码后，同一账号其它没用的重设链接软删。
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
