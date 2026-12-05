use sea_orm_migration::prelude::*;
use sea_orm_migration::schema::{big_integer, boolean, text, text_null};

use crate::entity::audit::DbClock;

/// 15 Goals 的规则表（系统设计 `docs/design/2026-12-04-site-reports.md` §3.4、§11 第 3 期）。
///
/// 目标是「已存事件上的一条规则」，不另存转化：报表每次按规则从 `t_events` 现算，所以新建 / 改规则立刻覆盖全部历史
/// （设计稿 M4「Counts your whole history as soon as you add it」），删除只软删规则、事件不动（M4b「加回来数字都回来」）。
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
enum TGoals {
    Table,
    SiteId,
    Name,
    Kind,
    Pattern,
    Revenue,
    Currency,
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let table = Table::create()
            .table(TGoals::Table)
            .col(big_integer(Common::Id).primary_key())
            .col(text(TGoals::SiteId))
            // 磁贴上显示的名字，1–64 字（`GoalInput` 校验）
            .col(text(TGoals::Name))
            // event = 自定义事件名精确匹配；page = pageview 的路径通配
            .col(text(TGoals::Kind))
            // 事件名，或不含域名与查询串的路径（`*` 通配）。不叫 match：那是 Rust 关键字，也是 SQL 的非保留字
            .col(text(TGoals::Pattern))
            // 只对 event：从事件的 props.revenue 读金额，只加 props.currency = currency 的
            .col(boolean(TGoals::Revenue).default(false))
            .col(text_null(TGoals::Currency))
            .check(Expr::col(TGoals::Kind).is_in(["event", "page"]))
            // 库里兜底：带收入就必须有币种，币种是 ISO 4217 三个大写字母，页面目标不带收入
            .check(
                Condition::any()
                    .add(Expr::col(TGoals::Revenue).eq(false))
                    .add(
                        Condition::all()
                            .add(Expr::col(TGoals::Kind).eq("event"))
                            .add(Expr::col(TGoals::Currency).binary(BinOper::Custom("~"), "^[A-Z]{3}$")),
                    ),
            )
            .foreign_key(
                ForeignKey::create()
                    .name("t_goals_site_id_fkey")
                    .from(TGoals::Table, TGoals::SiteId)
                    .to(TSites::Table, TSites::SiteId),
            )
            .take();
        manager.create_table(Self::with_audit_columns(table)).await?;
        // 站内不重名（不分大小写，只看未删除的）：撞了由仓储层认成业务码（设计稿 M4c）。
        // 同时是「按站点列目标」的索引（前导列 site_id）。
        manager
            .create_index(
                Index::create()
                    .name("t_goals_site_name_key")
                    .table(TGoals::Table)
                    .col(TGoals::SiteId)
                    .col(Func::lower(Expr::col(TGoals::Name)))
                    .and_where(Expr::col(Common::DeletedAt).eq(0i64))
                    .unique()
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
