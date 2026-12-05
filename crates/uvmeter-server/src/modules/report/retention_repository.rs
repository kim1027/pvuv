use anyhow::Context;
use chrono::{Duration, NaiveDate};
use sea_orm::sea_query::{Condition, Expr, ExprTrait, Func, JoinType, Order, Query, SelectStatement};
use sea_orm::{ColumnTrait, DatabaseConnection, EntityTrait, FromQueryResult, QueryFilter, QuerySelect};

use crate::entity::audit::AuditedEntity;
use crate::entity::t_user_firsts::{Column as Uf, Entity as UserFirsts};
use crate::entity::t_visitor_firsts::{Column as Vf, Entity as VisitorFirsts};
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::infra::sql::SqlQuery;
use crate::modules::report::domain::RetentionDay;
use crate::modules::report::filter::ReportScope;
use crate::modules::visit::domain::Who;

/// 仓储层的原始行：同期群表格的一格，再细分到首访渠道（17.1 按渠道加总，17.3 按同期群加总，一次查询取齐）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct CohortCell {
    /// 第几个同期群：首访周相对区间第一周的序号（0 起）。
    pub cohort: i32,
    pub channel: String,
    /// 0 = 同期群本身的人数；k ≥ 1 = 第 k 周回来的人数。
    pub k: i32,
    pub people: i64,
    /// 其中首访用 Safari / iOS 的（只在 k = 0 的行上有意义）。
    pub safari: i64,
}

#[derive(Debug, FromQueryResult)]
struct FirstDayRow {
    first_day: Option<NaiveDate>,
}

/// 17 Retention 的查询（系统设计 §6.5）。只读派生表：`t_visits` + 首访表（按 [`Who`] 取 `t_visitor_firsts` 或 `t_user_firsts`）。
#[derive(Debug, Clone)]
pub struct RetentionRepository {
    db: DatabaseConnection,
}

impl RetentionRepository {
    /// 一周几天：同期群与「第 k 周」都按 7 天一段切，起点是区间第一天（周一）。
    const WEEK: i32 = 7;

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    /// 站点有没有任何登录用户（17a）。
    pub async fn has_identify(&self, site_id: &str) -> anyhow::Result<bool> {
        let any = UserFirsts::find()
            .select_only()
            .column(Uf::Id)
            .filter(Uf::SiteId.eq(site_id))
            .filter(UserFirsts::alive())
            .limit(1)
            .into_tuple::<i64>()
            .one(&self.db)
            .await
            .context("look up signed-in users")?;
        Ok(any.is_some())
    }

    /// 站点第一个真人访客的首访日（17b 算「够不够两个完整周」）。走 `(site_id, first_day)` 索引。
    pub async fn history_from(&self, site_id: &str) -> anyhow::Result<Option<NaiveDate>> {
        let query = Query::select()
            .expr_as(Func::min(Expr::col(Vf::FirstDay)), "first_day")
            .from(VisitorFirsts)
            .and_where(Expr::col(Vf::SiteId).eq(site_id))
            .and_where(VisitorFirsts::alive())
            .to_owned();
        let rows: Vec<FirstDayRow> = SqlQuery::fetch_all(&self.db, &query).await.context("first day of history")?;
        Ok(rows.into_iter().next().and_then(|row| row.first_day))
    }

    /// 17.1 / 17.3 的全部格子。`scope.from` 是第一个同期群的周一，`scope.to` 是今天；筛选作用在**首次访问**上。
    ///
    /// - `cohort`：区间里首访的人，各取他的首次访问那一行（首访表的 `first_seen_at` 对上 `t_visits.started_at`），
    ///   在那一行上套筛选（`ReportScope::visits`，与其它报表同一份筛选），带出首访渠道与是否 Safari / iOS；
    /// - `back`：这些人之后每周有没有真人访问（不套筛选：问的是「回没回来」，不管回来时从哪来）；
    /// - 外层：同期群人数（k = 0）与每周回来的人数，按渠道细分，`UNION ALL` 一次取回。
    pub async fn cohort_cells(&self, who: Who, scope: &ReportScope) -> anyhow::Result<Vec<CohortCell>> {
        let id = who.id_column();
        let cohort = Query::select()
            .distinct_on([id])
            .expr_as(Expr::col(id), "id")
            .expr_as(self.week_index(scope.from), "cohort")
            .column(Vi::Channel)
            .expr_as(self.safari(), "safari")
            .from(Visits)
            .cond_where(
                scope
                    .visits()
                    .add(Expr::col(Vi::PageviewsClean).gt(0))
                    .add(Expr::tuple([Expr::col(id), Expr::col(Vi::StartedAt)]).in_subquery(self.firsts(who, scope))),
            )
            // 同一个人同一毫秒开始的两次访问（极少）只留一行
            .order_by(id, Order::Asc)
            .order_by(Vi::StartedAt, Order::Asc)
            .to_owned();
        let back = Query::select()
            .distinct()
            .expr_as(Expr::col(id), "id")
            .expr_as(self.week_index(scope.from), "week")
            .from(Visits)
            .cond_where(
                Condition::all()
                    .add(Expr::col(Vi::SiteId).eq(scope.site_id.as_str()))
                    .add(Expr::col(Vi::Day).gte(scope.from + Duration::days(i64::from(Self::WEEK))))
                    .add(Expr::col(Vi::Day).lte(scope.to))
                    .add(Visits::alive())
                    .add(Expr::col(Vi::PageviewsClean).gt(0))
                    .add(Expr::col(id).in_subquery(Query::select().column("id").from("cohort").to_owned())),
            )
            .to_owned();

        let sizes = Query::select()
            .columns([("c", "cohort"), ("c", "channel")])
            .expr_as(Expr::val(0i32), "k")
            .expr_as(SqlQuery::count_all(), "people")
            .expr_as(SqlQuery::count_all().filter(Expr::col(("c", "safari"))), "safari")
            .from_as("cohort", "c")
            .group_by_columns([("c", "cohort"), ("c", "channel")])
            .to_owned();
        let returns = Query::select()
            .columns([("c", "cohort"), ("c", "channel")])
            .expr_as(Expr::col(("b", "week")).sub(Expr::col(("c", "cohort"))), "k")
            .expr_as(SqlQuery::count_all(), "people")
            .expr_as(SqlQuery::count_all().filter(Expr::col(("c", "safari"))), "safari")
            .from_as("cohort", "c")
            .join_as(
                JoinType::InnerJoin,
                "back",
                "b",
                Expr::col(("b", "id"))
                    .equals(("c", "id"))
                    .and(Expr::col(("b", "week")).gt(Expr::col(("c", "cohort")))),
            )
            .group_by_columns([("c", "cohort"), ("c", "channel"), ("b", "week")])
            .to_owned();
        let Some(query) = SqlQuery::union_all([sizes, returns]) else {
            return Ok(Vec::new());
        };
        let query = query.with(SqlQuery::ctes([("cohort", cohort), ("back", back)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("retention cohorts of {}", who.key()))
    }

    /// 17.2：区间里每天的真人，按「当天首次来 / 之前来过」分（只回有人的天，补 0 由服务层做）。筛选作用在当天的访问上，同 11–14。
    pub async fn daily(&self, who: Who, scope: &ReportScope) -> anyhow::Result<Vec<RetentionDay>> {
        let id = who.id_column();
        let firsts = who.firsts_table();
        let v = Query::select()
            .distinct()
            .column(Vi::Day)
            .expr_as(Expr::col(id), "id")
            .from(Visits)
            .cond_where(
                scope
                    .visits()
                    .add(Expr::col(Vi::PageviewsClean).gt(0))
                    .add(Expr::col(id).is_not_null()),
            )
            .to_owned();
        let returning = Expr::col((firsts, "first_day")).lt(Expr::col(("v", "day")));
        let query = Query::select()
            .expr_as(Expr::col(("v", "day")), "date")
            .expr_as(SqlQuery::count_all().filter(returning.clone().not()), "new")
            .expr_as(SqlQuery::count_all().filter(returning), "returning")
            .from("v")
            .join(
                JoinType::InnerJoin,
                firsts,
                Expr::col((firsts, "site_id"))
                    .eq(scope.site_id.as_str())
                    .and(Expr::col((firsts, id)).equals(("v", "id")))
                    .and(who.firsts_alive()),
            )
            .group_by_col(("v", "day"))
            .order_by(("v", "day"), Order::Asc)
            .to_owned()
            .with(SqlQuery::ctes([("v", v)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("new and returning {}", who.key()))
    }

    /// 区间里首访的人与他首访的开始时刻（同期群那一行的子查询）。
    fn firsts(&self, who: Who, scope: &ReportScope) -> SelectStatement {
        let table = who.firsts_table();
        Query::select()
            .columns([who.id_column(), "first_seen_at"])
            .from(table)
            .and_where(Expr::col((table, "site_id")).eq(scope.site_id.as_str()))
            .and_where(Expr::col((table, "first_day")).gte(scope.from))
            .and_where(Expr::col((table, "first_day")).lte(scope.to))
            .and_where(who.firsts_alive())
            .to_owned()
    }

    /// `(day - 第一个周一) / 7`：日期落在区间第几周（date - date 是天数，整数相除向下取整）。
    fn week_index(&self, from: NaiveDate) -> Expr {
        Expr::col(Vi::Day).sub(Expr::val(from).cast_as("date")).div(Self::WEEK)
    }

    /// 首访用的是不是 Safari 或 iPhone / iPad 上的浏览器（iOS 上都是 WebKit，同一条 7 天 cookie 规则）。浏览器 / 系统的取值是
    /// uap-core 的名字（`Safari`、`Mobile Safari`、`Mobile Safari UI/WKWebView`；`iOS`），见 `UserAgentReader`。
    fn safari(&self) -> Expr {
        Func::coalesce([
            Expr::col(Vi::Os).eq("iOS").or(Expr::col(Vi::Browser).like("%Safari%")),
            Expr::val(false),
        ])
        .into()
    }
}
