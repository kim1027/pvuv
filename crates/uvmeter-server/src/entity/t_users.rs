use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 控制台账号（`t_users`）。Google 与邮箱 + 密码两种登录（2026-12-05 起，迁移 `m20261205_000004_email_auth`），
/// 一个邮箱一个账号：两种方式都证明了这个邮箱属于你，进的是同一个账号。Google 登录先按 `sub` 认人（邮箱可能变、`sub` 不会），
/// 认不出再按邮箱认，并把 `sub` 记到那个账号上。别的表的 `user_id` 都指向这里的 `id`。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel)]
#[sea_orm(table_name = "t_users")]
pub struct Model {
    /// 雪花 ID（`SnowflakeGenerator`），应用侧生成。
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    /// 唯一约束含已软删除的账号：被删的账号用同一个 Google 账号登录不会复活，也不会另建新号。只用密码的账号为空。
    #[sea_orm(unique)]
    pub google_sub: Option<String>,
    /// 不区分大小写唯一（`t_users_email_key`，按 `lower(email)`，含已软删的账号）。邮箱注册的存规范化后的小写。
    pub email: String,
    /// Argon2id 的 PHC 字符串（`auth::password::PasswordHasher`）；只用过 Google 的账号为空，经「忘记密码」设一个。
    pub password_hash: Option<String>,
    /// 邮箱确认的时刻（Unix 毫秒），0 = 还没确认：邮箱注册的账号点了确认链接才能登录；Google 登录的一建号就是已确认。
    pub email_verified_at: i64,
    pub name: Option<String>,
    pub avatar_url: Option<String>,
    /// 界面语言 `en` / `zh`（迁移 `m20261207_000002_user_locale`，取值由 `auth::domain::AccountLocale` 校验），
    /// NULL = 没选过。邮箱注册时取注册页的语言，Google 首次登录建号时为 NULL；控制台顶条「Language」经 `PATCH /api/auth/me` 改它。
    pub locale: Option<String>,
    /// 最近一次登录（Unix 毫秒）。
    pub last_login_at: i64,
    pub created_at: i64,
    pub updated_at: i64,
    /// 0 = 未删除。被删的账号拿着旧会话也进不来（`SessionRepository::find_user` 只认活账号）。
    pub deleted_at: i64,
    /// 取「令牌对应的账号」时要 join 会话（`SessionRepository::find_user`）。
    #[sea_orm(has_many)]
    pub sessions: HasMany<super::t_sessions::Entity>,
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
