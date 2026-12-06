use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::{big_integer, text, text_null, text_uniq};

use crate::entity::audit::DbClock;

/// 邮箱 + 密码登录（2026-12-05 用户「添加邮箱注册和登录的能力」→「邮箱 + 密码」「算同一个账号」，设计稿 02 / 02f–02s）：
///
/// - `t_users`：`google_sub` 改为可空（只用密码的账号没有它；唯一约束照旧，多个 NULL 不冲突）；新增 `password_hash`
///   （Argon2id 的 PHC 字符串，只用 Google 的账号为空）与 `email_verified_at`（邮箱确认的时刻，0 = 还没确认）；
///   邮箱改为**不区分大小写唯一**：一个邮箱一个账号，Google 与密码登录按它认同一个人。存量账号都是 Google 登录、邮箱 Google 验证过，
///   回填为已确认（取建号时刻）。
/// - `t_auth_tokens`：邮件里的一次性链接（确认邮箱、重设密码），库里只存令牌的 SHA-256。
/// - `t_auth_throttle`：按邮箱的频率限制（输错密码、发信次数），只存邮箱的 SHA-256：没注册的邮箱也会出现在这里，不留明文。
///
/// 表结构规范同初始迁移的文件头（雪花 id 主键、毫秒标准字段、约束名带 `t_`）。
#[derive(DeriveMigrationName)]
pub struct Migration;

#[derive(DeriveIden)]
enum Common {
    Id,
    CreatedAt,
    UpdatedAt,
    DeletedAt,
}

#[derive(DeriveIden)]
enum TUsers {
    Table,
    GoogleSub,
    Email,
    PasswordHash,
    EmailVerifiedAt,
    CreatedAt,
}

#[derive(DeriveIden)]
enum TAuthTokens {
    Table,
    UserId,
    Purpose,
    TokenHash,
    ExpiresAt,
    UsedAt,
}

#[derive(DeriveIden)]
enum TAuthThrottle {
    Table,
    EmailHash,
    Kind,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        self.alter_users(manager).await?;
        self.create_tokens(manager).await?;
        self.create_throttle(manager).await
    }
}

impl Migration {
    async fn alter_users(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        manager
            .alter_table(
                Table::alter()
                    .table(TUsers::Table)
                    .modify_column(ColumnDef::new(TUsers::GoogleSub).text().null())
                    .add_column(text_null(TUsers::PasswordHash))
                    .add_column(big_integer(TUsers::EmailVerifiedAt).default(0))
                    .take(),
            )
            .await?;
        // 存量账号全是 Google 登录（`claims.email_verified` 才放行），邮箱已验证
        manager
            .exec_stmt(
                Query::update()
                    .table(TUsers::Table)
                    .value(TUsers::EmailVerifiedAt, Expr::col(TUsers::CreatedAt))
                    .to_owned(),
            )
            .await?;
        // 原来的普通索引换成唯一索引（同样按 lower(email)）：一个邮箱只能有一个账号，含已软删的（被删账号的邮箱不能另注册一个新号，
        // 与 google_sub 的唯一约束同一个取舍）
        manager
            .drop_index(Index::drop().name("t_users_email_idx").table(TUsers::Table).to_owned())
            .await?;
        manager
            .create_index(
                Index::create()
                    .name("t_users_email_key")
                    .table(TUsers::Table)
                    .col(Func::lower(Expr::col(TUsers::Email)))
                    .unique()
                    .take(),
            )
            .await
    }

    async fn create_tokens(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TAuthTokens::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(big_integer(TAuthTokens::UserId))
            // verify_email | reset_password（`AuthTokenPurpose`）
            .col(text(TAuthTokens::Purpose))
            // 链接里令牌的 SHA-256：令牌是 256 bit 随机数，不需要慢哈希，按哈希直接命中唯一索引
            .col(text_uniq(TAuthTokens::TokenHash))
            // 过期时刻（Unix 毫秒）：确认邮箱 24 小时、重设密码 1 小时
            .col(big_integer(TAuthTokens::ExpiresAt))
            // 用掉的时刻（Unix 毫秒），0 = 还没用：每个链接只能用一次
            .col(big_integer(TAuthTokens::UsedAt).default(0))
            .foreign_key(
                ForeignKey::create()
                    .name("t_auth_tokens_user_id_fkey")
                    .from(TAuthTokens::Table, TAuthTokens::UserId)
                    .to(TUsers::Table, Common::Id),
            )
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        manager
            .create_index(
                Index::create()
                    .name("t_auth_tokens_user_purpose_idx")
                    .table(TAuthTokens::Table)
                    .col(TAuthTokens::UserId)
                    .col(TAuthTokens::Purpose)
                    .take(),
            )
            .await
    }

    async fn create_throttle(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TAuthThrottle::Table)
            .col(big_integer(Common::Id).primary_key())
            // 规范化（去空白、小写）后邮箱的 SHA-256
            .col(text(TAuthThrottle::EmailHash))
            // sign_in_failed | email_sent（`ThrottleKind`）
            .col(text(TAuthThrottle::Kind))
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        manager
            .create_index(
                Index::create()
                    .name("t_auth_throttle_email_kind_idx")
                    .table(TAuthThrottle::Table)
                    .col(TAuthThrottle::EmailHash)
                    .col(TAuthThrottle::Kind)
                    .col(Common::CreatedAt)
                    .take(),
            )
            .await
    }

    /// 同初始迁移的 `with_audit_columns`。不跨迁移复用：已发布的迁移是快照，各自带一份。
    fn with_audit_columns(mut table: TableCreateStatement) -> TableCreateStatement {
        table
            .col(big_integer(Common::CreatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::UpdatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::DeletedAt).default(0))
            .take()
    }
}
