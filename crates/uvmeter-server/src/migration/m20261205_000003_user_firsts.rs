use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::{big_integer, date, text, text_null, timestamp_with_time_zone};

use crate::entity::audit::DbClock;

/// 17 Retention 的 Signed-in users（系统设计 `docs/design/2026-12-04-site-reports.md` §3.3、§6.5、§11 第 5 期）：
/// 新表 `t_user_firsts`（一个登录用户一行，与 `t_visitor_firsts` 同构，键换成站长 `identify()` 传进来的 `user_id`），
/// 以及 `t_visits` 上按 `user_id` 找访问的部分索引。
///
/// 派生表从 `t_visits` 重算（`VisitProjector`），存量由 `uvmeter rebuild-derived` 回填，这里不搬数据。
/// 表结构规范同初始迁移的文件头（雪花 id 主键、毫秒标准字段、只软删、约束名带 `t_`）。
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
enum TVisits {
    Table,
    SiteId,
    UserId,
    Day,
}

#[derive(DeriveIden)]
enum TUserFirsts {
    Table,
    SiteId,
    UserId,
    FirstDay,
    FirstSeenAt,
    LastSeenAt,
    FirstChannel,
    FirstReferrerHost,
    FirstUtmCampaign,
    FirstEntryPath,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TUserFirsts::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(text(TUserFirsts::SiteId))
            // 站长 identify() 传的值，原样存（设计稿 17a 在界面上提醒传 id、不要传邮箱）；SDK 截在 64 字（`Tracker.MAX_EVENT_LEN`）
            .col(text(TUserFirsts::UserId))
            // first_seen_at 的 UTC 日期，留存按它分同期群
            .col(date(TUserFirsts::FirstDay))
            // 第一次 / 最近一次带这个 user_id 的真人访问
            .col(timestamp_with_time_zone(TUserFirsts::FirstSeenAt))
            .col(timestamp_with_time_zone(TUserFirsts::LastSeenAt))
            // 那次访问的来源（17.3 按它分）；与 t_visitor_firsts 同一组列，写入路径共用一份
            .col(text(TUserFirsts::FirstChannel))
            .col(text_null(TUserFirsts::FirstReferrerHost))
            .col(text_null(TUserFirsts::FirstUtmCampaign))
            .col(text(TUserFirsts::FirstEntryPath))
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        manager
            .create_index(
                Index::create()
                    .name("t_user_firsts_site_user_key")
                    .table(TUserFirsts::Table)
                    .col(TUserFirsts::SiteId)
                    .col(TUserFirsts::UserId)
                    .unique()
                    .take(),
            )
            .await?;
        manager
            .create_index(
                Index::create()
                    .name("t_user_firsts_site_first_day_idx")
                    .table(TUserFirsts::Table)
                    .col(TUserFirsts::SiteId)
                    .col(TUserFirsts::FirstDay)
                    .take(),
            )
            .await?;
        // 重算某个用户的首访要找他全部带 user_id 的访问（跨所有月分区）。绝大多数访问没有 user_id，做成部分索引，几乎不占地方；
        // 建在分区父表上，现有与以后的月分区自动带上
        manager
            .create_index(
                Index::create()
                    .name("t_visits_site_user_day_idx")
                    .table(TVisits::Table)
                    .col(TVisits::SiteId)
                    .col(TVisits::UserId)
                    .col(TVisits::Day)
                    .and_where(Expr::col(TVisits::UserId).is_not_null())
                    .take(),
            )
            .await
    }
}

impl Migration {
    /// 同初始迁移的 `with_audit_columns`。不跨迁移复用：已发布的迁移是快照，各自带一份，改一处不会改到另一份的结果。
    fn with_audit_columns(mut table: TableCreateStatement) -> TableCreateStatement {
        table
            .col(big_integer(Common::CreatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::UpdatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::DeletedAt).default(0))
            .take()
    }
}
