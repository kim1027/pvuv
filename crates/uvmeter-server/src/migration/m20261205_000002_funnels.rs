use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::{big_integer, big_integer_null, date_null, json_binary, json_binary_null, text, text_null};

use crate::entity::audit::DbClock;

/// 16 Funnels 的规则表与漏斗 / 留存共用的结果缓存（系统设计 `docs/design/2026-12-04-site-reports.md` §3.5、§3.6、§11 第 4 期）。
///
/// 漏斗与目标一样是「已存事件上的一条规则」：结果每次从 `t_events` 按步骤现算，新建 / 修改立刻覆盖全部历史（设计稿 M5）。
/// 它比目标重（每个访客按顺序走步骤），长区间可能算上十几秒，所以结果进 `t_report_cache`，算不完时接口回「计算中」（16c）。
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
enum TSites {
    Table,
    SiteId,
}

#[derive(DeriveIden)]
enum TFunnels {
    Table,
    SiteId,
    Name,
    Within,
    Steps,
}

#[derive(DeriveIden)]
enum TReportCache {
    Table,
    SiteId,
    Report,
    SubjectId,
    ParamsHash,
    Status,
    Payload,
    DataThrough,
    ComputedAt,
    Error,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let funnels = Table::create()
            .table(TFunnels::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(text(TFunnels::SiteId))
            // 磁贴上显示的名字，1–64 字（`FunnelDraft` 校验）
            .col(text(TFunnels::Name))
            // visit = 每一步都在同一次访问里；7d = 第 1 步之后 7 天内（同一浏览器，任何访问）
            .col(text(TFunnels::Within))
            // [{ "kind": "page" | "event", "pattern": "…" }]，2–8 步；与目标同一套匹配（`GoalRule`）
            .col(json_binary(TFunnels::Steps))
            .check(Expr::col(TFunnels::Within).is_in(["visit", "7d"]))
            .foreign_key(
                ForeignKey::create()
                    .name("t_funnels_site_id_fkey")
                    .from(TFunnels::Table, TFunnels::SiteId)
                    .to(TSites::Table, TSites::SiteId),
            )
            .take();
        manager.create_table(Self::with_audit_columns(funnels)).await?;
        // 站内不重名（不分大小写，只看未删除的），同 `t_goals_site_name_key`；撞了由仓储层认成业务码（设计稿 M5 Name taken）
        manager
            .create_index(
                Index::create()
                    .name("t_funnels_site_name_key")
                    .table(TFunnels::Table)
                    .col(TFunnels::SiteId)
                    .col(Func::lower(Expr::col(TFunnels::Name)))
                    .and_where(Expr::col(Common::DeletedAt).eq(0i64))
                    .unique()
                    .take(),
            )
            .await?;

        let cache = Table::create()
            .table(TReportCache::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(text(TReportCache::SiteId))
            // funnel | retention
            .col(text(TReportCache::Report))
            // 结果属于哪一条定义（漏斗 id）：改 / 删漏斗时按它把旧结果一起软删。留存没有定义，为 NULL
            .col(big_integer_null(TReportCache::SubjectId))
            // sha256(站点 + 报表 + 规范化参数)，参数里带定义的版本（`updated_at`），所以改过的定义永远对不上旧行
            .col(text(TReportCache::ParamsHash))
            // computing | ready | failed
            .col(text(TReportCache::Status))
            // 与接口里那一块同形的 JSON；重算期间保留上一份，先给旧数再换新数
            .col(json_binary_null(TReportCache::Payload))
            // payload 覆盖到的最后一天（UTC）：区间往后挪了一天，旧结果就不再是这个区间的
            .col(date_null(TReportCache::DataThrough))
            // payload 算完的时刻（毫秒，0 = 还没有过）
            .col(big_integer(TReportCache::ComputedAt).default(0))
            // 最近一次失败的原因（只给日志与排查，不给前端）
            .col(text_null(TReportCache::Error))
            .check(Expr::col(TReportCache::Report).is_in(["funnel", "retention"]))
            .check(Expr::col(TReportCache::Status).is_in(["computing", "ready", "failed"]))
            .foreign_key(
                ForeignKey::create()
                    .name("t_report_cache_site_id_fkey")
                    .from(TReportCache::Table, TReportCache::SiteId)
                    .to(TSites::Table, TSites::SiteId),
            )
            .take();
        manager.create_table(Self::with_audit_columns(cache)).await?;
        // 一个参数组合一行（只看未删除的）：软删掉的旧行不挡新结果。认领计算的 `ON CONFLICT (params_hash) WHERE deleted_at = 0`
        // 要写同一个谓词才认得出这个部分索引（`ReportCache::claim`）
        manager
            .create_index(
                Index::create()
                    .name("t_report_cache_params_hash_key")
                    .table(TReportCache::Table)
                    .col(TReportCache::ParamsHash)
                    .and_where(Expr::col(Common::DeletedAt).eq(0i64))
                    .unique()
                    .take(),
            )
            .await?;
        // 改 / 删漏斗时按定义找它的缓存行
        manager
            .create_index(
                Index::create()
                    .name("t_report_cache_subject_idx")
                    .table(TReportCache::Table)
                    .col(TReportCache::SubjectId)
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
