use chrono::{DurationRound, Utc};

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::report::domain::{
    AudienceReport, ChannelRow, DimensionRow, LiveReport, PagesReport, QualityQuery, QualityReport, ReportQuery, SourcesReport,
    UnusualDayRow,
};
use crate::modules::report::filter::{FilterDimension, ReportScope};
use crate::modules::report::live_cache::LiveCache;
use crate::modules::report::report_repository::{LiveMinute, ReportRepository};
use crate::modules::site::service::SiteService;
use crate::modules::stats::domain::{DailyPoint, ExclusionBreakdown};
use crate::modules::stats::service::StatsService;
use crate::modules::stats::stats_repository::StatsRepository;
use crate::modules::stats::unusual::UnusualDayRule;

/// 站点报表（11 Pages · 12 Sources · 13 Audience · 14 Traffic quality · W4 最近 30 分钟）。
///
/// 每个报表一个接口、一次回全部区块（系统设计 §6.2：各块都是小表，一次请求最简单）；区块的查询并发。
/// 先校验站点归属（经 `SiteService`），再按周期与筛选拼出 [`ReportScope`]。
/// 14 的判定、按天、三栏明细与 04 同一套查询（`StatsRepository` / `StatsService::exclusion_breakdown`），只是带上筛选。
#[derive(Debug, Clone)]
pub struct ReportService {
    sites: SiteService,
    reports: ReportRepository,
    stats: StatsRepository,
    stats_service: StatsService,
    live: LiveCache,
    unusual: UnusualDayRule,
}

impl ReportService {
    /// 14.2 最多给几个异常日查原因（每个日子 3 条小查询）；更多的异常日仍在 14.1 的图上标出来。
    const UNUSUAL_DETAIL_LIMIT: usize = 7;
    /// W4 的分钟数。
    const LIVE_MINUTES: i64 = 30;

    pub fn new(sites: SiteService, reports: ReportRepository, stats: StatsRepository, stats_service: StatsService) -> Self {
        Self {
            sites,
            reports,
            stats,
            stats_service,
            live: LiveCache::default(),
            unusual: UnusualDayRule,
        }
    }

    pub async fn pages(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<PagesReport, ApiError> {
        let scope = self.scope(user, site_id, query).await?;
        let (totals, pages_total, all_pages, entry_pages, exit_pages, outbound_links) = tokio::try_join!(
            self.reports.totals(&scope),
            self.reports.pages_total(&scope),
            self.reports.all_pages(&scope),
            self.reports.entry_pages(&scope),
            self.reports.exit_pages(&scope),
            self.reports.outbound_links(&scope),
        )?;
        Ok(PagesReport {
            totals,
            pages_total,
            all_pages,
            entry_pages,
            exit_pages,
            outbound_links,
        })
    }

    pub async fn sources(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<SourcesReport, ApiError> {
        let scope = self.scope(user, site_id, query).await?;
        let previous = scope.previous();
        let (totals, channels, previous_channels, referrers, utm_campaigns, utm_sources, utm_mediums, paid_clicks) = tokio::try_join!(
            self.reports.totals(&scope),
            self.reports.known_dimension(&scope, FilterDimension::Channel),
            self.reports.known_dimension(&previous, FilterDimension::Channel),
            self.reports.known_dimension(&scope, FilterDimension::Source),
            self.reports.known_dimension(&scope, FilterDimension::UtmCampaign),
            self.reports.known_dimension(&scope, FilterDimension::UtmSource),
            self.reports.known_dimension(&scope, FilterDimension::UtmMedium),
            self.reports.paid_clicks(&scope),
        )?;
        Ok(SourcesReport {
            totals,
            channels: Self::with_previous(channels, &previous_channels),
            referrers,
            utm_campaigns,
            utm_sources,
            utm_mediums,
            paid_clicks,
        })
    }

    pub async fn audience(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<AudienceReport, ApiError> {
        let scope = self.scope(user, site_id, query).await?;
        let (totals, countries, regions, cities, devices, browsers, systems, languages, screens) = tokio::try_join!(
            self.reports.totals(&scope),
            self.reports.dimension(&scope, FilterDimension::Country),
            self.reports.dimension(&scope, FilterDimension::Region),
            self.reports.dimension(&scope, FilterDimension::City),
            self.reports.dimension(&scope, FilterDimension::Device),
            self.reports.dimension(&scope, FilterDimension::Browser),
            self.reports.dimension(&scope, FilterDimension::Os),
            self.reports.dimension(&scope, FilterDimension::Lang),
            self.reports.dimension(&scope, FilterDimension::Screen),
        )?;
        Ok(AudienceReport {
            totals,
            countries,
            regions,
            cities,
            devices,
            browsers,
            systems,
            languages,
            screens,
        })
    }

    pub async fn quality(&self, user: &User, site_id: &str, query: &QualityQuery) -> Result<QualityReport, ApiError> {
        // 参数先于归属校验（同 `scope`）：非法的爬虫名不必查库
        let crawler = query.crawler()?;
        let scope = self.scope(user, site_id, &query.report()).await?;
        let window = scope.event_window();
        let (verdicts, daily, by_source, by_page, by_country, breakdown, bot_pages) = tokio::try_join!(
            self.stats.quality(&window),
            self.stats.daily(&window),
            self.reports.human_share_by(&scope, FilterDimension::Source),
            self.reports.human_share_by_page(&scope),
            self.reports.human_share_by(&scope, FilterDimension::Country),
            self.stats_service.exclusion_breakdown(&window),
            self.stats_service.bot_pages(&window, crawler),
        )?;
        let judged = self.unusual.judge(&daily);
        let unusual_days = self
            .unusual_days(&scope, &daily, &judged.flags, judged.median_share)
            .await?;
        Ok(QualityReport {
            verdicts,
            daily: self.unusual.mark(&daily, &judged),
            unusual_days,
            by_source,
            by_page,
            by_country,
            breakdown,
            bot_pages,
        })
    }

    /// W4。不受周期与筛选影响；同一站点 10 秒内回缓存。
    pub async fn live(&self, user: &User, site_id: &str) -> Result<LiveReport, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        if let Some(cached) = self.live.get(site_id) {
            return Ok(cached);
        }
        // 从 29 分钟前那一分钟的开头算起：人数与 30 根柱子是同一段时间
        let current_minute = Utc::now()
            .duration_trunc(chrono::Duration::minutes(1))
            .map_err(anyhow::Error::from)?;
        let since = current_minute - chrono::Duration::minutes(Self::LIVE_MINUTES - 1);
        let (counts, minutes, pages, channels) = tokio::try_join!(
            self.reports.live_counts(site_id, since),
            self.reports.live_minutes(site_id, since),
            self.reports.live_pages(site_id, since),
            self.reports.live_channels(site_id, since),
        )?;
        // 有人在时不查「上次是什么时候」（W4a 才用）
        let last_seen_at = match counts.human_visitors {
            0 => self.reports.last_seen(site_id).await?,
            _ => None,
        };
        let report = LiveReport {
            human_visitors: counts.human_visitors,
            excluded_visitors: counts.excluded_visitors,
            per_minute: Self::per_minute(&minutes, since),
            pages,
            channels,
            last_seen_at,
        };
        self.live.put(site_id, report.clone());
        Ok(report)
    }

    async fn scope(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<ReportScope, ApiError> {
        let scope = query.scope(site_id)?;
        self.sites.require_owned(user, site_id).await?;
        Ok(scope)
    }

    /// 12.1：给每个渠道配上上一周期的真人访客（上一周期没有这个渠道记 0）。
    fn with_previous(current: Vec<DimensionRow>, previous: &[DimensionRow]) -> Vec<ChannelRow> {
        current
            .into_iter()
            .filter_map(|row| {
                let value = row.value?;
                let previous_visitors = previous
                    .iter()
                    .find(|old| old.value.as_deref() == Some(value.as_str()))
                    .map_or(0, |old| old.visitors);
                Some(ChannelRow {
                    value,
                    visitors: row.visitors,
                    all_visitors: row.all_visitors,
                    previous_visitors,
                })
            })
            .collect()
    }

    /// 14.2：最近的几个异常日，各自查那天最主要的信号与网络（与 04 / 14.4 同一套明细查询，只是范围是那一天）。
    async fn unusual_days(
        &self,
        scope: &ReportScope,
        daily: &[DailyPoint],
        flags: &[bool],
        median_share: f64,
    ) -> anyhow::Result<Vec<UnusualDayRow>> {
        let days: Vec<&DailyPoint> = daily
            .iter()
            .zip(flags)
            .filter(|(_, unusual)| **unusual)
            .map(|(day, _)| day)
            .rev()
            .take(Self::UNUSUAL_DETAIL_LIMIT)
            .collect();
        let mut rows = Vec::with_capacity(days.len());
        for day in days {
            let breakdown = self.stats_service.exclusion_breakdown(&scope.day_window(day.date)).await?;
            rows.push(Self::unusual_row(day, median_share, &breakdown));
        }
        Ok(rows)
    }

    fn unusual_row(day: &DailyPoint, median_share: f64, breakdown: &ExclusionBreakdown) -> UnusualDayRow {
        let top_signal = breakdown
            .signals
            .iter()
            .max_by_key(|row| row.bot_pageviews + row.suspect_pageviews)
            .map(|row| row.signal.clone());
        // 网络已按量降序，「其他」在最后
        let top_network = breakdown.networks.iter().find(|row| !row.is_other);
        UnusualDayRow {
            date: day.date,
            not_human_share: UnusualDayRule::share(day).unwrap_or_default(),
            usual_share: median_share,
            top_signal,
            top_asn: top_network.and_then(|row| row.asn),
            top_as_organization: top_network.and_then(|row| row.as_organization.clone()),
        }
    }

    /// 把「有人的分钟」铺成 30 个数（没人的分钟 0），从 `since` 那一分钟到当前这一分钟。
    fn per_minute(minutes: &[LiveMinute], since: chrono::DateTime<Utc>) -> Vec<i64> {
        let mut bars = vec![0; Self::LIVE_MINUTES as usize];
        for minute in minutes {
            let index = (minute.minute - since).num_minutes();
            let Ok(index) = usize::try_from(index) else {
                continue;
            };
            if let Some(bar) = bars.get_mut(index) {
                *bar = minute.visitors;
            }
        }
        bars
    }
}
