use anyhow::Context;
use chrono::{DateTime, Utc};
use sea_orm::sea_query::{
    Condition, Expr, ExprTrait, Func, IntoIden, Order, Query, SelectStatement, TableRef, WindowStatement, WithQuery,
};
use sea_orm::{DatabaseConnection, DbErr, FromQueryResult, StatementBuilder};
use uvmeter_core::score::outcome::Verdict;
use uvmeter_core::wire::ingest_event::IngestEvent;

use crate::entity::audit::AuditedEntity;
use crate::infra::sql::SqlQuery;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::modules::stats::domain::{
    BotPageCountRow, CrawlerPageUaRow, CrawlerUaRow, DailyPoint, EventWindow, MonthlySitePageviews, NetworkCountRow, Overview,
    PageRow, QualityRow, SignalCountRow, SourceRow,
};

/// 看板查询。目前直接扫 `t_events`（按 site_id + event + ts 索引，月分区裁剪）；量上来后改读预聚合表，接口不变。
///
/// 口径：浏览量、访客、会话都只算 `verdict = 'clean'` 的 pageview；被排除的单独计数，供流量质量展示。
/// 与其他表同一规则，只读未软删除的行（`deleted_at = 0`）。
///
/// 全部用 sea-query 构造器（2026-12-03 用户定：统计查询也不写 SQL 字符串）。构造器里的字面量都会变成绑定参数，
/// 由此有一条坑：**GROUP BY 不能重复写含参数的表达式**（SELECT 与 GROUP BY 里会是两个不同的 `$n`，PG 认不出是同一个表达式），
/// 输出别名若与输入列同名，GROUP BY 又会解析成输入列。所以凡是要按「算出来的值」分组的，都先在一层 CTE 里算成普通列，
/// 外层再按列名分组（见 `daily` 的 `date`、`top_sources` 的 `source`、爬虫与网络的 `bucketed`）。
#[derive(Debug, Clone)]
pub struct StatsRepository {
    db: DatabaseConnection,
}

impl StatsRepository {
    /// Top 列表的条数。
    const TOP_LIMIT: u64 = 20;
    /// 爬虫按 UA 分组时单列的 UA 数：够覆盖常见爬虫的各种变体，又不让一次查询拉回成千上万行。
    const CRAWLER_UA_LIMIT: i64 = 500;
    /// 「Networks」栏单列的网络数（与设计稿一致：5 个 + 其他）。
    const NETWORK_TOP: i64 = 5;
    /// 14.4 Pages 单列的页数：与同一张卡的 Crawlers / Networks 同一条规则（5 个 + 其他；2026-12-08 设计稿 OPEN 20 按建议）。
    const BOT_PAGE_TOP: i64 = 5;
    /// 从来源 URL 里取主机名（第 1 个捕获组）。PG 的 `substring(text, pattern)` 是正则版。
    const REFERRER_HOST_PATTERN: &'static str = "^[a-zA-Z][a-zA-Z0-9+.-]*://([^/:?#]+)";

    const PAGEVIEW: &'static str = IngestEvent::PAGEVIEW;
    const PAGE_LEAVE: &'static str = IngestEvent::PAGE_LEAVE;
    const CLEAN: &'static str = Verdict::Clean.as_str();
    const BOT: &'static str = Verdict::Bot.as_str();
    const SUSPECT: &'static str = Verdict::Suspect.as_str();
    const CRAWLER: &'static str = Verdict::Crawler.as_str();

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn overview(&self, window: &EventWindow) -> anyhow::Result<Overview> {
        let clean_pageview = || Condition::all().add(Self::is_pageview()).add(Self::is_clean());
        let query = Query::select()
            .expr_as(SqlQuery::count_all().filter(clean_pageview()), "pageviews")
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)).filter(clean_pageview()), "visitors")
            .expr_as(Func::count_distinct(Expr::col(Ev::SessionId)).filter(clean_pageview()), "sessions")
            .expr_as(
                Expr::from(
                    Func::avg(Expr::col(Ev::DurationMs)).filter(
                        Condition::all()
                            .add(Expr::col(Ev::Event).eq(Self::PAGE_LEAVE))
                            .add(Self::is_clean()),
                    ),
                )
                .cast_as("bigint"),
                "avg_duration_ms",
            )
            .expr_as(SqlQuery::count_all().filter(Self::excluded_pageview()), "excluded_pageviews")
            .from(Events)
            .cond_where(window.events())
            .and_where(Expr::col(Ev::Event).is_in([Self::PAGEVIEW, Self::PAGE_LEAVE]))
            .to_owned();
        // 不带 GROUP BY 的聚合恒有一行
        self.fetch_all::<Overview, _>(&query)
            .await
            .with_context(|| format!("overview for {}", window.site_id))?
            .into_iter()
            .next()
            .context("overview returned no row")
    }

    /// 按 UTC 天聚合，没有数据的天补 0（前端画折线不用自己补洞）。
    pub async fn daily(&self, window: &EventWindow) -> anyhow::Result<Vec<DailyPoint>> {
        let days = SqlQuery::date_series(window.from, window.to);
        let agg = Query::select()
            .expr_as(SqlQuery::utc_date(Ev::Ts), "date")
            .expr_as(SqlQuery::count_all().filter(Self::is_clean()), "pageviews")
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)).filter(Self::is_clean()), "visitors")
            .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).ne(Self::CLEAN)), "excluded_pageviews")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            // 按输出别名分组（`t_events` 没有叫 date 的列，PG 才会认成别名），见类型注释
            .add_group_by([Expr::col("date")])
            .to_owned();

        let query = Query::select()
            .expr_as(Expr::col(("days", "date")), "date")
            .expr_as(SqlQuery::zero_if_null(("agg", "pageviews")), "pageviews")
            .expr_as(SqlQuery::zero_if_null(("agg", "visitors")), "visitors")
            .expr_as(SqlQuery::zero_if_null(("agg", "excluded_pageviews")), "excluded_pageviews")
            .from("days")
            .left_join("agg", Expr::col(("days", "date")).equals(("agg", "date")))
            .order_by(("days", "date"), Order::Asc)
            .to_owned()
            .with(SqlQuery::ctes([("days", days), ("agg", agg)]));
        self.fetch_all(&query)
            .await
            .with_context(|| format!("daily series for {}", window.site_id))
    }

    pub async fn top_pages(&self, window: &EventWindow) -> anyhow::Result<Vec<PageRow>> {
        let query = Query::select()
            .columns([Ev::Hostname, Ev::Path])
            .expr_as(SqlQuery::count_all(), "pageviews")
            .expr_as(Func::count_distinct(Expr::col(Ev::VisitorId)), "visitors")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(Self::is_clean())
            .group_by_columns([Ev::Hostname, Ev::Path])
            .order_by("pageviews", Order::Desc)
            .order_by(Ev::Path, Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned();
        self.fetch_all(&query)
            .await
            .with_context(|| format!("top pages for {}", window.site_id))
    }

    /// 来源归类：utm_source 优先；否则取来源 URL 的主机（去掉 www.）；来源是本页主机（站内跳转）或缺失记为 `(direct)`。
    pub async fn top_sources(&self, window: &EventWindow) -> anyhow::Result<Vec<SourceRow>> {
        let ref_host = Func::lower(
            Func::cust("substring").args([Expr::col(Ev::Referrer), Expr::val(Self::REFERRER_HOST_PATTERN)]),
        );
        let src = Query::select()
            .columns([Ev::VisitorId, Ev::Hostname, Ev::UtmSource])
            .expr_as(ref_host, "ref_host")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(Self::is_clean())
            .to_owned();

        let source = Expr::case(Expr::col("utm_source").is_not_null(), Expr::col("utm_source"))
            .case(
                Expr::col("ref_host").is_null().or(Expr::col("ref_host").equals("hostname")),
                Expr::val("(direct)"),
            )
            .finally(Func::cust("regexp_replace").args([Expr::col("ref_host"), Expr::val("^www\\."), Expr::val("")]));
        let query = Query::select()
            .expr_as(source, "source")
            .expr_as(SqlQuery::count_all(), "pageviews")
            .expr_as(Func::count_distinct(Expr::col("visitor_id")), "visitors")
            .from("src")
            // `src` 里没有叫 source 的列，按输出别名分组
            .add_group_by([Expr::col("source")])
            .order_by("pageviews", Order::Desc)
            .order_by("source", Order::Asc)
            .limit(Self::TOP_LIMIT)
            .to_owned()
            .with(SqlQuery::ctes([("src", src)]));
        self.fetch_all(&query)
            .await
            .with_context(|| format!("top sources for {}", window.site_id))
    }

    /// 爬虫浏览量按 User-Agent 归并。名字在服务层用 `CrawlerCatalog` 认（名录是 Rust 代码，SQL 里没法复用）。
    ///
    /// 同一个爬虫会有很多 UA 变体（版本号、移动版），所以按 UA 分组的行数可能不少：只取前
    /// [`Self::CRAWLER_UA_LIMIT`] 个 UA，其余并成 `user_agent = NULL` 的一行，总数不丢。
    pub async fn crawler_user_agents(&self, window: &EventWindow) -> anyhow::Result<Vec<CrawlerUaRow>> {
        self.fetch_all(&Self::crawler_ua_query(window, None))
            .await
            .with_context(|| format!("crawler user agents for {}", window.site_id))
    }

    /// 同 [`Self::crawler_user_agents`]，但只看给定的几页、再按页拆开（14.4 Pages 的 MOSTLY FROM：这一页主要是哪个爬虫）。
    /// UA 的条数上限是这几页合起来算的，归并出的 `user_agent = NULL` 在服务层记作名录外的爬虫。
    pub async fn crawler_page_user_agents(
        &self,
        window: &EventWindow,
        paths: &[String],
    ) -> anyhow::Result<Vec<CrawlerPageUaRow>> {
        self.fetch_all(&Self::crawler_ua_query(window, Some(paths)))
            .await
            .with_context(|| format!("crawler user agents by page for {}", window.site_id))
    }

    /// bot / crawler 浏览量按页面归并，前 [`Self::BOT_PAGE_TOP`] 页单列，其余并成 `is_other` 的一行（14.4 Pages）。
    /// suspect 不算（可能是真人，2026-12-08 用户定）。
    ///
    /// `crawler_uas` 给了就只算这些 UA 的 crawler 浏览（卡片内按爬虫筛选）：名字由服务层用 `CrawlerCatalog` 从
    /// [`Self::crawler_user_agents`] 的结果里认出来再传进来——名录的子串匹配只有 Rust 一份，不在 SQL 里再写一遍。
    pub async fn bot_page_counts(
        &self,
        window: &EventWindow,
        crawler_uas: Option<&[String]>,
    ) -> anyhow::Result<Vec<BotPageCountRow>> {
        let scope = match crawler_uas {
            None => Expr::col(Ev::Verdict).is_in([Self::BOT, Self::CRAWLER]),
            Some(uas) => Expr::col(Ev::Verdict)
                .eq(Self::CRAWLER)
                .and(Expr::col(Ev::UserAgent).is_in(uas.iter().map(String::as_str))),
        };
        let agg = Query::select()
            .column(Ev::Path)
            .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::BOT)), "bot_pageviews")
            .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::CRAWLER)), "crawler_pageviews")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(scope)
            .group_by_col(Ev::Path)
            .to_owned();
        let query = Self::top_with_other(agg, &["path"], &["bot_pageviews", "crawler_pageviews"], Self::BOT_PAGE_TOP);
        self.fetch_all(&query)
            .await
            .with_context(|| format!("bot page counts for {}", window.site_id))
    }

    /// 每个信号位在 bot / suspect 浏览量里的命中次数。`bits` 由服务层从 `BotFlags` 取，查询里不写死位值。
    /// 只返回至少命中一次的位。
    pub async fn signal_counts(
        &self,
        window: &EventWindow,
        bits: &[i64],
    ) -> anyhow::Result<Vec<SignalCountRow>> {
        // CROSS JOIN unnest(bits) AS "bit"：返回标量的表函数，唯一的列与表别名同名，即 "bit"."bit"
        let bit = || Expr::col(("bit", "bit"));
        let unnest = Func::cust("unnest").arg(Expr::val(bits.to_vec()).cast_as("int8[]"));
        let query = Query::select()
            .expr_as(bit(), "bit")
            .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::BOT)), "bot_pageviews")
            .expr_as(
                SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::SUSPECT)),
                "suspect_pageviews",
            )
            .from(Events)
            .cross_join(TableRef::FunctionCall(unnest, "bit".into_iden()))
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(Self::is_bot_or_suspect())
            .and_where(Expr::col(Ev::BotFlags).bit_and(bit()).ne(0i64))
            .group_by_col(("bit", "bit"))
            .to_owned();
        self.fetch_all(&query)
            .await
            .with_context(|| format!("signal counts for {}", window.site_id))
    }

    /// bot / suspect 浏览量按 ASN 归并，前 [`Self::NETWORK_TOP`] 个单列，其余并成 `is_other` 的一行。
    /// 爬虫不算在内：Googlebot 从 Google 的网络来是正常的，算进来只会把真正的 bot 挤下去。
    pub async fn network_counts(&self, window: &EventWindow) -> anyhow::Result<Vec<NetworkCountRow>> {
        let agg = Query::select()
            .column(Ev::Asn)
            .expr_as(Func::max(Expr::col(Ev::AsOrganization)), "as_organization")
            .expr_as(SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::BOT)), "bot_pageviews")
            .expr_as(
                SqlQuery::count_all().filter(Expr::col(Ev::Verdict).eq(Self::SUSPECT)),
                "suspect_pageviews",
            )
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(Self::is_bot_or_suspect())
            .group_by_col(Ev::Asn)
            .to_owned();
        let query = Self::top_with_other(
            agg,
            &["asn", "as_organization"],
            &["bot_pageviews", "suspect_pageviews"],
            Self::NETWORK_TOP,
        );
        self.fetch_all(&query)
            .await
            .with_context(|| format!("network counts for {}", window.site_id))
    }

    pub async fn quality(&self, window: &EventWindow) -> anyhow::Result<Vec<QualityRow>> {
        let query = Query::select()
            .column(Ev::Verdict)
            .expr_as(SqlQuery::count_all(), "pageviews")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .group_by_col(Ev::Verdict)
            .order_by("pageviews", Order::Desc)
            .to_owned();
        self.fetch_all(&query)
            .await
            .with_context(|| format!("quality for {}", window.site_id))
    }

    /// 计费用量：多个站点按 UTC 自然月分组的 pageview（clean 与被排除的分开）。`since` 应是某月 1 日零点（UTC）。
    ///
    /// 放在这里而不是计费域：它读的是 `t_events`，口径（clean、未软删除、只算 pageview）与看板必须同一份，
    /// 不在两处各写一遍判据。只回有数据的 (站点, 月)，补 0 由调用方做。
    pub async fn monthly_pageviews(
        &self,
        site_ids: &[String],
        since: DateTime<Utc>,
    ) -> anyhow::Result<Vec<MonthlySitePageviews>> {
        // `date_trunc('month', ts AT TIME ZONE 'UTC')::date`：该行所在月的 1 日（UTC）
        let month = Expr::from(Func::cust("date_trunc").args([
            Expr::val("month"),
            Func::cust("timezone").args([Expr::val("UTC"), Expr::col(Ev::Ts)]).into(),
        ]))
        .cast_as("date");
        let rows = Query::select()
            .columns([Ev::SiteId, Ev::Verdict])
            .expr_as(month, "month")
            .from(Events)
            .cond_where(
                Condition::all()
                    .add(Expr::col(Ev::SiteId).is_in(site_ids.iter().map(String::as_str)))
                    .add(Expr::col(Ev::Ts).gte(since))
                    .add(Events::alive()),
            )
            .and_where(Self::is_pageview())
            .to_owned();
        // 月份先在 CTE 里算成普通列，外层按列名分组（见类型注释里 GROUP BY 的坑）
        let query = Query::select()
            .columns(["site_id", "month"])
            .expr_as(SqlQuery::count_all().filter(Expr::col("verdict").eq(Self::CLEAN)), "pageviews")
            .expr_as(SqlQuery::count_all().filter(Expr::col("verdict").ne(Self::CLEAN)), "excluded_pageviews")
            .from("rows")
            .group_by_columns(["site_id", "month"])
            .to_owned()
            .with(SqlQuery::ctes([("rows", rows)]));
        self.fetch_all(&query)
            .await
            .with_context(|| format!("monthly pageviews for {} sites", site_ids.len()))
    }

    /// 爬虫浏览量按 UA（给了 `paths` 就按「页 × UA」）归并，只单列前 [`Self::CRAWLER_UA_LIMIT`] 个，其余的 UA 记成 NULL、总数不丢。
    /// 两处共用：14.4 Crawlers 认名字（整站），14.4 Pages 的 MOSTLY FROM（只看前几页）。
    fn crawler_ua_query(window: &EventWindow, paths: Option<&[String]>) -> WithQuery {
        let mut ua = Query::select();
        ua.column(Ev::UserAgent)
            .expr_as(SqlQuery::count_all(), "pageviews")
            .from(Events)
            .cond_where(window.events())
            .and_where(Self::is_pageview())
            .and_where(Expr::col(Ev::Verdict).eq(Self::CRAWLER))
            .group_by_col(Ev::UserAgent);
        let mut ranked = Query::select();
        ranked
            .columns(["user_agent", "pageviews"])
            .expr_window_as(
                Func::cust("row_number"),
                WindowStatement::new()
                    .order_by("pageviews", Order::Desc)
                    .order_by("user_agent", Order::Asc)
                    .to_owned(),
                "rn",
            )
            .from("ua");
        // 名次之外的 UA 记成 NULL（CASE 没有 ELSE）
        let mut bucketed = Query::select();
        bucketed
            .expr_as(
                Expr::case(Expr::col("rn").lte(Self::CRAWLER_UA_LIMIT), Expr::col("user_agent")),
                "bucket",
            )
            .column("pageviews")
            .from("ranked");
        let mut query = Query::select();
        query
            .expr_as(Expr::col("bucket"), "user_agent")
            .expr_as(SqlQuery::sum_bigint("pageviews"), "pageviews")
            .from("bucketed")
            .group_by_col("bucket");
        if let Some(paths) = paths {
            ua.column(Ev::Path)
                .and_where(Expr::col(Ev::Path).is_in(paths.iter().map(String::as_str)))
                .group_by_col(Ev::Path);
            ranked.column("path");
            bucketed.column("path");
            query.column("path").group_by_col("path");
        }
        query.with(SqlQuery::ctes([("ua", ua), ("ranked", ranked), ("bucketed", bucketed)]))
    }

    /// 「前 `top` 个单列，其余并成一行」（14.4 卡片的 Networks 与 Pages 同一条规则：5 个 + 其他）。
    ///
    /// `agg` 是已按 `keys` 分组、带 `measures` 计数列的查询；按 `measures` 之和降序（同票按 `keys` 升序）排名，名次之外的
    /// `keys` 记成 NULL、`is_other = true`，再按列名分组求和（按算出来的值分组要先落成 CTE 里的普通列，见类型注释）。
    /// 结果列：`is_other`、各 `keys`、各 `measures`；「其他」在最后。
    fn top_with_other(agg: SelectStatement, keys: &[&'static str], measures: &[&'static str], top: i64) -> WithQuery {
        let total = |column: fn(&'static str) -> Expr| {
            measures
                .iter()
                .map(|measure| column(measure))
                .reduce(|sum, next| sum.add(next))
                .unwrap_or_else(|| Expr::val(0))
        };
        let mut window = WindowStatement::new();
        window.order_by_expr(total(Expr::col), Order::Desc);
        for key in keys {
            window.order_by(*key, Order::Asc);
        }
        let ranked = Query::select()
            .columns(keys.iter().chain(measures).copied())
            .expr_window_as(Func::cust("row_number"), window, "rn")
            .from("agg")
            .to_owned();

        let mut bucketed = Query::select();
        bucketed.expr_as(Expr::col("rn").gt(top), "is_other");
        for key in keys {
            bucketed.expr_as(Expr::case(Expr::col("rn").lte(top), Expr::col(*key)), *key);
        }
        bucketed.columns(measures.iter().copied()).from("ranked");

        let mut query = Query::select();
        query.column("is_other").columns(keys.iter().copied());
        for measure in measures {
            query.expr_as(SqlQuery::sum_bigint(*measure), *measure);
        }
        query
            .from("bucketed")
            .group_by_columns(std::iter::once("is_other").chain(keys.iter().copied()))
            .order_by("is_other", Order::Asc)
            .order_by_expr(total(|measure| Func::sum(Expr::col(measure)).into()), Order::Desc);
        for key in keys {
            query.order_by(*key, Order::Asc);
        }
        query.with(SqlQuery::ctes([("agg", agg), ("ranked", ranked), ("bucketed", bucketed)]))
    }

    /// 执行构造好的查询，按列名映射成结果行。
    async fn fetch_all<T: FromQueryResult, S: StatementBuilder>(&self, query: &S) -> Result<Vec<T>, DbErr> {
        SqlQuery::fetch_all(&self.db, query).await
    }

    fn is_pageview() -> Expr {
        Expr::col(Ev::Event).eq(Self::PAGEVIEW)
    }

    fn is_clean() -> Expr {
        Expr::col(Ev::Verdict).eq(Self::CLEAN)
    }

    fn is_bot_or_suspect() -> Expr {
        Expr::col(Ev::Verdict).is_in([Self::BOT, Self::SUSPECT])
    }

    /// 被排除的浏览量：pageview 且判定不是 clean。
    fn excluded_pageview() -> Condition {
        Condition::all()
            .add(Self::is_pageview())
            .add(Expr::col(Ev::Verdict).ne(Self::CLEAN))
    }
}
