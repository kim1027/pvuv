use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::text_null;

/// 账号的界面语言（2026-12-07 i18n 第 3 期「中文控制台」，系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：
/// `t_users` 加 `locale`，存用户在控制台顶条「Language」里选的语言（`en` / `zh`，取值只在应用层 `AccountLocale` 校验），
/// NULL = 没选过（前端按 localStorage → 浏览器语言 → 英文兜底）。三封认证邮件也按它选语言。
///
/// 不加 CHECK 约束：取值集合跟着前端语言包走，以后加语言只改应用层，不必为此再加迁移（照 meme `t_user.locale` 的取舍）。
#[derive(DeriveMigrationName)]
pub struct Migration;

#[derive(DeriveIden)]
enum TUsers {
    Table,
    Locale,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // 可空、无默认值：PG 只改目录，不重写存量行；存量账号都是「没选过」
        manager
            .alter_table(Table::alter().table(TUsers::Table).add_column(text_null(TUsers::Locale)).take())
            .await
    }
}
