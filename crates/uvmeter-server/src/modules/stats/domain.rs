use chrono::{DateTime, Duration, NaiveDate, Utc};
use sea_orm::FromQueryResult;
use sea_orm::sea_query::{Condition, Expr, ExprTrait, SelectStatement};
use serde::{Deserialize, Serialize};

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};

/// 事件查询的范围：一个站点、`[from 零点, to 次日零点)`（UTC 日期，含两端的日子），可选只算某些会话。
///
/// `sessions` 是跨报表筛选（W3）落到事件上的样子：一个只选 `session_id` 的子查询（`report` 模块的 `ReportScope` 给）。
/// 看板 04 不带筛选，为 `None`。放在这里而不是 `report` 模块：`StatsRepository` 的各查询都认它，04 与 14 共用。
#[derive(Debug, Clone)]
pub struct EventWindow {
    pub site_id: String,
    pub from: NaiveDate,
    /// 含这一天。
    pub to: NaiveDate,
    pub sessions: Option<SelectStatement>,
}

impl EventWindow {
    /// 含今天在内往回 `days` 天，不带筛选（04 看板）。
    pub fn last_days(site_id: &str, days: u32) -> Self {
        let to = Utc::now().date_naive();
        Self {
            site_id: site_id.to_owned(),
            from: to - Duration::days(i64::from(days) - 1),
            to,
            sessions: None,
        }
    }

    /// 紧挨在前面、同样天数的窗口（04「the period before」）。
    ///
    /// 只用于不带筛选的窗口：筛选的会话子查询是按本窗口的日子取的，挪到上一周期就对不上了，所以结果一律不带 `sessions`；
    /// 带筛选的上一周期走 `ReportScope::previous()`（重新按上一周期的日子筛会话）。名字里写明，免得被拿去套在筛选窗口上。
    pub fn previous_unfiltered(&self) -> Self {
        let days = (self.to - self.from).num_days() + 1;
        Self {
            site_id: self.site_id.clone(),
            from: self.from - Duration::days(days),
            to: self.from - Duration::days(1),
            sessions: None,
        }
    }

    pub fn start(&self) -> DateTime<Utc> {
        self.from.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc()
    }

    /// 不含：`to` 的次日零点。
    pub fn end(&self) -> DateTime<Utc> {
        (self.to + Duration::days(1)).and_hms_opt(0, 0, 0).unwrap_or_default().and_utc()
    }

    /// `t_events` 上的范围：本站点、`[start, end)`、未软删除；带了筛选（W3）时只算筛出来的会话。
    /// 列名不带表名，在只 FROM `t_events` 的查询里用。
    ///
    /// 会话是在 `t_visits` 里筛的（筛选维度都是访问级），这里用 `session_id IN (子查询)` 落到事件上：
    /// 访问不跨天（SDK 跨 UTC 日切会话），同一时间窗里 `session_id` 就足以对上。
    pub fn events(&self) -> Condition {
        let condition = Condition::all()
            .add(Expr::col(Ev::SiteId).eq(self.site_id.as_str()))
            .add(Expr::col(Ev::Ts).gte(self.start()))
            .add(Expr::col(Ev::Ts).lt(self.end()))
            .add(Events::alive());
        let Some(sessions) = &self.sessions else {
            return condition;
        };
        condition.add(Expr::col(Ev::SessionId).in_subquery(sessions.clone()))
    }
}

/// 看板查询参数（各统计接口共用）。
#[derive(Debug, Clone, Deserialize)]
pub struct StatsQuery {
    /// 统计最近多少天，默认 7，上限 366。
    pub period_days: Option<u32>,
}

/// 概览。除 `excluded_pageviews` 外都只算判定为 clean 的流量。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct Overview {
    pub pageviews: i64,
    pub visitors: i64,
    pub sessions: i64,
    /// 平均可见停留（毫秒），来自 page_leave 事件；还没有离开事件时为空。
    pub avg_duration_ms: Option<i64>,
    /// 被判为 suspect / bot / crawler、未计入上面各项的浏览量。
    pub excluded_pageviews: i64,
}

/// 04 的概览接口：本周期的数，外加上一周期（同样天数、紧挨在前）的浏览量，给流量质量那句
/// 「x% of pageviews were not human (y% the period before)」（设计稿 04 / 04f，2026-12-04 用户「2 可以」）。
/// 上一周期一条浏览都没有（新站点）时两项都是 0，前端不写括号（04f）。
#[derive(Debug, Clone, Serialize)]
pub struct OverviewReport {
    #[serde(flatten)]
    pub current: Overview,
    /// 上一周期 clean 浏览量。
    pub previous_pageviews: i64,
    /// 上一周期 suspect / bot / crawler 浏览量。
    pub previous_excluded_pageviews: i64,
}

/// 按天的趋势点（UTC 日期）。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct DailyPoint {
    pub date: NaiveDate,
    pub pageviews: i64,
    pub visitors: i64,
    pub excluded_pageviews: i64,
}

/// 趋势点 + 这一天是不是「异常日」（[`UnusualDayRule`](crate::modules::stats::unusual::UnusualDayRule)）：
/// 04 趋势图上的琥珀点与 14.1 的按天柱用同一份（同一条规则、同一口径，只是 14 带筛选）。
#[derive(Debug, Clone, Serialize)]
pub struct TrendDay {
    #[serde(flatten)]
    pub point: DailyPoint,
    pub unusual: bool,
}

/// Top 页面。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct PageRow {
    pub hostname: String,
    pub path: String,
    pub pageviews: i64,
    pub visitors: i64,
}

/// 来源：有 utm_source 用它，否则用来源域名，都没有（或站内跳转）记为 `(direct)`。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct SourceRow {
    pub source: String,
    pub pageviews: i64,
    pub visitors: i64,
}

/// 流量质量：各判定的浏览量。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct QualityRow {
    pub verdict: String,
    pub pageviews: i64,
}

/// 「为什么不算人」的明细（设计稿 04 · Traffic quality 下方三栏，2026-12-03 起替代原来的 SOON 行）。
///
/// 爬虫给名字；bot / suspect 不给名字（它们伪装成浏览器），只给「靠哪些信号抓到的」和「从哪个网络来的」。
#[derive(Debug, Clone, Serialize)]
pub struct ExclusionBreakdown {
    /// 按名字归并的爬虫浏览量，降序；认不出名字的与名次之外的并成最后一行「其他」。
    pub crawlers: Vec<CrawlerRow>,
    /// 每个信号在 bot / suspect 浏览量里命中的次数。一次访问可命中多个信号，所以各行之和大于总数。
    pub signals: Vec<SignalRow>,
    /// bot / suspect 浏览量按来源网络（ASN）归并，降序；名次之外的并成最后一行。
    pub networks: Vec<NetworkRow>,
}

/// 一个爬虫（或「其他爬虫」）的浏览量。
#[derive(Debug, Clone, Serialize)]
pub struct CrawlerRow {
    /// 爬虫名，如 `Googlebot`；`None` = 其他爬虫（名录里没有的，或名次之外的）。
    pub name: Option<String>,
    /// 运营方，如 `Google Search`；其他爬虫为 `None`。
    pub operator: Option<String>,
    pub pageviews: i64,
}

/// 一个信号在被排除流量里的命中次数，按判定拆开。
#[derive(Debug, Clone, Serialize)]
pub struct SignalRow {
    /// 信号键，`BotFlags` 位名的小写，如 `sec_fetch_missing`（前端据此取文案；不认识的键原样显示）。
    pub signal: String,
    /// 硬信号：单独命中就判 bot。
    pub hard: bool,
    pub bot_pageviews: i64,
    pub suspect_pageviews: i64,
}

/// 一个来源网络（或「其他网络」）的 bot / suspect 浏览量。
#[derive(Debug, Clone, Serialize)]
pub struct NetworkRow {
    /// 是否为名次之外归并出来的「其他网络」行。
    pub is_other: bool,
    /// AS 号；边缘没拿到时为 `None`（本地 wrangler dev 之类）。
    pub asn: Option<i64>,
    /// 网络运营方（Cloudflare 给的 `asOrganization`）。
    pub as_organization: Option<String>,
    /// 是否属于数据中心 / 云厂商（与打分器的 `DATACENTER_ASN` 信号同一份清单）。
    pub datacenter: bool,
    pub bot_pageviews: i64,
    pub suspect_pageviews: i64,
}

/// 14.4 Pages：bot 与 crawler 打开了哪些页面（2026-12-08 用户「可以看下 bot 爬取的页面有哪些」，设计稿 14.4 Pages / 14d）。
///
/// 只算判定为 bot 或 crawler 的 pageview；suspect 不算（可能是真人，用户同日定）。前 5 页单列，其余并成最后一行「Other pages」，
/// 与同一张卡的 Crawlers / Networks 同一条规则。
#[derive(Debug, Clone, Serialize)]
pub struct BotPages {
    /// 卡片内的爬虫筛选（名录里的写法）；为 `Some` 时 `rows` 只有这个爬虫的浏览，`bot_pageviews` 恒 0、`mostly_from` 恒空。
    pub crawler: Option<String>,
    /// 按浏览量降序；`is_other` 的一行（有的话）在最后。
    pub rows: Vec<BotPageRow>,
}

/// 14.4 Pages 的一行。
#[derive(Debug, Clone, Serialize)]
pub struct BotPageRow {
    /// 是否为名次之外归并出来的「Other pages」行（这一行 `path` 为空）。
    pub is_other: bool,
    pub path: Option<String>,
    pub bot_pageviews: i64,
    pub crawler_pageviews: i64,
    /// 这一页最大的单一来源（MOSTLY FROM）；「Other pages」与按爬虫筛选时为空。
    pub mostly_from: Option<BotPageSource>,
}

/// MOSTLY FROM 的取值：bot 合起来算一个来源（bot 伪装成浏览器、没有名字，只写「bot」）；爬虫按 `CrawlerCatalog` 的名字，
/// 名录外的（含 UA 归并的长尾）合成「Other crawlers」（`name = None`）。
#[derive(Debug, Clone, Serialize)]
pub struct BotPageSource {
    /// `bot` 或 `crawler`（`Verdict::as_str`）。
    pub verdict: &'static str,
    /// 爬虫名；bot 与「Other crawlers」为 `None`。
    pub name: Option<String>,
}

/// 仓储层的原始行：某个 User-Agent 的爬虫浏览量（名次之外的已归并，`user_agent` 为 `None`）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct CrawlerUaRow {
    pub user_agent: Option<String>,
    pub pageviews: i64,
}

/// 仓储层的原始行：某一页上某个 User-Agent 的爬虫浏览量（14.4 Pages 算 MOSTLY FROM 用；名次之外的 UA 已归并为 `None`）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct CrawlerPageUaRow {
    pub path: String,
    pub user_agent: Option<String>,
    pub pageviews: i64,
}

/// 仓储层的原始行：某一页的 bot / crawler 浏览量（前几页单列，其余并成 `is_other` 的一行，`path` 为空）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct BotPageCountRow {
    pub is_other: bool,
    pub path: Option<String>,
    pub bot_pageviews: i64,
    pub crawler_pageviews: i64,
}

/// 仓储层的原始行：某个信号位的命中次数。
#[derive(Debug, Clone, FromQueryResult)]
pub struct SignalCountRow {
    pub bit: i64,
    pub bot_pageviews: i64,
    pub suspect_pageviews: i64,
}

/// 仓储层的原始行：某个网络的 bot / suspect 浏览量（`datacenter` 由服务层补）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct NetworkCountRow {
    pub is_other: bool,
    pub asn: Option<i64>,
    pub as_organization: Option<String>,
    pub bot_pageviews: i64,
    pub suspect_pageviews: i64,
}

/// 仓储层的原始行：某站点某 UTC 月的 pageview（计费用量，见 `StatsRepository::monthly_pageviews`）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct MonthlySitePageviews {
    pub site_id: String,
    /// 该月 1 日。
    pub month: NaiveDate,
    pub pageviews: i64,
    pub excluded_pageviews: i64,
}

impl StatsQuery {
    const DEFAULT_DAYS: u32 = 7;
    /// 上限一年：再长的区间应当走预聚合表，扫原始事件会拖垮数据库。
    const MAX_DAYS: u32 = 366;

    /// 归一化后的天数：缺省取默认值，越界夹到 [1, MAX_DAYS]。
    pub fn days(&self) -> u32 {
        self.period_days
            .unwrap_or(Self::DEFAULT_DAYS)
            .clamp(1, Self::MAX_DAYS)
    }
}
