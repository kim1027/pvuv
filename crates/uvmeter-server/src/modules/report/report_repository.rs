use anyhow::Context;
use chrono::{DateTime, Utc};
use sea_orm::sea_query::extension::postgres::PgExpr;
use sea_orm::sea_query::{Condition, Expr, ExprTrait, Func, JoinType, Order, Query, SelectStatement, WindowStatement};
use sea_orm::{DatabaseConnection, FromQueryResult};
use uvmeter_core::score::outcome::Verdict;
use uvmeter_core::wire::ingest_event::IngestEvent;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::infra::sql::SqlQuery;
use crate::modules::report::domain::{
    DimensionRow, EntryPageRow, ExitPageRow, HumanShareRow, LiveRow, OutboundRow, PageStatRow, PaidClickRow, ReportTotals,
};
use crate::modules::report::filter::{FilterDimension, ReportScope};

/// 仓储层的原始行：一个计数。
#[derive(Debug, FromQueryResult)]
struct CountRow {
    count: i64,
}

/// 仓储层的原始行：W4 最近 30 分钟的两个人数。
#[derive(Debug, Default, FromQueryResult)]
pub struct LiveCounts {
    pub human_visitors: i64,
    pub excluded_visitors: i64,
}

/// 仓储层的原始行：某一分钟有真人浏览的访客数（只回有人的分钟，补 0 由服务层做）。
#[derive(Debug, FromQueryResult)]
pub struct LiveMinute {
    pub minute: DateTime<Utc>,
    pub visitors: i64,
}

/// 仓储层的原始行：最近一次真人浏览的时刻。
#[derive(Debug, FromQueryResult)]
struct LastSeenRow {
    ts: DateTime<Utc>,
}

/// 站点报表（11–14、W4）的查询（系统设计 §6.2、§6.6）。
///
/// 访问级的数（访客、渠道、入口 / 出口、地区设备…）读 `t_visits`，筛选经 [`ReportScope::visits`] 只实现一次；
/// 页面级的数（浏览量、可见时长、外链、按页的真人占比）读 `t_events`，筛选经 [`ReportScope::event_window`] 落到会话上。
/// 「算真人」：访问 = `pageviews_clean > 0`，事件 = `verdict = 'clean'`（与 04 同一口径）。
///
/// 与 `StatsRepository` 同一条规矩：只用 sea-query 构造器；要按「算出来的值」分组的，先在 CTE 里算成普通列
/// （GROUP BY 里不能重复写带参数的表达式，见 `StatsRepository` 的类型注释）。
#[derive(Debug, Clone)]
pub struct ReportRepository {
    db: DatabaseConnection,
}

impl ReportRepository {
    /// 每张表的行数（设计稿每个区块是 Top 20）。
    const TOP_LIMIT: u64 = 20;
    /// W4 的 Reading now 列几页（设计稿 4 行）。
    const LIVE_PAGES: u64 = 4;

    const PAGEVIEW: &'static str = IngestEvent::PAGEVIEW;
    const PAGE_LEAVE: &'static str = IngestEvent::PAGE_LEAVE;
    const OUTBOUND_CLICK: &'static str = IngestEvent::OUTBOUND_CLICK;
    const CLEAN: &'static str = Verdict::Clean.as_str();

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    /// 范围里的真人访客与全部访客。
    pub async fn totals(&self, scope: &ReportScope) -> anyhow::Result<ReportTotals> {
        let query = Query::select()
            .expr_as(Self::human_visitors(), "visitors")
            .expr_as(Func::count_distinct(Expr::col(Vi::VisitorId)), "all_visitors")
            .from(Visits)
            .cond_where(scope.visits())
            .to_owned();
        // 不带 GROUP BY 的聚合恒有一行
        Ok(SqlQuery::fetch_all::<ReportTotals, _, _>(&self.db, &query)
            .await
            .with_context(|| format!("report totals for {}", scope.site_id))?
            .into_iter()
            .next()
            .unwrap_or_default())
    }

    /// 按一个维度分组的真人 / 全部访客，Top 20；不知道的值（NULL）一行，排最后。`Page` 不是访问上的值，回空。
    pub async fn dimension(&self, scope: &ReportScope, dimension: FilterDimension) -> anyhow::Result<Vec<DimensionRow>> {
        self.group_visits(scope, dimension, false).await
    }

    /// 同 [`Self::dimension`]，但不要 NULL 那一行：来源站点、UTM 这类「没有」本身就是另一张表（Direct）的维度。
    pub async fn known_dimension(&self, scope: &ReportScope, dimension: FilterDimension) -> anyhow::Result<Vec<DimensionRow>> {
        self.group_visits(scope, dimension, true).await
    }

    /// 12.4：带广告点击 id 的访问，按广告网络。点击数含非真人（广告网络按全部点击收费，这正是这张表要说的）。
    pub async fn paid_clicks(&self, scope: &ReportScope) -> anyhow::Result<Vec<PaidClickRow>> {
        let query = Query::select()
            .expr_as(Expr::col(Vi::ClickIdType), "value")
            .expr_as(SqlQuery::count_all(), "clicks")
            .expr_as(SqlQuery::count_all().filter(Self::is_human_visit()), "human")
            .from(Visits)
            .cond_where(scope.visits())
            .and_where(Expr::col(Vi::ClickIdType).is_not_null())
            .group_by_col(Vi::ClickIdType)
            .order_by("clicks", Order::Desc)
            .order_by("value", Order::Asc)
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("paid clicks for {}", scope.site_id))
    }

    /// 11.1：每页的真人访客、浏览、平均可见时长，以及从这页进来 / 在这页离开的真人访问数（跳出、出口率的分子分母）。
    pub async fn all_pages(&self, scope: &ReportScope) -> anyhow::Result<Vec<PageStatRow>> {
        let query = Query::select()
            .expr_as(Expr::col(("pv", "path")), "path")
            .expr_as(Expr::col(("pv", "visitors")), "visitors")
            .expr_as(Expr::col(("pv", "pageviews")), "pageviews")
            .expr_as(Expr::col(("pv", "avg_visible_ms")), "avg_visible_ms")
            .expr_as(SqlQuery::zero_if_null(("en", "entries")), "entries")
            .expr_as(SqlQuery::zero_if_null(("en", "bounces")), "bounces")
            .expr_as(SqlQuery::zero_if_null(("ex", "exits")), "exits")
            .from("pv")
            .join(JoinType::LeftJoin, "en", Expr::col(("en", "path")).equals(("pv", "path")))
            .join(JoinType::LeftJoin, "ex", Expr::col(("ex", "path")).equals(("pv", "path")))
            .and_where(Expr::col(("pv", "pageviews")).gt(0i64))
            .order_by(("pv", "visitors"), Order::Desc)
            .order_by(("pv", "pageviews"), Order::Desc)
            .order_by(("pv", "path"), Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes(Self::page_ctes(scope)));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("all pages for {}", scope.site_id))
    }

    /// 范围里有真人浏览的不同页面数。
    pub async fn pages_total(&self, scope: &ReportScope) -> anyhow::Result<i64> {
        let query = Query::select()
            .expr_as(Func::count_distinct(Expr::col(Ev::Path)), "count")
            .from(Events)
            .cond_where(scope.event_window().events())
            .and_where(Expr::col(Ev::Event).eq(Self::PAGEVIEW))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .to_owned();
        let rows: Vec<CountRow> = SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("pages total for {}", scope.site_id))?;
        Ok(rows.into_iter().next().map_or(0, |row| row.count))
    }

    /// 11.2：真人访问按入口页。跳出 = 这次访问只有一次真人浏览。
    pub async fn entry_pages(&self, scope: &ReportScope) -> anyhow::Result<Vec<EntryPageRow>> {
        let query = Query::select()
            .expr_as(Expr::col("path"), "path")
            .column("entries")
            .column("bounces")
            .from("en")
            .order_by("entries", Order::Desc)
            .order_by("path", Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes(Self::page_ctes(scope)));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("entry pages for {}", scope.site_id))
    }

    /// 11.3：真人访问按出口页，带这页的真人浏览量（出口率的分母）。
    pub async fn exit_pages(&self, scope: &ReportScope) -> anyhow::Result<Vec<ExitPageRow>> {
        let query = Query::select()
            .expr_as(Expr::col(("ex", "path")), "path")
            .expr_as(Expr::col(("ex", "exits")), "exits")
            .expr_as(SqlQuery::zero_if_null(("pv", "pageviews")), "pageviews")
            .from("ex")
            .join(JoinType::LeftJoin, "pv", Expr::col(("pv", "path")).equals(("ex", "path")))
            .order_by(("ex", "exits"), Order::Desc)
            .order_by(("ex", "path"), Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes(Self::page_ctes(scope)));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("exit pages for {}", scope.site_id))
    }

    /// 11.4：真人点的外链（`outbound_click` 的 `props.url`），带点得最多的那一页。
    pub async fn outbound_links(&self, scope: &ReportScope) -> anyhow::Result<Vec<OutboundRow>> {
        let url = || Expr::col(Ev::Props).cast_json_field("url");
        let clicks = Query::select()
            .expr_as(url(), "url")
            .columns([Ev::Path, Ev::VisitorId])
            .from(Events)
            .cond_where(scope.event_window().events())
            .and_where(Expr::col(Ev::Event).eq(Self::OUTBOUND_CLICK))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .and_where(url().is_not_null())
            .to_owned();
        let by_path = Query::select()
            .columns(["url", "path"])
            .expr_as(SqlQuery::count_all(), "n")
            .from("clicks")
            .group_by_columns(["url", "path"])
            .to_owned();
        let ranked = Query::select()
            .columns(["url", "path"])
            .expr_window_as(
                Func::cust("row_number"),
                WindowStatement::partition_by("url")
                    .order_by("n", Order::Desc)
                    .order_by("path", Order::Asc)
                    .to_owned(),
                "rn",
            )
            .from("by_path")
            .to_owned();
        let totals = Query::select()
            .column("url")
            .expr_as(SqlQuery::count_all(), "clicks")
            .expr_as(Func::count_distinct(Expr::col("visitor_id")), "visitors")
            .from("clicks")
            .group_by_col("url")
            .to_owned();
        let query = Query::select()
            .expr_as(Expr::col(("totals", "url")), "url")
            .expr_as(Expr::col(("totals", "clicks")), "clicks")
            .expr_as(Expr::col(("totals", "visitors")), "visitors")
            .expr_as(Expr::col(("ranked", "path")), "top_path")
            .from("totals")
            .join(
                JoinType::LeftJoin,
                "ranked",
                Condition::all()
                    .add(Expr::col(("ranked", "url")).equals(("totals", "url")))
                    .add(Expr::col(("ranked", "rn")).eq(1)),
            )
            .order_by(("totals", "clicks"), Order::Desc)
            .order_by(("totals", "url"), Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes([
                ("clicks", clicks),
                ("by_path", by_path),
                ("ranked", ranked),
                ("totals", totals),
            ]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("outbound links for {}", scope.site_id))
    }

    /// 14.3：按访问的来源 / 国家，真人与非真人**浏览量**（与 14 其它区块同一单位）。按非真人降序：这张表是找「哪来的 bot」。
    pub async fn human_share_by(&self, scope: &ReportScope, dimension: FilterDimension) -> anyhow::Result<Vec<HumanShareRow>> {
        let Some(value) = dimension.expr() else {
            return Ok(Vec::new());
        };
        let visits = Query::select()
            .expr_as(value, "value")
            .columns([Vi::PageviewsClean, Vi::PageviewsExcluded])
            .from(Visits)
            .cond_where(scope.visits())
            .to_owned();
        let query = Query::select()
            .column("value")
            .expr_as(SqlQuery::sum_bigint("pageviews_clean"), "human")
            .expr_as(SqlQuery::sum_bigint("pageviews_excluded"), "not_human")
            .from("visits")
            .group_by_col("value")
            .and_having(
                Expr::from(Func::sum(Expr::col("pageviews_clean")))
                    .add(Func::sum(Expr::col("pageviews_excluded")))
                    .gt(0i64),
            )
            .order_by("not_human", Order::Desc)
            .order_by("human", Order::Desc)
            .order_by("value", Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes([("visits", visits)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("human share by {} for {}", dimension.key(), scope.site_id))
    }

    /// 14.3 Page：按页面的真人与非真人浏览量（页面是事件级的，读 `t_events`）。
    pub async fn human_share_by_page(&self, scope: &ReportScope) -> anyhow::Result<Vec<HumanShareRow>> {
        let clean = || Expr::col(Ev::Verdict).eq(Self::CLEAN);
        let query = Query::select()
            .expr_as(Expr::col(Ev::Path), "value")
            .expr_as(SqlQuery::count_all().filter(clean()), "human")
            .expr_as(SqlQuery::count_all().filter(clean().not()), "not_human")
            .from(Events)
            .cond_where(scope.event_window().events())
            .and_where(Expr::col(Ev::Event).eq(Self::PAGEVIEW))
            .group_by_col(Ev::Path)
            .order_by("not_human", Order::Desc)
            .order_by("human", Order::Desc)
            .order_by(Ev::Path, Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("human share by page for {}", scope.site_id))
    }

    /// W4：`since` 以来有真人浏览、有非真人浏览的去重访客。
    pub async fn live_counts(&self, site_id: &str, since: DateTime<Utc>) -> anyhow::Result<LiveCounts> {
        let clean = || Expr::col(Ev::Verdict).eq(Self::CLEAN);
        let query = Query::select()
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)).filter(clean()), "human_visitors")
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)).filter(clean().not()), "excluded_visitors")
            .from(Events)
            .cond_where(Self::live_pageviews(site_id, since))
            .to_owned();
        Ok(SqlQuery::fetch_all::<LiveCounts, _, _>(&self.db, &query)
            .await
            .with_context(|| format!("live counts for {site_id}"))?
            .into_iter()
            .next()
            .unwrap_or_default())
    }

    /// W4 的每分钟柱：只回有真人的分钟。
    pub async fn live_minutes(&self, site_id: &str, since: DateTime<Utc>) -> anyhow::Result<Vec<LiveMinute>> {
        let minutes = Query::select()
            .expr_as(Func::cust("date_trunc").args([Expr::val("minute"), Expr::col(Ev::Ts)]), "minute")
            .column(Ev::VisitorId)
            .from(Events)
            .cond_where(Self::live_pageviews(site_id, since))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .to_owned();
        let query = Query::select()
            .column("minute")
            .expr_as(Func::count_distinct(Expr::col("visitor_id")), "visitors")
            .from("minutes")
            .group_by_col("minute")
            .to_owned()
            .with(SqlQuery::ctes([("minutes", minutes)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("live minutes for {site_id}"))
    }

    /// W4 Reading now：每个真人访客最近一次浏览的页面，按人数 Top 4。
    pub async fn live_pages(&self, site_id: &str, since: DateTime<Utc>) -> anyhow::Result<Vec<LiveRow>> {
        let query = Query::select()
            .expr_as(Expr::col("path"), "value")
            .expr_as(SqlQuery::count_all(), "visitors")
            .from("latest")
            .group_by_col("path")
            .order_by("visitors", Order::Desc)
            .order_by("value", Order::Asc)
            .limit(Self::LIVE_PAGES)
            .to_owned()
            .with(SqlQuery::ctes([("latest", Self::live_latest(site_id, since))]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("live pages for {site_id}"))
    }

    /// W4 Came from：这些真人访客当前这次访问的渠道（⨝ `t_visits`）。
    pub async fn live_channels(&self, site_id: &str, since: DateTime<Utc>) -> anyhow::Result<Vec<LiveRow>> {
        let query = Query::select()
            .expr_as(Expr::col(("v", Vi::Channel)), "value")
            .expr_as(SqlQuery::count_all(), "visitors")
            .from("latest")
            .join_as(
                JoinType::InnerJoin,
                Visits,
                "v",
                Condition::all()
                    .add(Expr::col(("v", Vi::SessionId)).equals(("latest", "session_id")))
                    .add(Expr::col(("v", Vi::SiteId)).eq(site_id))
                    // 分区裁剪：访问不跨天，最近 30 分钟的访问只会在 since 那天或之后
                    .add(Expr::col(("v", Vi::Day)).gte(since.date_naive()))
                    .add(Expr::col(("v", Vi::DeletedAt)).eq(0i64)),
            )
            .group_by_col(("v", Vi::Channel))
            .order_by("visitors", Order::Desc)
            .order_by("value", Order::Asc)
            .to_owned()
            .with(SqlQuery::ctes([("latest", Self::live_latest(site_id, since))]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("live channels for {site_id}"))
    }

    /// 最近一次真人浏览的时刻（W4a「上次是 …」）。走 `(site_id, event, ts)` 索引倒着扫，碰到第一条 clean 就停。
    pub async fn last_seen(&self, site_id: &str) -> anyhow::Result<Option<DateTime<Utc>>> {
        let query = Query::select()
            .column(Ev::Ts)
            .from(Events)
            .and_where(Expr::col(Ev::SiteId).eq(site_id))
            .and_where(Expr::col(Ev::Event).eq(Self::PAGEVIEW))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .and_where(Events::alive())
            .order_by(Ev::Ts, Order::Desc)
            .limit(1)
            .to_owned();
        let rows: Vec<LastSeenRow> = SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("last seen for {site_id}"))?;
        Ok(rows.into_iter().next().map(|row| row.ts))
    }

    /// 11 的几层 CTE（各查询按需取用，PG 不会执行没被引用的 CTE）：
    /// `ev` 范围里的真人 pageview / page_leave · `pv` 按页聚合 · `vi` 范围里的真人访问 · `en` 按入口页 · `ex` 按出口页。
    fn page_ctes(scope: &ReportScope) -> [(&'static str, SelectStatement); 5] {
        let is_pageview = || Expr::col("event").eq(Self::PAGEVIEW);
        let events = Query::select()
            .columns([Ev::Path, Ev::VisitorId, Ev::Event, Ev::DurationMs])
            .from(Events)
            .cond_where(scope.event_window().events())
            .and_where(Expr::col(Ev::Event).is_in([Self::PAGEVIEW, Self::PAGE_LEAVE]))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .to_owned();
        let by_page = Query::select()
            .column("path")
            .expr_as(Func::count_distinct(Expr::col("visitor_id")).filter(is_pageview()), "visitors")
            .expr_as(SqlQuery::count_all().filter(is_pageview()), "pageviews")
            .expr_as(
                Expr::from(Func::avg(Expr::col("duration_ms")).filter(Expr::col("event").eq(Self::PAGE_LEAVE)))
                    .cast_as("bigint"),
                "avg_visible_ms",
            )
            .from("ev")
            .group_by_col("path")
            .to_owned();
        let visits = Query::select()
            .columns([Vi::EntryPath, Vi::ExitPath, Vi::PageviewsClean])
            .from(Visits)
            .cond_where(scope.visits())
            .and_where(Self::is_human_visit())
            .to_owned();
        let entries = Query::select()
            .expr_as(Expr::col("entry_path"), "path")
            .expr_as(SqlQuery::count_all(), "entries")
            .expr_as(SqlQuery::count_all().filter(Expr::col("pageviews_clean").eq(1i64)), "bounces")
            .from("vi")
            .group_by_col("entry_path")
            .to_owned();
        let exits = Query::select()
            .expr_as(Expr::col("exit_path"), "path")
            .expr_as(SqlQuery::count_all(), "exits")
            .from("vi")
            .group_by_col("exit_path")
            .to_owned();
        [("ev", events), ("pv", by_page), ("vi", visits), ("en", entries), ("ex", exits)]
    }

    async fn group_visits(
        &self,
        scope: &ReportScope,
        dimension: FilterDimension,
        known_only: bool,
    ) -> anyhow::Result<Vec<DimensionRow>> {
        let Some(value) = dimension.expr() else {
            return Ok(Vec::new());
        };
        let visits = Query::select()
            .expr_as(value, "value")
            .columns([Vi::VisitorId, Vi::PageviewsClean])
            .from(Visits)
            .cond_where(scope.visits())
            .to_owned();
        let mut query = Query::select()
            .column("value")
            .expr_as(Self::human_visitors(), "visitors")
            .expr_as(Func::count_distinct(Expr::col("visitor_id")), "all_visitors")
            .from("visits")
            .group_by_col("value")
            // Unknown（NULL）永远排最后（设计稿：灰色、最后一行）
            .order_by_expr(Expr::col("value").is_null(), Order::Asc)
            .order_by("visitors", Order::Desc)
            .order_by("all_visitors", Order::Desc)
            .order_by("value", Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned();
        if known_only {
            query.and_where(Expr::col("value").is_not_null());
        }
        let query = query.with(SqlQuery::ctes([("visits", visits)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("{} breakdown for {}", dimension.key(), scope.site_id))
    }

    /// `latest`：`since` 以来每个真人访客的最后一条 pageview（`DISTINCT ON (visitor_id) … ORDER BY visitor_id, ts DESC`）。
    fn live_latest(site_id: &str, since: DateTime<Utc>) -> SelectStatement {
        Query::select()
            .distinct_on([Ev::VisitorId])
            .columns([Ev::VisitorId, Ev::SessionId, Ev::Path])
            .from(Events)
            .cond_where(Self::live_pageviews(site_id, since))
            .and_where(Expr::col(Ev::Verdict).eq(Self::CLEAN))
            .order_by(Ev::VisitorId, Order::Asc)
            .order_by(Ev::Ts, Order::Desc)
            .to_owned()
    }

    /// W4 的范围：本站点 `since` 以来的 pageview。命中 `(site_id, event, ts)` 索引，只落在当月分区。
    fn live_pageviews(site_id: &str, since: DateTime<Utc>) -> Condition {
        Condition::all()
            .add(Expr::col(Ev::SiteId).eq(site_id))
            .add(Expr::col(Ev::Event).eq(Self::PAGEVIEW))
            .add(Expr::col(Ev::Ts).gte(since))
            .add(Events::alive())
    }

    /// `COUNT(DISTINCT visitor_id) FILTER (WHERE pageviews_clean > 0)`：真人访客。
    fn human_visitors() -> Expr {
        Func::count_distinct(Expr::col("visitor_id"))
            .filter(Self::is_human_visit())
            .into()
    }

    /// 「算真人」的访问（系统设计 §3.2）。列名不带表名，在只 FROM `t_visits` 的查询里用；目标报表（`GoalReportRepository`）也用这一份。
    pub fn is_human_visit() -> Expr {
        Expr::col("pageviews_clean").gt(0i64)
    }
}
