use chrono::{DateTime, NaiveDate, Utc};
use sea_orm::FromQueryResult;
use serde::{Deserialize, Serialize};
use uvmeter_core::classify::crawler_catalog::{CrawlerCatalog, KnownCrawler};

use crate::http::error::ApiError;
use crate::modules::report::filter::{ReportFilter, ReportScope};
use crate::modules::stats::domain::{BotPages, ExclusionBreakdown, QualityRow, StatsQuery, TrendDay};
use crate::modules::visit::domain::Who;

/// 报表接口的查询参数（11–14 共用）：`?period_days=30&filter=channel:Email&filter=country:IE`。
///
/// `filter` 可重复，`维度:值`，只有「等于」，多个之间是 AND（设计稿 W3；维度清单见 `filter::FilterDimension`）。
#[derive(Debug, Clone, Deserialize)]
pub struct ReportQuery {
    pub period_days: Option<u32>,
    #[serde(default)]
    pub filter: Vec<String>,
}

impl ReportQuery {
    /// 天数的默认值与上限沿用看板（`StatsQuery`），04 与报表切同一个周期时数字对得上。
    pub fn days(&self) -> u32 {
        StatsQuery {
            period_days: self.period_days,
        }
        .days()
    }

    /// 解析筛选、按周期拼出范围（不查站点归属，由调用方的服务先查）。11–14 与 15 共用这一处。
    pub fn scope(&self, site_id: &str) -> Result<ReportScope, ApiError> {
        let filter = ReportFilter::parse(&self.filter)?;
        Ok(ReportScope::last_days(site_id, self.days(), filter))
    }
}

/// 报表各区块共有的「总数」：筛选范围里的真人访客与全部访客。
///
/// 前端拿 `visitors` 当 SHARE 列的分母；`all_visitors = 0` 时画「No data yet / 筛选没有匹配」（11a / 11d）。
#[derive(Debug, Clone, Default, Serialize, FromQueryResult)]
pub struct ReportTotals {
    /// 真人访客：有至少一次真人访问（`pageviews_clean > 0`）的去重 `visitor_id`。
    pub visitors: i64,
    /// 全部访客（含只有 bot / crawler 访问的）。
    pub all_visitors: i64,
}

/// 按一个维度分组的一行（12、13 的大部分表）。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct DimensionRow {
    /// 维度的值；`None` = 不知道（前端画成灰色的 Unknown，排最后，不能点成筛选）。
    pub value: Option<String>,
    /// 真人访客。
    pub visitors: i64,
    /// 全部访客，给 HUMAN SHARE 列（= visitors ÷ all_visitors）。
    pub all_visitors: i64,
}

/// 12.1 Channels 的一行：带上一个等长周期的真人访客（CHANGE 列）。
#[derive(Debug, Clone, Serialize)]
pub struct ChannelRow {
    pub value: String,
    pub visitors: i64,
    pub all_visitors: i64,
    /// 紧挨着的上一个等长周期（同一组筛选）的真人访客。
    pub previous_visitors: i64,
}

/// 11.1 All pages 的一行。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct PageStatRow {
    pub path: String,
    pub visitors: i64,
    /// 真人浏览量。
    pub pageviews: i64,
    /// 每次浏览的平均可见时长（毫秒，`page_leave`）；还没有离开事件时为空。
    pub avg_visible_ms: Option<i64>,
    /// 从这一页进来的真人访问数（跳出率的分母）。
    pub entries: i64,
    /// 其中只看了这一页的（`pageviews_clean = 1`）。
    pub bounces: i64,
    /// 在这一页结束的真人访问数（出口率 = exits ÷ pageviews）。
    pub exits: i64,
}

/// 11.2 Entry pages 的一行。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct EntryPageRow {
    pub path: String,
    pub entries: i64,
    pub bounces: i64,
}

/// 11.3 Exit pages 的一行。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct ExitPageRow {
    pub path: String,
    pub exits: i64,
    /// 这一页的真人浏览量（出口率的分母）。
    pub pageviews: i64,
}

/// 11.4 Outbound links 的一行。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct OutboundRow {
    /// 被点的外链（SDK `outbound_click` 的 `props.url`）。
    pub url: String,
    pub clicks: i64,
    pub visitors: i64,
    /// 点得最多的那一页（MOSTLY FROM）。
    pub top_path: Option<String>,
}

/// 11.1 All 的一行：页面的数 + 上一周期的真人访客（CHANGE 列，2026-12-08 设计稿 11.1）。
#[derive(Debug, Clone, Serialize)]
pub struct AllPageRow {
    #[serde(flatten)]
    pub stats: PageStatRow,
    /// 上一周期的真人访客；不在上一周期按访客排的前 `ReportRepository::COMPARE_LIMIT` 页里记 0（前端显示 New）。
    pub previous_visitors: i64,
}

/// 仓储层的原始行：一页在一个周期里的真人访客与访问（比较两期用：11.1 的 Growing / Declining / New 与 04 的 What changed）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct PageVisitorsRow {
    pub path: String,
    pub visitors: i64,
    /// 看过这一页的真人访问（session）。
    pub visits: i64,
    /// 其中渠道是 Search 的。
    pub search_visits: i64,
    /// 这个周期里这一页第一条真人浏览的时刻（New 的 FIRST VISIT）。
    pub first_seen_at: DateTime<Utc>,
}

/// 11.1 Growing / Declining 的一行（2026-12-08 设计稿）。
#[derive(Debug, Clone, Serialize)]
pub struct PageChangeRow {
    pub path: String,
    pub visitors: i64,
    pub previous_visitors: i64,
    /// 本周期看过这一页的真人访问与其中从搜索来的（FROM SEARCH = search_visits ÷ visits）。
    pub visits: i64,
    pub search_visits: i64,
}

/// 仓储层的原始行：一页大部分访问的来路（渠道 + 来源站点，New 的 MOSTLY FROM）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct PageOriginRow {
    pub path: String,
    pub channel: String,
    pub referrer_host: Option<String>,
}

/// 仓储层的原始行：一个路径。
#[derive(Debug, Clone, FromQueryResult)]
pub struct PathRow {
    pub path: String,
}

/// 11.1 New 的一行：本周期有真人访客、上一周期一个都没有的页面。
#[derive(Debug, Clone, Serialize)]
pub struct NewPageRow {
    pub path: String,
    pub visitors: i64,
    /// 本周期这一页第一条真人浏览的时刻。
    pub first_seen_at: DateTime<Utc>,
    /// 这一页的访问里最多的「渠道 + 来源站点」组合；查不到时为空。
    pub channel: Option<String>,
    pub referrer_host: Option<String>,
}

/// 仓储层的原始行：从搜索进来、落在这一页的真人访问（04 Search landing pages 与 11.1 To improve 共用）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct SearchEntryRow {
    pub path: String,
    pub visits: i64,
    /// 其中只看了这一页的（`pageviews_clean = 1`）。
    pub bounces: i64,
    /// 这些访问在这一页上的平均可见时长（毫秒，`page_leave`）；没有离开事件时为空。
    pub avg_visible_ms: Option<i64>,
}

/// 11.1 To improve 的一行：搜索进来、很快离开的页面，带它为什么上榜（规则在 `PageInsights`）。
#[derive(Debug, Clone, Serialize)]
pub struct ImprovePageRow {
    pub path: String,
    pub search_visits: i64,
    pub bounces: i64,
    pub avg_visible_ms: Option<i64>,
    /// 搜索访问的跳出率比全站高出 15 个百分点以上。
    pub high_bounce: bool,
    /// 搜索访问在这页的可见时长不到全站的一半。
    pub short_visible: bool,
}

/// 全站的跳出与可见时长（To improve 的对照，脚注「Site: bounce 52%, visible time 1m 48s」）。
#[derive(Debug, Clone, Default, Serialize, FromQueryResult)]
pub struct SiteEngagement {
    /// 真人访问数（跳出率的分母）。
    pub entries: i64,
    pub bounces: i64,
    /// 每次浏览的平均可见时长（毫秒）；没有离开事件时为空。
    pub avg_visible_ms: Option<i64>,
}

/// 仓储层的原始行：一个目录（路径的第一段）在一个周期里的真人访客。
#[derive(Debug, Clone, FromQueryResult)]
pub struct SectionCountRow {
    /// `/` + 路径第一段（`/recipes`）；根页面是 `/`。
    pub section: String,
    /// 去重访客：读了同一目录三页的人只算一次。
    pub visitors: i64,
    pub pages: i64,
    /// 目录下有比它更深的页面（`/recipes/…`）；为 false 时这一行就是一个页面（`/about`）。
    pub folder: bool,
}

/// 11.5 Sections 的一行（2026-12-08 设计稿）。
#[derive(Debug, Clone, Serialize)]
pub struct SectionRow {
    pub section: String,
    pub visitors: i64,
    pub previous_visitors: i64,
    pub pages: i64,
    pub folder: bool,
}

/// 11 Pages。2026-12-08 起 11.1 分五个页签（Growing · Declining · New · To improve · All），加 11.5 Sections。
#[derive(Debug, Clone, Serialize)]
pub struct PagesReport {
    pub totals: ReportTotals,
    /// 范围内有真人浏览的不同页面数（「20 of 214 pages」）。
    pub pages_total: i64,
    /// All：按真人访客的前 `ReportRepository::ALL_PAGES_LIMIT` 页。前端先列前 20，查找框在这些里找。
    pub all_pages: Vec<AllPageRow>,
    pub growing: Vec<PageChangeRow>,
    pub declining: Vec<PageChangeRow>,
    pub new_pages: Vec<NewPageRow>,
    pub to_improve: Vec<ImprovePageRow>,
    /// To improve 的对照。
    pub site: SiteEngagement,
    /// 有页面在本期或上期达到 20 个真人访客；为 false 时 Growing / Declining 画 11e（不是「没有变化」，是「数太少，比不了」）。
    pub comparable: bool,
    /// 有页面达到 30 次搜索访问；为 false 时 To improve 画 11e。
    pub search_comparable: bool,
    pub sections: Vec<SectionRow>,
    pub entry_pages: Vec<EntryPageRow>,
    pub exit_pages: Vec<ExitPageRow>,
    pub outbound_links: Vec<OutboundRow>,
}

/// 一个页面 / 来源站点在两期的真人访客（`PageInsights` 比较用，不上线）。键是路径，或 04 的「类别 + 值」。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PeriodChange<K> {
    pub key: K,
    pub current: i64,
    pub previous: i64,
}

/// 本周期与上一周期的一对数（04 的磁贴）。
#[derive(Debug, Clone, Copy, Default, Serialize, FromQueryResult)]
pub struct Compared {
    pub current: i64,
    pub previous: i64,
}

/// 04 的转化磁贴：至少完成一个目标的真人访客（一人只算一次，不管完成了几个目标）。
#[derive(Debug, Clone, Copy, Serialize)]
pub struct ConversionsTile {
    /// 站点的目标数（磁贴说明「4 goals」）。
    pub goals: usize,
    pub converters: Compared,
}

/// 04 Search landing pages 的一行。
#[derive(Debug, Clone, Serialize)]
pub struct SearchPageRow {
    pub path: String,
    pub visits: i64,
    pub previous_visits: i64,
}

/// 04 What changed 的一行属于哪一类：页面（点开 11 Pages）或来源站点（点开 12 Sources）。
/// `Ord` / `Hash`：页面与站点合在一起排时作键的一部分，同数时页面在前。
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum MoverKind {
    Page,
    Source,
}

/// 04 What changed 的一行。
#[derive(Debug, Clone, Serialize)]
pub struct MoverRow {
    pub kind: MoverKind,
    /// 页面路径或来源站点。
    pub value: String,
    pub visitors: i64,
    pub previous_visitors: i64,
}

/// 04 What changed（2026-12-08 设计稿）：涨得最多与跌得最多的页面和来源站点，按变化的人数各取 5 个。
#[derive(Debug, Clone, Serialize)]
pub struct Movers {
    /// 有页面或来源站点在本期或上期达到 20 个真人访客；为 false 时画 04i。
    pub comparable: bool,
    pub gaining: Vec<MoverRow>,
    pub losing: Vec<MoverRow>,
}

/// 04 Overview 的对比数据（2026-12-08 用户「浏览量可以一起保留」，设计稿 04）。浏览量、趋势、流量质量仍走 `stats` 的接口；
/// 这里是要读 `t_visits`（渠道、来源）与目标的部分，所以放在报表域，与 12.1、15 同一套查询。
#[derive(Debug, Clone, Serialize)]
pub struct DashboardReport {
    /// 站点在上一周期开始前就建好了（04f：为 false 时不比，半个周期的「+90%」是假的）。
    pub has_previous: bool,
    /// 真人访客（`t_visits`，与 11–14 的 totals 同一口径）。
    pub visitors: Compared,
    pub from_search: Compared,
    pub from_ai: Compared,
    /// 还没有目标时为空（04h：磁贴不写 0，0 会被读成「没人转化」）。
    pub conversions: Option<ConversionsTile>,
    pub channels: Vec<ChannelRow>,
    pub search_pages: Vec<SearchPageRow>,
    pub movers: Movers,
}

/// 12.4 Paid clicks 的一行：带广告点击 id 进来的访问，按广告网络。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct PaidClickRow {
    /// `click_id_type`，如 `gclid`（前端换成「Google Ads · gclid」）。
    pub value: String,
    /// 全部带这个点击 id 的访问（广告网络按它收费）。
    pub clicks: i64,
    /// 其中算真人的访问。
    pub human: i64,
}

/// 12 Sources。
#[derive(Debug, Clone, Serialize)]
pub struct SourcesReport {
    pub totals: ReportTotals,
    pub channels: Vec<ChannelRow>,
    pub referrers: Vec<DimensionRow>,
    pub utm_campaigns: Vec<DimensionRow>,
    pub utm_sources: Vec<DimensionRow>,
    pub utm_mediums: Vec<DimensionRow>,
    pub paid_clicks: Vec<PaidClickRow>,
}

/// 13 Audience。
#[derive(Debug, Clone, Serialize)]
pub struct AudienceReport {
    pub totals: ReportTotals,
    /// ISO 3166-1 alpha-2（Cloudflare 给的），名字由前端按语言取。
    pub countries: Vec<DimensionRow>,
    pub regions: Vec<DimensionRow>,
    pub cities: Vec<DimensionRow>,
    /// `phone` / `tablet` / `desktop`（`uvmeter_core::classify::device`）。
    pub devices: Vec<DimensionRow>,
    pub browsers: Vec<DimensionRow>,
    pub systems: Vec<DimensionRow>,
    /// 主语言子标签，小写（`en-US` → `en`）。
    pub languages: Vec<DimensionRow>,
    /// 屏宽档（`ScreenBucket::key`），按档位从窄到宽。
    pub screens: Vec<DimensionRow>,
}

/// 14.2 异常日：非真人占比明显高于平常的一天，以及那天最主要的原因与网络。
#[derive(Debug, Clone, Serialize)]
pub struct UnusualDayRow {
    pub date: NaiveDate,
    /// 这一天的非真人浏览占比（0–1）。
    pub not_human_share: f64,
    /// 整个周期的中位数（「USUAL」列）。
    pub usual_share: f64,
    /// 这一天 bot / suspect 命中最多的信号键（与 `SignalRow::signal` 同一套键）。
    pub top_signal: Option<String>,
    /// 这一天 bot / suspect 最多的来源网络。
    pub top_asn: Option<i64>,
    pub top_as_organization: Option<String>,
}

/// 14.3 Human share by 的一行：浏览量，真人与非真人分开。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct HumanShareRow {
    /// `None`：来源为直接访问（`(direct)`）或国家未知。
    pub value: Option<String>,
    pub human: i64,
    pub not_human: i64,
}

/// 14 Traffic quality。
#[derive(Debug, Clone, Serialize)]
pub struct QualityReport {
    pub verdicts: Vec<QualityRow>,
    /// 14.1 按天：与 04 的趋势同一份（[`TrendDay`]），带筛选。
    pub daily: Vec<TrendDay>,
    pub unusual_days: Vec<UnusualDayRow>,
    pub by_source: Vec<HumanShareRow>,
    pub by_page: Vec<HumanShareRow>,
    pub by_country: Vec<HumanShareRow>,
    pub breakdown: ExclusionBreakdown,
    /// 14.4 Pages（2026-12-08）：带了 `crawler` 参数时只有这个爬虫的页面。
    pub bot_pages: BotPages,
}

/// `GET reports/quality` 的查询参数：报表的周期与筛选 + 14.4 Pages 的卡片内爬虫筛选 `crawler=<名字>`（2026-12-08 设计稿 14d / OPEN 21）。
///
/// 为什么挂在 14 的接口上而不是另开一个：照 15 的页签（`GoalsReportQuery` 的 `by` / `credit`）——页面状态在地址里，跟着整页一个请求走
/// （系统设计 §6.2：每个报表一个接口），前端换爬虫时静默重拉、不闪骨架。`crawler` 只作用于 `bot_pages`，不进 W3 的 `filter`：
/// 它是事件级的，放进跨报表筛选 11–13 会全空（系统设计 §13 第 1 条）。不用 `#[serde(flatten)]` 嵌 `ReportQuery`（同 `RetentionQuery`）。
#[derive(Debug, Clone, Deserialize)]
pub struct QualityQuery {
    pub period_days: Option<u32>,
    #[serde(default)]
    pub filter: Vec<String>,
    /// 名录（`CrawlerCatalog`）里的爬虫名，不分大小写；空串当没给。
    pub crawler: Option<String>,
}

impl QualityQuery {
    pub fn report(&self) -> ReportQuery {
        ReportQuery {
            period_days: self.period_days,
            filter: self.filter.clone(),
        }
    }

    /// 卡片内的爬虫筛选。只认名录里叫得出名字的爬虫（不分大小写，给回名录里的写法；「Other crawlers」那一行不能点，设计稿 14d）；
    /// 认不出照筛选的惯例回 `ERR_COMMON_INVALID`（`ReportFilter::parse` 对未知维度、未知屏宽档也是这样），不静默当成没筛——
    /// 地址被手改时让人看得出来。
    ///
    /// 按名字查放在这里、不加到 core 的 `CrawlerCatalog` 上：只有源站用，而 `crawler_catalog.rs` 在入库 wasm 产物的指纹里
    /// （`make wasm-check`），为一个浏览器用不到的查找重编 wasm 不值得；名单本身仍只有 core 那一份（`entries()`）。
    pub fn crawler(&self) -> Result<Option<KnownCrawler>, ApiError> {
        let Some(name) = self.crawler.as_deref().filter(|name| !name.is_empty()) else {
            return Ok(None);
        };
        CrawlerCatalog::default()
            .entries()
            .map(|(_, crawler)| crawler)
            .find(|crawler| crawler.name.eq_ignore_ascii_case(name))
            .map(Some)
            .ok_or_else(|| ApiError::Invalid(format!("unknown crawler `{name}`")))
    }
}

/// W4 最近 30 分钟里的一行（Reading now / Came from）。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct LiveRow {
    pub value: String,
    pub visitors: i64,
}

/// W4 Country 的一行（2026-12-08，设计稿 LiveCard「COUNTRY」）。与 [`LiveRow`] 分开：国家可能不知道，
/// `value` 为 null 的那行由前端写「Unknown」，照样列出（不藏，这一栏的数才对得上）。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct LiveCountryRow {
    /// 访问上记的国家代码（同 13 Audience 的 `country`）；不知道时为 null。
    pub value: Option<String>,
    pub visitors: i64,
}

/// W4「最近 30 分钟」（系统设计 §6.6）。不受周期与筛选影响。
#[derive(Debug, Clone, Serialize)]
pub struct LiveReport {
    /// 最近 30 分钟有真人浏览的去重访客。
    pub human_visitors: i64,
    /// 最近 30 分钟有非真人浏览的去重访客（单独一个数，不混进上面）。
    pub excluded_visitors: i64,
    /// 30 个数，从 29 分钟前到当前这一分钟（最后一个还没走完）：每分钟有真人浏览的去重访客。
    pub per_minute: Vec<i64>,
    /// 每个真人访客最近一次浏览的页面，按人数 Top 4。
    pub pages: Vec<LiveRow>,
    /// 这些访客当前这次访问的渠道。
    pub channels: Vec<LiveRow>,
    /// 这些访客当前这次访问所在的国家，按人数 Top 4。
    pub countries: Vec<LiveCountryRow>,
    /// 最近一次真人浏览的时刻；只在最近 30 分钟没有人（W4a）时查，否则为空。
    pub last_seen_at: Option<DateTime<Utc>>,
}

/// 13.5 的屏宽档：CSS 像素，左闭右开，从窄到宽（设计稿 13.5 的六档）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ScreenBucket {
    /// 线上的键，也是 `filter=screen:<key>` 的值，前端据此出文案（`under 400 px`、`400–767 px` …）。
    pub key: &'static str,
    pub min: Option<i32>,
    /// 不含。
    pub max: Option<i32>,
}

impl ScreenBucket {
    pub const ALL: [Self; 6] = [
        Self::new("lt400", None, Some(400)),
        Self::new("400-767", Some(400), Some(768)),
        Self::new("768-1023", Some(768), Some(1024)),
        Self::new("1024-1439", Some(1024), Some(1440)),
        Self::new("1440-1919", Some(1440), Some(1920)),
        Self::new("ge1920", Some(1920), None),
    ];

    const fn new(key: &'static str, min: Option<i32>, max: Option<i32>) -> Self {
        Self { key, min, max }
    }

    pub fn by_key(key: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|bucket| bucket.key == key)
    }
}

/// `GET reports/retention` 的查询参数（系统设计 §7）。不用 `#[serde(flatten)]` 嵌 `ReportQuery`（同 `GoalsReportQuery`：flatten 收不成 `Vec`）。
#[derive(Debug, Clone, Deserialize)]
pub struct RetentionQuery {
    pub period_days: Option<u32>,
    #[serde(default)]
    pub filter: Vec<String>,
    /// 17 的「Who counts」切换，默认 Visitors。
    #[serde(default)]
    pub who: Who,
}

impl RetentionQuery {
    pub fn report(&self) -> ReportQuery {
        ReportQuery {
            period_days: self.period_days,
            filter: self.filter.clone(),
        }
    }
}

/// 17 整页（一次给齐）。同期群（17.1、17.3）固定最近 8 周、不受周期影响；按天（17.2）跟周期。两块各自缓存、各自可能「计算中」。
#[derive(Debug, Clone, Serialize)]
pub struct RetentionReport {
    pub who: Who,
    /// 这个站点有没有任何登录用户（调过 `identify()`）；`who = users` 且为 false 时前端画 17a。
    pub has_identify: bool,
    /// 站点第一个真人访客的首访日（UTC）；还没有任何真人访问时为空。17b 的「started collecting N days ago」。
    pub history_from: Option<NaiveDate>,
    /// 同期群表格从哪天起能填上第一行（第一个完整周 + 它之后完整的一周）；没有数据时为空。
    pub ready_on: Option<NaiveDate>,
    /// 已到 `ready_on`。为 false 时不算同期群（17b），按天照常。
    pub enough_history: bool,
    /// 本周的周一（UTC）：最后一行同期群，它的第 1 周还没开始。
    pub this_week: NaiveDate,
    pub cohorts_computing: bool,
    /// 17.1 + 17.3；17a / 17b、还在算时为空。
    pub cohorts: Option<RetentionCohorts>,
    pub daily_computing: bool,
    /// 17.2：周期里每天一格（没人的天为 0）；还在算时为空。
    pub daily: Vec<RetentionDay>,
}

/// 同期群一块（缓存里也是这个形状）。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RetentionCohorts {
    /// 从旧到新，最后一行是本周。
    pub rows: Vec<RetentionCohort>,
    /// 同期群里首访用 Safari / iOS 的人占多少（0–1），给 17 的琥珀条；没有人时为空。只对 Visitors 有意义，Users 也照算、前端不用。
    pub safari_share: Option<f64>,
    /// 17.3；还没有任何同期群过完第 4 周时为空。
    pub sources: Option<RetentionSources>,
}

/// 17.1 一行：那周首次来的人，之后每周有多少回来。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RetentionCohort {
    /// 周一（UTC）。
    pub week: NaiveDate,
    pub size: i64,
    /// 第 1、2… 周回来的人；只到已经开始的那周（本周算在内、还没过完），所以越新的行越短。
    pub returned: Vec<i64>,
}

/// 17.3：已过完第 4 周的同期群，按首访渠道。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RetentionSources {
    /// 这些同期群首访的日期范围（含两端）。
    pub from: NaiveDate,
    pub to: NaiveDate,
    /// 按人数降序。
    pub rows: Vec<RetentionSourceRow>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RetentionSourceRow {
    pub channel: String,
    pub size: i64,
    /// 第 4 周回来的。
    pub back: i64,
}

/// 17.2 一天：当天的真人里，当天首次来的与之前来过的（缓存里也是这个形状）。
#[derive(Debug, Clone, Serialize, Deserialize, FromQueryResult)]
pub struct RetentionDay {
    pub date: NaiveDate,
    pub new: i64,
    pub returning: i64,
}
