use anyhow::Context;
use chrono::{DateTime, Utc};
use sea_orm::sea_query::extension::postgres::PgExpr;
use sea_orm::sea_query::{
    Condition, Expr, ExprTrait, Func, IntoIden, JoinType, Order, Query, SelectStatement, TableRef,
};
use sea_orm::{DatabaseConnection, FromQueryResult};
use uvmeter_core::score::outcome::Verdict;
use uvmeter_core::wire::ingest_event::IngestEvent;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::entity::t_visitor_firsts::{Column as Vf, Entity as VisitorFirsts};
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::infra::sql::SqlQuery;
use crate::modules::goal::domain::{
    Goal, GoalBreakdownRow, GoalBy, GoalCountRow, GoalCredit, GoalDayRow, GoalNetworkRow, GoalSignalRow, SeenEvent, SeenPage,
};
use crate::modules::goal::rule::GoalRule;
use crate::modules::report::domain::Compared;
use crate::modules::report::filter::ReportScope;
use crate::modules::report::report_repository::ReportRepository;
use crate::modules::stats::domain::EventWindow;

/// 仓储层的原始行：一条事件的时刻。
#[derive(Debug, FromQueryResult)]
struct TsRow {
    ts: DateTime<Utc>,
}

/// 15 Goals 的查询（系统设计 §6.3）。转化不落库，每次按规则（[`GoalRule::condition`]）从 `t_events` 现算：
/// 转化 = 命中规则的 clean 事件，15.4 = 命中规则的 bot / suspect 事件。筛选经 [`ReportScope`]（与 11–14 同一份）。
///
/// 多个目标的同类计数用 `UNION ALL` 拼成一条查询（每个目标一段、各带 `goal_id`），一个来回取齐，不按目标数发 N 条。
/// 与 `StatsRepository` 同一条规矩：只用 sea-query 构造器，GROUP BY 不重复写带参数的表达式（见它的类型注释）。
#[derive(Debug, Clone)]
pub struct GoalReportRepository {
    db: DatabaseConnection,
}

impl GoalReportRepository {
    /// 15.3 的行数（与 11–14 的表一样 Top 20）。
    const TOP_LIMIT: u64 = 20;
    /// 15a / 15c / M4 列几个站点发过的事件。
    const SEEN_EVENTS_LIMIT: u64 = 20;
    /// M4a 列几个匹配的页面（设计稿 5 行）。
    const SEEN_PAGES_LIMIT: u64 = 5;
    /// 15b 列几个开头一样的页面。
    const SIMILAR_PAGES_LIMIT: u64 = 3;
    /// 15b 在多少天里找开头一样的页面：比默认周期长，刚改过路径的站点也能找到旧的。
    const SIMILAR_PAGES_DAYS: u32 = 30;

    const PAGEVIEW: &'static str = IngestEvent::PAGEVIEW;
    const CLEAN: &'static str = Verdict::Clean.as_str();
    const BOT: &'static str = Verdict::Bot.as_str();
    const SUSPECT: &'static str = Verdict::Suspect.as_str();

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    /// 15.1 / 15.4 的计数：每个目标本周期与上一周期的转化、转化访客、收入，本周期被排除的与全部事件。
    /// 两期在同一次扫描里按 `ts` 分开（[`ReportScope::with_previous`]）。
    pub async fn counts(&self, scope: &ReportScope, goals: &[Goal]) -> anyhow::Result<Vec<GoalCountRow>> {
        let both = scope.with_previous().event_window();
        let current_start = scope.event_window().start();
        let branches = goals.iter().map(|goal| {
            let current = || Expr::col(Ev::Ts).gte(current_start);
            let previous = || Expr::col(Ev::Ts).lt(current_start);
            let clean_in = |period: Expr| Condition::all().add(Self::is_clean()).add(period);
            Query::select()
                .expr_as(Expr::val(goal.goal_id.as_str()), "goal_id")
                .expr_as(SqlQuery::count_all().filter(clean_in(current())), "conversions")
                .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)).filter(clean_in(current())), "converters")
                .expr_as(SqlQuery::count_all().filter(clean_in(previous())), "previous_conversions")
                .expr_as(Self::revenue_sum(goal, clean_in(current())), "revenue")
                .expr_as(Self::revenue_sum(goal, clean_in(previous())), "previous_revenue")
                .expr_as(
                    SqlQuery::count_all().filter(Condition::all().add(Self::is_bot_or_suspect()).add(current())),
                    "not_counted",
                )
                .expr_as(SqlQuery::count_all().filter(current()), "all_events")
                .from(Events)
                .cond_where(Self::matching(&both, &goal.rule()))
                .to_owned()
        });
        let Some(query) = SqlQuery::union_all(branches) else {
            return Ok(Vec::new());
        };
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("goal counts for {}", scope.site_id))
    }

    /// 04 的转化磁贴（2026-12-08）：本周期与上一周期至少完成一个目标的去重访客（一人完成几个目标都只算一次，
    /// 所以不能把 [`Self::counts`] 的各目标 `converters` 相加）。各目标的命中事件 `UNION ALL` 成一张，外层按 `ts` 分两期去重计数。
    pub async fn converters(&self, scope: &ReportScope, goals: &[Goal]) -> anyhow::Result<Compared> {
        let both = scope.with_previous().event_window();
        let current_start = scope.event_window().start();
        let branches = goals.iter().map(|goal| {
            Query::select()
                .columns([Ev::VisitorId, Ev::Ts])
                .from(Events)
                .cond_where(Self::conversions(&both, &goal.rule()))
                .to_owned()
        });
        let Some(matched) = SqlQuery::union_all(branches) else {
            return Ok(Compared::default());
        };
        let query = Query::select()
            .expr_as(
                Func::count_distinct(Expr::col("visitor_id")).filter(Expr::col("ts").gte(current_start)),
                "current",
            )
            .expr_as(
                Func::count_distinct(Expr::col("visitor_id")).filter(Expr::col("ts").lt(current_start)),
                "previous",
            )
            .from("cv")
            .to_owned()
            .with(SqlQuery::ctes([("cv", matched)]));
        // 不带 GROUP BY 的聚合恒有一行
        Ok(SqlQuery::fetch_all::<Compared, _, _>(&self.db, &query)
            .await
            .with_context(|| format!("goal converters for {}", scope.site_id))?
            .into_iter()
            .next()
            .unwrap_or_default())
    }

    /// 15.2：选中目标在「上一周期 + 本周期」每天的转化、转化访客与当天真人访客，没有数据的天补 0，按日期升序（服务层切两半）。
    pub async fn daily(&self, scope: &ReportScope, goal: &Goal) -> anyhow::Result<Vec<GoalDayRow>> {
        let both = scope.with_previous();
        let window = both.event_window();
        let conversions = Query::select()
            .expr_as(SqlQuery::utc_date(Ev::Ts), "date")
            .expr_as(SqlQuery::count_all(), "conversions")
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)), "converters")
            .from(Events)
            .cond_where(Self::conversions(&window, &goal.rule()))
            // 按输出别名分组（`t_events` 没有叫 date 的列），见类型注释
            .add_group_by([Expr::col("date")])
            .to_owned();
        let visitors = Query::select()
            .expr_as(Expr::col(Vi::Day), "date")
            .expr_as(Func::count_distinct(Expr::col(Vi::VisitorId)).filter(ReportRepository::is_human_visit()), "visitors")
            .from(Visits)
            .cond_where(both.visits())
            .group_by_col(Vi::Day)
            .to_owned();
        let query = Query::select()
            .expr_as(Expr::col(("days", "date")), "date")
            .expr_as(SqlQuery::zero_if_null(("cv", "conversions")), "conversions")
            .expr_as(SqlQuery::zero_if_null(("cv", "converters")), "converters")
            .expr_as(SqlQuery::zero_if_null(("hv", "visitors")), "visitors")
            .from("days")
            .left_join("cv", Expr::col(("days", "date")).equals(("cv", "date")))
            .left_join("hv", Expr::col(("days", "date")).equals(("hv", "date")))
            .order_by(("days", "date"), Order::Asc)
            .to_owned()
            .with(SqlQuery::ctes([
                ("days", SqlQuery::date_series(window.from, window.to)),
                ("cv", conversions),
                ("hv", visitors),
            ]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("goal daily for {}", scope.site_id))
    }

    /// 15.3：按维度给真人访客、转化、转化访客、收入。
    ///
    /// - Converting visit：转化事件按 `session_id` 落到它所在的访问，取访问上的值（与筛选同一个表达式，点行筛得回来）；
    ///   底表是范围里的全部访问（真人访客用 `FILTER` 数），这样只有自定义事件、没有真人浏览的访问里的转化也不丢。
    /// - First visit：按访客落到 `t_visitor_firsts` 里他第一次真人访问的来源；底表是范围里的真人访客。
    ///   没有真人访问的访客（只发过事件）在这里不算，与转化率的分母一致。
    pub async fn breakdown(
        &self,
        scope: &ReportScope,
        goal: &Goal,
        by: GoalBy,
        credit: GoalCredit,
    ) -> anyhow::Result<Vec<GoalBreakdownRow>> {
        let Some(value) = by.dimension().expr() else {
            return Ok(Vec::new());
        };
        let (base, key) = match credit {
            GoalCredit::Visit => (
                Query::select()
                    .columns([Vi::SessionId, Vi::VisitorId])
                    .expr_as(value, "value")
                    .expr_as(ReportRepository::is_human_visit(), "human")
                    .from(Visits)
                    .cond_where(scope.visits())
                    .to_owned(),
                "session_id",
            ),
            GoalCredit::First => (Self::first_visit_base(scope, by), "visitor_id"),
        };
        let converted = Query::select()
            .columns([Ev::SessionId, Ev::VisitorId])
            .expr_as(Self::revenue_amount(goal), "amount")
            .from(Events)
            .cond_where(Self::conversions(&scope.event_window(), &goal.rule()))
            .to_owned();
        let visitors = || Func::count_distinct(Expr::col(("base", "visitor_id"))).filter(Expr::col(("base", "human")));
        let conversions = || Func::count(Expr::col(("cv", "visitor_id")));
        let query = Query::select()
            .expr_as(Expr::col(("base", "value")), "value")
            .expr_as(visitors(), "visitors")
            .expr_as(conversions(), "conversions")
            .expr_as(Func::count_distinct(Expr::col(("cv", "visitor_id"))), "converters")
            .expr_as(Expr::from(Func::sum(Expr::col(("cv", "amount")))).cast_as("double precision"), "revenue")
            .from("base")
            .join(JoinType::LeftJoin, "cv", Expr::col(("cv", key)).equals(("base", key)))
            .group_by_col(("base", "value"))
            .and_having(Expr::from(visitors()).gt(0i64).or(Expr::from(conversions()).gt(0i64)))
            .order_by("conversions", Order::Desc)
            .order_by("visitors", Order::Desc)
            .order_by("value", Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes([("base", base), ("cv", converted)]));
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("goal breakdown for {}", scope.site_id))
    }

    /// 15.4 的「TOP REASON」：每个目标被排除的事件按信号位计数（`bits` 由服务层从 `BotFlags` 取）。
    pub async fn signals(&self, scope: &ReportScope, goals: &[&Goal], bits: &[i64]) -> anyhow::Result<Vec<GoalSignalRow>> {
        let window = scope.event_window();
        // CROSS JOIN unnest(bits) AS "bit"：返回标量的表函数，唯一的列与表别名同名，即 "bit"."bit"（同 `StatsRepository::signal_counts`）
        let bit = || Expr::col(("bit", "bit"));
        let branches = goals.iter().map(|goal| {
            let unnest = Func::cust("unnest").arg(Expr::val(bits.to_vec()).cast_as("int8[]"));
            Query::select()
                .expr_as(Expr::val(goal.goal_id.as_str()), "goal_id")
                .expr_as(bit(), "bit")
                .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::BOT)), "bot_events")
                .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::SUSPECT)), "suspect_events")
                .from(Events)
                .cross_join(TableRef::FunctionCall(unnest, "bit".into_iden()))
                .cond_where(Self::excluded(&window, &goal.rule()))
                .and_where(Expr::col(Ev::BotFlags).bit_and(bit()).ne(0i64))
                .group_by_col(("bit", "bit"))
                .to_owned()
        });
        let Some(query) = SqlQuery::union_all(branches) else {
            return Ok(Vec::new());
        };
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("goal signals for {}", scope.site_id))
    }

    /// 15.4 的「TOP NETWORK」：每个目标被排除的事件按 ASN 计数（服务层取最多的一个）。
    pub async fn networks(&self, scope: &ReportScope, goals: &[&Goal]) -> anyhow::Result<Vec<GoalNetworkRow>> {
        let window = scope.event_window();
        let branches = goals.iter().map(|goal| {
            Query::select()
                .expr_as(Expr::val(goal.goal_id.as_str()), "goal_id")
                .column(Ev::Asn)
                .expr_as(Func::max(Expr::col(Ev::AsOrganization)), "as_organization")
                .expr_as(SqlQuery::count_all(), "events")
                .from(Events)
                .cond_where(Self::excluded(&window, &goal.rule()))
                .group_by_col(Ev::Asn)
                .to_owned()
        });
        let Some(query) = SqlQuery::union_all(branches) else {
            return Ok(Vec::new());
        };
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("goal networks for {}", scope.site_id))
    }

    /// 15b：历史上最近一次转化（不限周期）。只在本周期一次都没有时问：事件目标走 `(site_id, event, ts)` 索引倒着扫，
    /// 碰到第一条就停；页面目标要逐条比路径，从来没命中过时会扫完这个站点的全部 pageview —— 保留期 24 个月封顶，且只对选中的那一个目标。
    pub async fn last_conversion(&self, site_id: &str, rule: &GoalRule) -> anyhow::Result<Option<DateTime<Utc>>> {
        let query = Query::select()
            .column(Ev::Ts)
            .from(Events)
            .cond_where(
                Condition::all()
                    .add(Expr::col(Ev::SiteId).eq(site_id))
                    .add(Events::alive())
                    .add(Self::is_clean())
                    .add(rule.condition()),
            )
            .order_by(Ev::Ts, Order::Desc)
            .limit(1)
            .to_owned();
        let rows: Vec<TsRow> = SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("last conversion for {site_id}"))?;
        Ok(rows.into_iter().next().map(|row| row.ts))
    }

    /// 15b：近 30 天真人浏览过的、以 `prefix` 开头但不命中规则的页面，按浏览量。
    pub async fn similar_pages(&self, site_id: &str, rule: &GoalRule, prefix: &str) -> anyhow::Result<Vec<SeenPage>> {
        let window = EventWindow::last_days(site_id, Self::SIMILAR_PAGES_DAYS);
        let query = Query::select()
            .column(Ev::Path)
            .expr_as(SqlQuery::count_all(), "count")
            .from(Events)
            .cond_where(
                Condition::all()
                    .add(window.events())
                    .add(Expr::col(Ev::Event).eq(Self::PAGEVIEW))
                    .add(Self::is_clean())
                    .add(GoalRule::starts_with(prefix))
                    .add(rule.condition().not()),
            )
            .group_by_col(Ev::Path)
            .order_by("count", Order::Desc)
            .order_by(Ev::Path, Order::Asc)
            .limit(Self::SIMILAR_PAGES_LIMIT)
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("similar pages for {site_id}"))
    }

    /// 站点在时间窗里发过的自定义事件与条数（只算 clean，同其它数字）。自动事件（pageview、page_leave、outbound_click）不列：
    /// 它们不是「你的站点发的」，也不该被做成目标（设计稿 15c 的注释）。
    pub async fn seen_events(&self, window: &EventWindow) -> anyhow::Result<Vec<SeenEvent>> {
        let query = Query::select()
            .expr_as(Expr::col(Ev::Event), "name")
            .expr_as(SqlQuery::count_all(), "count")
            .from(Events)
            .cond_where(window.events())
            .and_where(Expr::col(Ev::Event).is_not_in([
                IngestEvent::PAGEVIEW,
                IngestEvent::PAGE_LEAVE,
                IngestEvent::OUTBOUND_CLICK,
            ]))
            .and_where(Self::is_clean())
            .group_by_col(Ev::Event)
            .order_by("count", Order::Desc)
            .order_by(Ev::Event, Order::Asc)
            .limit(Self::SEEN_EVENTS_LIMIT)
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("seen events for {}", window.site_id))
    }

    /// M4a：时间窗里真人浏览过、命中页面规则的路径，按浏览量 Top 5。
    pub async fn seen_pages(&self, window: &EventWindow, rule: &GoalRule) -> anyhow::Result<Vec<SeenPage>> {
        let query = Query::select()
            .column(Ev::Path)
            .expr_as(SqlQuery::count_all(), "count")
            .from(Events)
            .cond_where(Self::conversions(window, rule))
            .group_by_col(Ev::Path)
            .order_by("count", Order::Desc)
            .order_by(Ev::Path, Order::Asc)
            .limit(Self::SEEN_PAGES_LIMIT)
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("seen pages for {}", window.site_id))
    }

    /// First visit 的底表：范围里的真人访客 × 他第一次真人访问的来源（`t_visitor_firsts`；按 `GoalBy` 取对应的首访列）。
    /// 先在 `hv` 里取去重的访客，再连首访表：`ReportScope::visits` 的列不带表名，直接和首访表 JOIN 会撞名（两边都有 `site_id`）。
    fn first_visit_base(scope: &ReportScope, by: GoalBy) -> SelectStatement {
        let first_column = match by {
            GoalBy::Channel => Vf::FirstChannel,
            GoalBy::Source => Vf::FirstReferrerHost,
            GoalBy::Campaign => Vf::FirstUtmCampaign,
            GoalBy::LandingPage => Vf::FirstEntryPath,
        };
        let human_visitors = Query::select()
            .distinct()
            .column(Vi::VisitorId)
            .from(Visits)
            .cond_where(scope.visits())
            .and_where(ReportRepository::is_human_visit())
            .to_owned();
        Query::select()
            .expr_as(Expr::col(("hv", "visitor_id")), "visitor_id")
            .expr_as(Expr::col(("f", first_column)), "value")
            .expr_as(Expr::val(true), "human")
            .from_subquery(human_visitors, "hv")
            .join_as(
                JoinType::LeftJoin,
                VisitorFirsts,
                "f",
                Condition::all()
                    .add(Expr::col(("f", Vf::SiteId)).eq(scope.site_id.as_str()))
                    .add(Expr::col(("f", Vf::VisitorId)).equals(("hv", "visitor_id")))
                    .add(Expr::col(("f", Vf::DeletedAt)).eq(0i64)),
            )
            .to_owned()
    }

    /// 转化：时间窗里命中规则的 clean 事件。
    fn conversions(window: &EventWindow, rule: &GoalRule) -> Condition {
        Self::matching(window, rule).add(Self::is_clean())
    }

    /// 15.4：时间窗里命中规则的 bot / suspect 事件（爬虫不算：它们不会填表，算进来只会稀释真正的假注册）。
    fn excluded(window: &EventWindow, rule: &GoalRule) -> Condition {
        Self::matching(window, rule).add(Self::is_bot_or_suspect())
    }

    /// 时间窗里命中规则、且不是同键重复的事件。目标的每条查询都从这里出发，去重只写这一次。
    fn matching(window: &EventWindow, rule: &GoalRule) -> Condition {
        Condition::all().add(window.events()).add(rule.condition()).add(Self::first_of_key())
    }

    /// 去重（2026-12-07，`IngestEvent::key`）：没带键的事件每条都算；带键的，只有「同站点、同事件名、同键里最早落库的那条」算
    /// （`id` 是落库时发的雪花 id，先到先得）。
    ///
    /// - 不限时间窗、不看判定：上一周期已经记过的订单，这一周期再来一次也不算；最早那条被判成 bot 的，后来的 clean 重复也不顶上来
    ///   —— 同一个键就是同一件事，只记一次，记在第一次的判定下。
    /// - 外层是不带别名的 `t_events`（这个仓储的查询都 `.from(Events)`），子查询用别名 `dup`，靠部分索引
    ///   `t_events_site_event_dedupe_key_idx` 找；`IS NULL` 在前，绝大多数没带键的事件不进子查询。
    fn first_of_key() -> Condition {
        let earlier = Query::select()
            .expr(Expr::val(1))
            .from_as(Events, "dup")
            .and_where(Expr::col(("dup", Ev::SiteId)).equals((Events, Ev::SiteId)))
            .and_where(Expr::col(("dup", Ev::Event)).equals((Events, Ev::Event)))
            .and_where(Expr::col(("dup", Ev::DedupeKey)).equals((Events, Ev::DedupeKey)))
            .and_where(Expr::col(("dup", Ev::Id)).lt(Expr::col((Events, Ev::Id))))
            .and_where(Expr::col(("dup", Ev::DeletedAt)).eq(0i64))
            .to_owned();
        Condition::any().add(Expr::col(Ev::DedupeKey).is_null()).add(Expr::exists(earlier).not())
    }

    /// 一条事件可计入的收入金额（系统设计 §6.3）：`props.revenue` 是 JSON 数字、且 `props.currency` 等于目标的币种时
    /// 取 `(props->>'revenue')::numeric`，否则 NULL（不计）。不带收入的目标恒为 NULL。
    /// 先判 `jsonb_typeof`：字符串 `"29"`、`"abc"` 之类不转，转换失败会让整条查询报错。
    fn revenue_amount(goal: &Goal) -> Expr {
        let Some(currency) = goal.currency.as_deref().filter(|_| goal.revenue) else {
            return Expr::val(Option::<f64>::None).cast_as("numeric");
        };
        let props = || Expr::col(Ev::Props);
        Expr::case(
            Condition::all()
                .add(Expr::from(Func::cust("jsonb_typeof").arg(props().get_json_field("revenue"))).eq("number"))
                .add(props().cast_json_field("currency").eq(currency)),
            props().cast_json_field("revenue").cast_as("numeric"),
        )
        .into()
    }

    /// `SUM(金额) FILTER (WHERE …)`，转成 double precision（numeric 映射不到 f64）。一笔可用金额都没有时为 NULL。
    fn revenue_sum(goal: &Goal, filter: Condition) -> Expr {
        Expr::from(Func::sum(Self::revenue_amount(goal)).filter(filter)).cast_as("double precision")
    }

    /// 算数的事件：clean。列名不带表名；漏斗（`FunnelReportRepository`）也用这一份。
    pub fn is_clean() -> Expr {
        Expr::col(Ev::Verdict).eq(Self::CLEAN)
    }

    /// 「被排除、但像在转化」的事件：bot / suspect（爬虫不算，见 [`Self::excluded`]）。漏斗被排除的那一行也用这一份。
    pub fn is_bot_or_suspect() -> Expr {
        Expr::col(Ev::Verdict).is_in([Self::BOT, Self::SUSPECT])
    }
}
