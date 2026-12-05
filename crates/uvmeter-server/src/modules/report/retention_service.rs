use std::collections::BTreeMap;

use chrono::{Datelike, Duration, NaiveDate};
use serde::Serialize;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::report::domain::{
    RetentionCohort, RetentionCohorts, RetentionDay, RetentionQuery, RetentionReport, RetentionSourceRow, RetentionSources,
};
use crate::modules::report::filter::ReportScope;
use crate::modules::report::report_cache::{CacheKey, CacheReport, Cached, ReportCache};
use crate::modules::report::retention_repository::{CohortCell, RetentionRepository};
use crate::modules::site::service::SiteService;
use crate::modules::visit::domain::Who;

/// 缓存键里的参数（`ReportCache` 把它序列化后哈希）。字段顺序固定，同样的参数得到同样的键。
#[derive(Debug, Serialize)]
struct RetentionCacheParams {
    /// 算法的版本（[`RetentionService::ALGORITHM`]）：改了怎么算，旧结果一律对不上。
    algorithm: u32,
    /// `cohorts`（17.1 + 17.3）或 `daily`（17.2）：两块分开缓存，切周期只重算按天的那块。
    part: &'static str,
    who: Who,
    /// 区间第一天（同期群：第一个同期群的周一；按天：周期第一天）。最后一天是 `CacheKey` 的 `data_through`。
    from: NaiveDate,
    filter: Vec<String>,
}

/// 17 Retention（系统设计 §6.5）：同期群表格（17.1）、新老访客（17.2）、哪些来源带来会回来的人（17.3）。
///
/// 同期群固定最近 8 周（周一起，UTC），不受周期影响，筛选作用在首次访问上；按天跟周期，筛选作用在当天的访问上（同 11–14）。
/// 两块都是重查询（跨 8 周的去重），走 [`ReportCache`]（与漏斗同一套：整区间缓存、含今天的 5 分钟算新、等 3 秒算不完回「计算中」）。
///
/// **与系统设计的出入**（记在 §16）：§6.5 说「结果进缓存（按周，已结束的周不变）」；同 16 的理由（去重的人数不能按段相加），
/// 缓存的是整块结果，含今天的 5 分钟后重算。
#[derive(Debug, Clone)]
pub struct RetentionService {
    sites: SiteService,
    retention: RetentionRepository,
    cache: ReportCache,
}

impl RetentionService {
    /// 改了怎么算就加一：已结束区间的旧结果否则会一直被当成够新。
    const ALGORITHM: u32 = 1;
    /// 同期群表格几行（设计稿 17.1：Last 8 weeks，最后一行是本周）。
    const COHORT_WEEKS: i64 = 8;
    /// 17.3 看第几周回来（设计稿「BACK IN WEEK 4」）。
    const SOURCE_WEEK: i32 = 4;
    /// 第一个完整周之后还要再过几个完整周表格才有第一格（系统设计 §6.5「不足两个完整周 → 17b」：首周 + 它的第 1 周）。
    const READY_WEEKS: i64 = 2;
    const DAYS_PER_WEEK: i64 = 7;

    pub fn new(sites: SiteService, retention: RetentionRepository, cache: ReportCache) -> Self {
        Self { sites, retention, cache }
    }

    pub async fn report(&self, user: &User, site_id: &str, query: &RetentionQuery) -> Result<RetentionReport, ApiError> {
        let scope = query.report().scope(site_id)?;
        self.sites.require_owned(user, site_id).await?;
        let who = query.who;
        let today = scope.to;
        let this_week = Self::monday_of(today);
        let (has_identify, history_from) = tokio::try_join!(self.retention.has_identify(site_id), self.retention.history_from(site_id))?;
        let first_full_week = history_from.map(Self::first_full_week);
        let ready_on = first_full_week.map(|week| week + Duration::days(Self::READY_WEEKS * Self::DAYS_PER_WEEK));
        let enough_history = ready_on.is_some_and(|day| today >= day);

        // 17a（登录用户还一个都没有）与 17b（历史不够）不算同期群；按天照常
        let cohort_from = first_full_week
            .filter(|_| enough_history && (who == Who::Visitors || has_identify))
            .map(|week| week.max(this_week - Duration::days((Self::COHORT_WEEKS - 1) * Self::DAYS_PER_WEEK)));
        let cohorts = async {
            match cohort_from {
                Some(from) => self.cohorts(who, &scope, from, this_week).await.map(Some),
                None => Ok(None),
            }
        };
        let (cohorts, daily) = tokio::try_join!(cohorts, self.daily(who, &scope))?;
        let (cohorts_computing, cohorts) = match cohorts {
            Some(Cached::Ready(cohorts)) => (false, Some(cohorts)),
            Some(Cached::Computing) => (true, None),
            None => (false, None),
        };
        let (daily_computing, daily) = match daily {
            Cached::Ready(days) => (false, days),
            Cached::Computing => (true, Vec::new()),
        };
        Ok(RetentionReport {
            who,
            has_identify,
            history_from,
            ready_on,
            enough_history,
            this_week,
            cohorts_computing,
            cohorts,
            daily_computing,
            daily,
        })
    }

    /// 17.1 + 17.3，一块缓存。区间 = 第一个同期群的周一到今天，筛选同周期那组。
    async fn cohorts(&self, who: Who, scope: &ReportScope, from: NaiveDate, this_week: NaiveDate) -> anyhow::Result<Cached<RetentionCohorts>> {
        let scope = ReportScope {
            from,
            ..scope.clone()
        };
        let key = self.cache_key(&scope, who, "cohorts")?;
        let retention = self.retention.clone();
        self.cache
            .get_or_compute(key, async move {
                let cells = retention.cohort_cells(who, &scope).await?;
                Ok(Self::assemble(&cells, from, this_week))
            })
            .await
    }

    /// 17.2，一块缓存；没人的天补 0。
    async fn daily(&self, who: Who, scope: &ReportScope) -> anyhow::Result<Cached<Vec<RetentionDay>>> {
        let key = self.cache_key(scope, who, "daily")?;
        let retention = self.retention.clone();
        let scope = scope.clone();
        self.cache
            .get_or_compute(key, async move {
                let found: BTreeMap<NaiveDate, RetentionDay> = retention
                    .daily(who, &scope)
                    .await?
                    .into_iter()
                    .map(|day| (day.date, day))
                    .collect();
                Ok(scope
                    .from
                    .iter_days()
                    .take_while(|date| *date <= scope.to)
                    .map(|date| {
                        found.get(&date).cloned().unwrap_or(RetentionDay {
                            date,
                            new: 0,
                            returning: 0,
                        })
                    })
                    .collect())
            })
            .await
    }

    /// 把按渠道细分的格子拼成表格（按渠道加总）与 17.3（按同期群加总）。
    /// @param from 第一个同期群的周一（格子里 `cohort` 的 0）
    /// @param this_week 本周的周一：最后一行同期群
    fn assemble(cells: &[CohortCell], from: NaiveDate, this_week: NaiveDate) -> RetentionCohorts {
        let last = i32::try_from((this_week - from).num_days() / Self::DAYS_PER_WEEK).unwrap_or_default();
        let people = |cohort: i32, k: i32| -> i64 {
            cells
                .iter()
                .filter(|cell| cell.cohort == cohort && cell.k == k)
                .map(|cell| cell.people)
                .sum()
        };
        let rows = (0..=last)
            .map(|cohort| RetentionCohort {
                week: Self::week_start(from, cohort),
                size: people(cohort, 0),
                // 第 k 周 = 同期群之后第 k 个 7 天；只给已经开始的周（本周还在进行，也给）
                returned: (1..=last - cohort).map(|k| people(cohort, k)).collect(),
            })
            .collect();
        let sizes = cells.iter().filter(|cell| cell.k == 0);
        let total: i64 = sizes.clone().map(|cell| cell.people).sum();
        let safari: i64 = sizes.map(|cell| cell.safari).sum();
        RetentionCohorts {
            rows,
            safari_share: (total > 0).then(|| safari as f64 / total as f64),
            sources: Self::sources(cells, from, last),
        }
    }

    /// 17.3：第 4 周已经过完的同期群（第 4 周在本周之前结束），按首访渠道的人数与第 4 周回来的人数。
    fn sources(cells: &[CohortCell], from: NaiveDate, last: i32) -> Option<RetentionSources> {
        let finished = |cohort: i32| cohort + Self::SOURCE_WEEK < last;
        let oldest = (0..=last).find(|cohort| finished(*cohort))?;
        let newest = (0..=last).rev().find(|cohort| finished(*cohort))?;
        let mut by_channel: BTreeMap<&str, (i64, i64)> = BTreeMap::new();
        for cell in cells.iter().filter(|cell| finished(cell.cohort)) {
            let entry = by_channel.entry(cell.channel.as_str()).or_default();
            if cell.k == 0 {
                entry.0 += cell.people;
            }
            if cell.k == Self::SOURCE_WEEK {
                entry.1 += cell.people;
            }
        }
        let mut rows: Vec<RetentionSourceRow> = by_channel
            .into_iter()
            .map(|(channel, (size, back))| RetentionSourceRow {
                channel: channel.to_owned(),
                size,
                back,
            })
            .collect();
        rows.sort_by(|a, b| b.size.cmp(&a.size).then_with(|| a.channel.cmp(&b.channel)));
        Some(RetentionSources {
            from: Self::week_start(from, oldest),
            to: Self::week_start(from, newest) + Duration::days(Self::DAYS_PER_WEEK - 1),
            rows,
        })
    }

    fn cache_key(&self, scope: &ReportScope, who: Who, part: &'static str) -> anyhow::Result<CacheKey> {
        let params = RetentionCacheParams {
            algorithm: Self::ALGORITHM,
            part,
            who,
            from: scope.from,
            filter: scope.filter.canonical(),
        };
        CacheKey::new(&scope.site_id, CacheReport::Retention, None, &params, scope.to)
    }

    fn week_start(from: NaiveDate, index: i32) -> NaiveDate {
        from + Duration::days(i64::from(index) * Self::DAYS_PER_WEEK)
    }

    /// 这一天所在周的周一。
    fn monday_of(day: NaiveDate) -> NaiveDate {
        day - Duration::days(i64::from(day.weekday().num_days_from_monday()))
    }

    /// 从这一天起的第一个完整周的周一（这天就是周一时是它自己）：残缺的首周人人都是「新来的」，不当同期群。
    fn first_full_week(day: NaiveDate) -> NaiveDate {
        let monday = Self::monday_of(day);
        if monday == day {
            return day;
        }
        monday + Duration::days(Self::DAYS_PER_WEEK)
    }
}
