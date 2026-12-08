use std::collections::{HashMap, HashSet};

use chrono::{DurationRound, Utc};
use uvmeter_core::classify::channel::Channel;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::goal::goal_report_repository::GoalReportRepository;
use crate::modules::goal::goal_repository::GoalRepository;
use crate::modules::report::domain::{
    AllPageRow, AudienceReport, ChannelRow, Compared, ConversionsTile, DashboardReport, DimensionRow, LiveReport, MoverKind, MoverRow,
    Movers, NewPageRow, PageChangeRow, PageOriginRow, PageVisitorsRow, PagesReport, PeriodChange, QualityQuery, QualityReport,
    ReportQuery, SearchPageRow, SourcesReport, UnusualDayRow,
};
use crate::modules::report::filter::{FilterDimension, ReportScope};
use crate::modules::report::live_cache::LiveCache;
use crate::modules::report::page_insights::PageInsights;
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
/// 04 的对比数据（[`Self::dashboard`]）也在这里：它读访问表与目标，与 12.1、15 同一套查询（目标的仓储直接用，不经 `GoalService`：
/// 那边的方法都会再查一次归属）。
#[derive(Debug, Clone)]
pub struct ReportService {
    sites: SiteService,
    reports: ReportRepository,
    stats: StatsRepository,
    stats_service: StatsService,
    goals: GoalRepository,
    goal_reports: GoalReportRepository,
    live: LiveCache,
    unusual: UnusualDayRule,
}

impl ReportService {
    /// 14.2 最多给几个异常日查原因（每个日子 3 条小查询）；更多的异常日仍在 14.1 的图上标出来。
    const UNUSUAL_DETAIL_LIMIT: usize = 7;
    /// W4 的分钟数。
    const LIVE_MINUTES: i64 = 30;

    pub fn new(
        sites: SiteService,
        reports: ReportRepository,
        stats: StatsRepository,
        stats_service: StatsService,
        goals: GoalRepository,
        goal_reports: GoalReportRepository,
    ) -> Self {
        Self {
            sites,
            reports,
            stats,
            stats_service,
            goals,
            goal_reports,
            live: LiveCache::default(),
            unusual: UnusualDayRule,
        }
    }

    /// 11 Pages（2026-12-08 起 11.1 分 Growing · Declining · New · To improve · All，加 11.5 Sections；规则在 [`PageInsights`]）。
    /// 先并发取两期的按页 / 按目录计数与搜索落地页，再只为 New 的候选补两条小查询（上期确认没人看、MOSTLY FROM）。
    pub async fn pages(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<PagesReport, ApiError> {
        let scope = self.scope(user, site_id, query).await?;
        let previous = scope.previous();
        let (
            totals,
            pages_total,
            all_pages,
            current_pages,
            previous_pages,
            search_entries,
            site,
            sections,
            previous_sections,
            entry_pages,
            exit_pages,
            outbound_links,
        ) = tokio::try_join!(
            self.reports.totals(&scope),
            self.reports.pages_total(&scope),
            self.reports.all_pages(&scope),
            self.reports.page_visitors(&scope),
            self.reports.page_visitors(&previous),
            self.reports.search_entries(&scope, &[], ReportRepository::COMPARE_LIMIT),
            self.reports.site_engagement(&scope),
            self.reports.sections(&scope, PageInsights::TAB_ROWS as u64),
            self.reports.sections(&previous, ReportRepository::COMPARE_LIMIT),
            self.reports.entry_pages(&scope),
            self.reports.exit_pages(&scope),
            self.reports.outbound_links(&scope),
        )?;
        let changes = PageInsights::pair(
            current_pages.iter().map(|row| (row.path.clone(), row.visitors)),
            previous_pages.iter().map(|row| (row.path.clone(), row.visitors)),
        );
        let before: HashMap<&str, i64> = previous_pages.iter().map(|row| (row.path.as_str(), row.visitors)).collect();
        let all_pages = all_pages
            .into_iter()
            .map(|stats| AllPageRow {
                previous_visitors: before.get(stats.path.as_str()).copied().unwrap_or(0),
                stats,
            })
            .collect();
        let new_pages = self.new_pages(&scope, &previous, &current_pages, &previous_pages).await?;
        Ok(PagesReport {
            totals,
            pages_total,
            all_pages,
            growing: Self::page_changes(PageInsights::gaining(&changes, PageInsights::TAB_ROWS), &current_pages),
            declining: Self::page_changes(PageInsights::losing(&changes, PageInsights::TAB_ROWS), &current_pages),
            new_pages,
            to_improve: PageInsights::to_improve(&search_entries, &site),
            comparable: PageInsights::comparable(&changes),
            search_comparable: PageInsights::search_comparable(&search_entries),
            site,
            sections: PageInsights::sections(sections, &previous_sections),
            entry_pages,
            exit_pages,
            outbound_links,
        })
    }

    /// 04 Overview 的对比数据（2026-12-08 设计稿 04）：磁贴（访客、从搜索来、从 AI 来、转化）· 渠道 · 搜索落地页 · What changed。
    /// 04 不带筛选（前端不传 `filter`），但收 `ReportQuery`，周期的默认值与上限与 11–14 同一处。
    pub async fn dashboard(&self, user: &User, site_id: &str, query: &ReportQuery) -> Result<DashboardReport, ApiError> {
        let scope = query.scope(site_id)?;
        let site = self.sites.require_owned(user, site_id).await?;
        let previous = scope.previous();
        let (totals, previous_totals, channels, previous_channels, current_pages, previous_pages, sources, previous_sources, search_now, goals) = tokio::try_join!(
            self.reports.totals(&scope),
            self.reports.totals(&previous),
            self.reports.known_dimension(&scope, FilterDimension::Channel),
            self.reports.known_dimension(&previous, FilterDimension::Channel),
            self.reports.page_visitors(&scope),
            self.reports.page_visitors(&previous),
            self.reports.known_dimension_for_compare(&scope, FilterDimension::Source),
            self.reports.known_dimension_for_compare(&previous, FilterDimension::Source),
            self.reports.search_entries(&scope, &[], PageInsights::SEARCH_PAGE_ROWS),
            self.goals.list(site_id),
        )?;
        let search_paths: Vec<String> = search_now.iter().map(|row| row.path.clone()).collect();
        let (search_before, converters) = tokio::try_join!(
            async {
                if search_paths.is_empty() {
                    return Ok(Vec::new());
                }
                self.reports
                    .search_entries(&previous, &search_paths, PageInsights::SEARCH_PAGE_ROWS)
                    .await
            },
            async {
                if goals.is_empty() {
                    return Ok(None);
                }
                self.goal_reports.converters(&scope, &goals).await.map(Some)
            },
        )?;
        let search_before: HashMap<&str, i64> = search_before.iter().map(|row| (row.path.as_str(), row.visits)).collect();
        Ok(DashboardReport {
            // 站点在上一周期的第一刻之前就建好了，上一周期才是完整的（04f）
            has_previous: site.created_at <= previous.event_window().start(),
            visitors: Compared {
                current: totals.visitors,
                previous: previous_totals.visitors,
            },
            from_search: Self::channel_pair(&channels, &previous_channels, Channel::Search),
            from_ai: Self::channel_pair(&channels, &previous_channels, Channel::Ai),
            conversions: converters.map(|converters| ConversionsTile {
                goals: goals.len(),
                converters,
            }),
            channels: Self::with_previous(channels, &previous_channels),
            search_pages: search_now
                .into_iter()
                .map(|row| SearchPageRow {
                    previous_visits: search_before.get(row.path.as_str()).copied().unwrap_or(0),
                    path: row.path,
                    visits: row.visits,
                })
                .collect(),
            movers: Self::movers(&current_pages, &previous_pages, &sources, &previous_sources),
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
        let (counts, minutes, pages, channels, countries) = tokio::try_join!(
            self.reports.live_counts(site_id, since),
            self.reports.live_minutes(site_id, since),
            self.reports.live_pages(site_id, since),
            self.reports.live_channels(site_id, since),
            self.reports.live_countries(site_id, since),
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
            countries,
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

    /// 11.1 New：上期排名里没有的候选，去上期确认真没人看，再配上 MOSTLY FROM。两条查询都只带候选（最多 40 页），并发。
    async fn new_pages(
        &self,
        scope: &ReportScope,
        previous: &ReportScope,
        current: &[PageVisitorsRow],
        before: &[PageVisitorsRow],
    ) -> anyhow::Result<Vec<NewPageRow>> {
        let candidates = PageInsights::new_candidates(current, before);
        if candidates.is_empty() {
            return Ok(Vec::new());
        }
        let (seen, origins) = tokio::try_join!(
            self.reports.seen_paths(previous, &candidates),
            self.reports.page_origins(scope, &candidates),
        )?;
        let seen: HashSet<&str> = seen.iter().map(String::as_str).collect();
        let origins: HashMap<&str, &PageOriginRow> = origins.iter().map(|row| (row.path.as_str(), row)).collect();
        Ok(current
            .iter()
            .filter(|row| candidates.contains(&row.path) && !seen.contains(row.path.as_str()))
            .take(PageInsights::TAB_ROWS)
            .map(|row| {
                let origin = origins.get(row.path.as_str());
                NewPageRow {
                    path: row.path.clone(),
                    visitors: row.visitors,
                    first_seen_at: row.first_seen_at,
                    channel: origin.map(|origin| origin.channel.clone()),
                    referrer_host: origin.and_then(|origin| origin.referrer_host.clone()),
                }
            })
            .collect())
    }

    /// 排好的涨跌配上本期的访问数（FROM SEARCH）。只在上期有的页面（本期 0 人）没有本期的行，访问记 0。
    fn page_changes(changes: Vec<PeriodChange<String>>, current: &[PageVisitorsRow]) -> Vec<PageChangeRow> {
        let now: HashMap<&str, &PageVisitorsRow> = current.iter().map(|row| (row.path.as_str(), row)).collect();
        changes
            .into_iter()
            .map(|change| {
                let row = now.get(change.key.as_str());
                PageChangeRow {
                    visits: row.map_or(0, |row| row.visits),
                    search_visits: row.map_or(0, |row| row.search_visits),
                    path: change.key,
                    visitors: change.current,
                    previous_visitors: change.previous,
                }
            })
            .collect()
    }

    /// 04 What changed：页面与来源站点一起排（同一个门槛、按变化的人数），各取 5 个涨的、5 个跌的。
    fn movers(
        current_pages: &[PageVisitorsRow],
        previous_pages: &[PageVisitorsRow],
        sources: &[DimensionRow],
        previous_sources: &[DimensionRow],
    ) -> Movers {
        let pages = PageInsights::pair(
            current_pages.iter().map(|row| (row.path.clone(), row.visitors)),
            previous_pages.iter().map(|row| (row.path.clone(), row.visitors)),
        );
        let site_pairs = |rows: &[DimensionRow]| -> Vec<(String, i64)> {
            rows.iter()
                .filter_map(|row| Some((row.value.clone()?, row.visitors)))
                .collect()
        };
        let sites = PageInsights::pair(site_pairs(sources), site_pairs(previous_sources));
        // 键带上类别再合在一起排：同一个字符串既是路径又是站点名时分得开
        let tagged: Vec<PeriodChange<(MoverKind, String)>> = pages
            .into_iter()
            .map(|change| (MoverKind::Page, change))
            .chain(sites.into_iter().map(|change| (MoverKind::Source, change)))
            .map(|(kind, change)| PeriodChange {
                key: (kind, change.key),
                current: change.current,
                previous: change.previous,
            })
            .collect();
        let rows = |changes: Vec<PeriodChange<(MoverKind, String)>>| -> Vec<MoverRow> {
            changes
                .into_iter()
                .map(|change| MoverRow {
                    kind: change.key.0,
                    value: change.key.1,
                    visitors: change.current,
                    previous_visitors: change.previous,
                })
                .collect()
        };
        Movers {
            comparable: PageInsights::comparable(&tagged),
            gaining: rows(PageInsights::gaining(&tagged, PageInsights::MOVER_ROWS)),
            losing: rows(PageInsights::losing(&tagged, PageInsights::MOVER_ROWS)),
        }
    }

    /// 某个渠道两期的真人访客（这一期没有这个渠道记 0）。
    fn channel_pair(current: &[DimensionRow], previous: &[DimensionRow], channel: Channel) -> Compared {
        let of = |rows: &[DimensionRow]| {
            rows.iter()
                .find(|row| row.value.as_deref() == Some(channel.as_str()))
                .map_or(0, |row| row.visitors)
        };
        Compared {
            current: of(current),
            previous: of(previous),
        }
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
