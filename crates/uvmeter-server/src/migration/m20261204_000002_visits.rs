use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::{big_integer, date, integer_null, text, text_null, timestamp_with_time_zone};

use crate::entity::audit::DbClock;

/// 站点报表的底座（系统设计 `docs/design/2026-12-04-site-reports.md` §3、§11 第 1 期）：
/// `t_events` 加报表维度列，新建派生表 `t_visits`（一次访问一行）与 `t_visitor_firsts`（一个访客一行）。
///
/// 派生表都能从 `t_events` 重算（`VisitProjector`），存量由 `uvmeter rebuild-derived` 回填，所以这里不搬数据。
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
enum TEvents {
    Table,
    SiteId,
    SessionId,
    Ts,
    ReferrerHost,
    Browser,
    BrowserVersion,
    Os,
    OsVersion,
    Device,
}

#[derive(DeriveIden)]
enum TVisits {
    Table,
    SiteId,
    Day,
    SessionId,
    VisitorId,
    UserId,
    StartedAt,
    EndedAt,
    EntryPath,
    ExitPath,
    PageviewsClean,
    PageviewsExcluded,
    DurationMs,
    Channel,
    ReferrerHost,
    UtmSource,
    UtmMedium,
    UtmCampaign,
    UtmTerm,
    UtmContent,
    ClickIdType,
    Country,
    Region,
    City,
    Device,
    Browser,
    Os,
    Lang,
    ScreenWidth,
    WorstVerdict,
}

#[derive(DeriveIden)]
enum TVisitorFirsts {
    Table,
    SiteId,
    VisitorId,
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
        self.extend_events(manager).await?;
        self.create_visits(manager).await?;
        self.create_visitor_firsts(manager).await
    }
}

impl Migration {
    const VISITS_DEFAULT_PARTITION: &'static str = "t_visits_default";

    /// `t_events` 加报表维度列（都可空、无默认值：PG 只改目录，不重写分区里的存量行）。
    /// 再加 `(site_id, session_id, ts)` 索引：消费端每批都按访问重算 `t_visits`，要按会话取事件。
    /// 在分区父表上建索引会给每个分区各建一份、期间挡写；内测期间存量小，可以接受，量大后再改成逐分区 CONCURRENTLY。
    async fn extend_events(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        manager
            .alter_table(
                Table::alter()
                    .table(TEvents::Table)
                    .add_column(text_null(TEvents::ReferrerHost))
                    .add_column(text_null(TEvents::Browser))
                    .add_column(text_null(TEvents::BrowserVersion))
                    .add_column(text_null(TEvents::Os))
                    .add_column(text_null(TEvents::OsVersion))
                    .add_column(text_null(TEvents::Device))
                    .take(),
            )
            .await?;
        manager
            .create_index(
                Index::create()
                    .name("t_events_site_session_ts_idx")
                    .table(TEvents::Table)
                    .col(TEvents::SiteId)
                    .col(TEvents::SessionId)
                    .col(TEvents::Ts)
                    .take(),
            )
            .await
    }

    /// 一次访问一行，按 `day`（UTC 日期）月分区。SDK 的会话跨 UTC 自然日就换新（`packages/sdk/src/identity.ts`），
    /// 所以访问不跨天，`(site_id, day, session_id)` 就是访问的业务键（唯一约束，消费端 upsert 的冲突目标）。
    /// 主键照规范是雪花 `id`，分区表的主键要带分区键，所以是 `(id, day)`（同 `t_events` 的 `(id, ts)`）。
    async fn create_visits(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TVisits::Table)
            .col(big_integer(Common::Id))
            .col(text(TVisits::SiteId))
            .col(date(TVisits::Day))
            .col(text(TVisits::SessionId))
            .col(text(TVisits::VisitorId))
            // 访客侧的用户标识（SDK `identify()`），这次访问里最近出现的非空值；不是 t_users.id，不建外键
            .col(text_null(TVisits::UserId))
            .col(timestamp_with_time_zone(TVisits::StartedAt))
            .col(timestamp_with_time_zone(TVisits::EndedAt))
            // 最早 / 最晚一条 pageview 的路径；访问里没有 pageview 时取最早 / 最晚的事件
            .col(text(TVisits::EntryPath))
            .col(text(TVisits::ExitPath))
            // 「算真人」= pageviews_clean > 0；跳出 = pageviews_clean = 1
            .col(big_integer(TVisits::PageviewsClean))
            .col(big_integer(TVisits::PageviewsExcluded))
            // page_leave 上报的可见时长之和
            .col(big_integer(TVisits::DurationMs))
            // 以下都取访问第一条事件的（入口决定来源）；channel 是 core 的 ChannelClassifier 算的
            .col(text(TVisits::Channel))
            .col(text_null(TVisits::ReferrerHost))
            .col(text_null(TVisits::UtmSource))
            .col(text_null(TVisits::UtmMedium))
            .col(text_null(TVisits::UtmCampaign))
            .col(text_null(TVisits::UtmTerm))
            .col(text_null(TVisits::UtmContent))
            .col(text_null(TVisits::ClickIdType))
            .col(text_null(TVisits::Country))
            .col(text_null(TVisits::Region))
            .col(text_null(TVisits::City))
            .col(text_null(TVisits::Device))
            .col(text_null(TVisits::Browser))
            .col(text_null(TVisits::Os))
            .col(text_null(TVisits::Lang))
            .col(integer_null(TVisits::ScreenWidth))
            // 访问内最差的判定：bot > suspect > crawler > clean（14 Traffic quality 用）
            .col(text(TVisits::WorstVerdict))
            .primary_key(Index::create().col(Common::Id).col(TVisits::Day))
            .partition_by_range([TVisits::Day])
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        manager
            .create_index(
                Index::create()
                    .name("t_visits_site_day_session_key")
                    .table(TVisits::Table)
                    .col(TVisits::SiteId)
                    .col(TVisits::Day)
                    .col(TVisits::SessionId)
                    .unique()
                    .take(),
            )
            .await?;
        // 留存与首访归因：按访客找他的全部访问
        manager
            .create_index(
                Index::create()
                    .name("t_visits_site_visitor_day_idx")
                    .table(TVisits::Table)
                    .col(TVisits::SiteId)
                    .col(TVisits::VisitorId)
                    .col(TVisits::Day)
                    .take(),
            )
            .await?;
        // 兜底分区，理由同 t_events_default；各月分区由 MonthlyPartitionMaintainer 提前建
        manager
            .create_table(
                Table::create()
                    .table(Self::VISITS_DEFAULT_PARTITION)
                    .partition_of(TVisits::Table)
                    .extra("DEFAULT")
                    .take(),
            )
            .await
    }

    /// 一个访客一行：第一次 / 最近一次**真人**访问，与第一次真人访问的来源（15.3 First visit、17 留存、17.3）。
    /// 行数 = 访客数，远小于事件，不分区。
    async fn create_visitor_firsts(&self, manager: &SchemaManager<'_>) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TVisitorFirsts::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(text(TVisitorFirsts::SiteId))
            .col(text(TVisitorFirsts::VisitorId))
            // first_seen_at 的 UTC 日期，留存按它分同期群
            .col(date(TVisitorFirsts::FirstDay))
            .col(timestamp_with_time_zone(TVisitorFirsts::FirstSeenAt))
            .col(timestamp_with_time_zone(TVisitorFirsts::LastSeenAt))
            .col(text(TVisitorFirsts::FirstChannel))
            .col(text_null(TVisitorFirsts::FirstReferrerHost))
            .col(text_null(TVisitorFirsts::FirstUtmCampaign))
            .col(text(TVisitorFirsts::FirstEntryPath))
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        manager
            .create_index(
                Index::create()
                    .name("t_visitor_firsts_site_visitor_key")
                    .table(TVisitorFirsts::Table)
                    .col(TVisitorFirsts::SiteId)
                    .col(TVisitorFirsts::VisitorId)
                    .unique()
                    .take(),
            )
            .await?;
        manager
            .create_index(
                Index::create()
                    .name("t_visitor_firsts_site_first_day_idx")
                    .table(TVisitorFirsts::Table)
                    .col(TVisitorFirsts::SiteId)
                    .col(TVisitorFirsts::FirstDay)
                    .take(),
            )
            .await
    }

    /// 同初始迁移的 `with_audit_columns`。不跨迁移复用：已发布的迁移是快照，各自带一份，改一处不会改到另一份的结果。
    fn with_audit_columns(mut table: TableCreateStatement) -> TableCreateStatement {
        table
            .col(big_integer(Common::CreatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::UpdatedAt).default(DbClock::now_ms()))
            .col(big_integer(Common::DeletedAt).default(0))
            .take()
    }
}
