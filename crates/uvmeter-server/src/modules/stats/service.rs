use uvmeter_core::classify::crawler_catalog::KnownCrawler;
use uvmeter_core::score::outcome::Verdict;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::site::service::SiteService;
use crate::modules::stats::breakdown::BreakdownAssembler;
use crate::modules::stats::domain::{
    BotPages, EventWindow, ExclusionBreakdown, OverviewReport, PageRow, QualityRow, SourceRow, StatsQuery, TrendDay,
};
use crate::modules::stats::stats_repository::StatsRepository;
use crate::modules::stats::unusual::UnusualDayRule;

/// 看板查询服务：先校验站点归属（经 `SiteService`，归属规则只在站点域定义一次），再算时间窗查询。
///
/// 时间窗一律是 [`EventWindow::last_days`]（UTC 当天零点往回 `days - 1` 天到今天结束），各接口的数字才对得上。
#[derive(Debug, Clone)]
pub struct StatsService {
    sites: SiteService,
    stats: StatsRepository,
    breakdown: BreakdownAssembler,
    unusual: UnusualDayRule,
}

impl StatsService {
    pub fn new(sites: SiteService, stats: StatsRepository) -> Self {
        Self {
            sites,
            stats,
            breakdown: BreakdownAssembler::default(),
            unusual: UnusualDayRule,
        }
    }

    /// 概览 + 上一周期的浏览量（判定分开），两条查询并发。上一周期只要判定计数，用 `quality` 那条轻查询，不重跑整份概览。
    pub async fn overview(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<OverviewReport, ApiError> {
        let window = self.owned_window(user, site_id, query).await?;
        let previous = window.previous_unfiltered();
        let (current, previous) = tokio::try_join!(self.stats.overview(&window), self.stats.quality(&previous))?;
        let clean = previous
            .iter()
            .filter(|row| row.verdict == Verdict::Clean.as_str())
            .map(|row| row.pageviews)
            .sum();
        let all: i64 = previous.iter().map(|row| row.pageviews).sum();
        Ok(OverviewReport {
            current,
            previous_pageviews: clean,
            previous_excluded_pageviews: all - clean,
        })
    }

    /// 趋势：含今天在内往回 `days` 天，按 UTC 日期；每天标上是不是异常日（04 图上的琥珀点）。
    pub async fn daily(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<Vec<TrendDay>, ApiError> {
        let window = self.owned_window(user, site_id, query).await?;
        let daily = self.stats.daily(&window).await?;
        Ok(self.unusual.mark(&daily, &self.unusual.judge(&daily)))
    }

    pub async fn pages(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<Vec<PageRow>, ApiError> {
        let window = self.owned_window(user, site_id, query).await?;
        Ok(self.stats.top_pages(&window).await?)
    }

    pub async fn sources(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<Vec<SourceRow>, ApiError> {
        let window = self.owned_window(user, site_id, query).await?;
        Ok(self.stats.top_sources(&window).await?)
    }

    pub async fn quality(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<Vec<QualityRow>, ApiError> {
        let window = self.owned_window(user, site_id, query).await?;
        Ok(self.stats.quality(&window).await?)
    }

    /// 「为什么不算人」三栏（爬虫名字 · 被判原因 · 来源网络）。不校验归属，调用方已校验：
    /// 14 Traffic quality（`report` 模块，带筛选的时间窗）与 14.2 的单日原因用它。三条查询并发，整理交给 [`BreakdownAssembler`]。
    pub async fn exclusion_breakdown(&self, window: &EventWindow) -> anyhow::Result<ExclusionBreakdown> {
        let bits = self.breakdown.signal_bits();
        let (crawlers, signals, networks) = tokio::try_join!(
            self.stats.crawler_user_agents(window),
            self.stats.signal_counts(window, &bits),
            self.stats.network_counts(window),
        )?;
        Ok(ExclusionBreakdown {
            crawlers: self.breakdown.crawlers(crawlers),
            signals: self.breakdown.signals(signals),
            networks: self.breakdown.networks(networks),
        })
    }

    /// 14.4 Pages：bot / crawler 打开了哪些页面（2026-12-08，设计稿 14.4 Pages / 14d）。不校验归属，调用方已校验。
    ///
    /// 不按爬虫筛选：先按页计数（前 5 + 其他，精确），再只对这 5 页按 UA 拆开算 MOSTLY FROM（两条查询，后一条依赖前一条的页）。
    /// 按爬虫筛选：先取整站的爬虫 UA（与 Crawlers 一栏同一条查询），用名录挑出这个爬虫的 UA，再按页计数；
    /// 一个 UA 都没有就不再查。不放进 [`Self::exclusion_breakdown`]：那个也给 14.2 每个异常日各跑一遍，页面用不上。
    pub async fn bot_pages(&self, window: &EventWindow, crawler: Option<KnownCrawler>) -> anyhow::Result<BotPages> {
        let Some(crawler) = crawler else {
            let counts = self.stats.bot_page_counts(window, None).await?;
            let paths: Vec<String> = counts.iter().filter(|row| !row.is_other).filter_map(|row| row.path.clone()).collect();
            let uas = if paths.is_empty() {
                Vec::new()
            } else {
                self.stats.crawler_page_user_agents(window, &paths).await?
            };
            return Ok(BotPages {
                crawler: None,
                rows: self.breakdown.bot_pages(counts, uas),
            });
        };
        let uas = self
            .breakdown
            .user_agents_of(&crawler, self.stats.crawler_user_agents(window).await?);
        let rows = if uas.is_empty() {
            Vec::new()
        } else {
            self.breakdown.crawler_pages(self.stats.bot_page_counts(window, Some(&uas)).await?)
        };
        Ok(BotPages {
            crawler: Some(crawler.name.to_owned()),
            rows,
        })
    }

    async fn owned_window(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<EventWindow, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        Ok(EventWindow::last_days(site_id, query.days()))
    }
}
