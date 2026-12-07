use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::text_null;

/// 事件去重键（2026-12-07 用户「Uvmeter 是不是也可以去重」→「transaction_id 还不如有 key，采用更通用的写法」）：
/// `t_events` 加 `dedupe_key`，存站长在 `uvmeter.track(name, props, { key })` 里传的键（上报字段叫 `key`，
/// 落库改叫 `dedupe_key`：表里有一堆 `*_id`，一个光秃秃的 `key` 看不出是干什么的）。
///
/// 去重在出报表时做（`GoalReportRepository::first_of_key`）：同站点、同事件名、同键只算最早落库的一条，原始事件全留。
/// 不在入库时用唯一约束挡：分区表的唯一约束必须带分区键 `ts`，跨月的重复挡不住；而且原始事件留着，15.4 和排查都看得到每一条。
#[derive(DeriveMigrationName)]
pub struct Migration;

#[derive(DeriveIden)]
enum TEvents {
    Table,
    Id,
    SiteId,
    Event,
    DedupeKey,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // 可空、无默认值：PG 只改目录，不重写分区里的存量行（同 m20261204_000002_visits 加维度列）
        manager
            .alter_table(Table::alter().table(TEvents::Table).add_column(text_null(TEvents::DedupeKey)).take())
            .await?;
        // 「有没有更早的同键事件」按 (site_id, event, dedupe_key) 找、比 id。绝大多数事件没有键，做成部分索引，几乎不占地方；
        // 建在分区父表上，现有与以后的月分区自动带上。存量都是 NULL，建索引不扫出任何行
        manager
            .create_index(
                Index::create()
                    .name("t_events_site_event_dedupe_key_idx")
                    .table(TEvents::Table)
                    .col(TEvents::SiteId)
                    .col(TEvents::Event)
                    .col(TEvents::DedupeKey)
                    .col(TEvents::Id)
                    .and_where(Expr::col(TEvents::DedupeKey).is_not_null())
                    .take(),
            )
            .await
    }
}
