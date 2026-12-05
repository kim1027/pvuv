use uvmeter_core::score::outcome::Verdict;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::site::service::SiteService;
use crate::modules::stats::breakdown::BreakdownAssembler;
use crate::modules::stats::domain::{
    EventWindow, ExclusionBreakdown, OverviewReport, PageRow, QualityRow, SourceRow, StatsQuery, TrendDay,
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

    async fn owned_window(&self, user: &User, site_id: &str, query: &StatsQuery) -> Result<EventWindow, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        Ok(EventWindow::last_days(site_id, query.days()))
    }
}
