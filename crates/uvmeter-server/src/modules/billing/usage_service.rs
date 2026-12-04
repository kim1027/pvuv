use std::collections::HashMap;

use chrono::{Datelike, Months, NaiveDate, Utc};

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::billing::domain::{MonthUsage, SiteUsage, UsageView};
use crate::modules::site::service::SiteService;
use crate::modules::stats::stats_repository::StatsRepository;

/// 账号的用量：Plan & usage 页与侧栏套餐块的数字（设计稿 10 / 10j）。
///
/// 只读、只报数，不判断超没超：「超了怎样」随套餐与内测开关变（内测期间一律不拦），那是概览与 Phase 4 执行的事，
/// 前端拿 `GET /api/billing/subscription` 的 `plan` 与这里的数字自己算百分比。
#[derive(Debug, Clone)]
pub struct UsageService {
    sites: SiteService,
    stats: StatsRepository,
}

impl UsageService {
    /// 「LAST 6 MONTHS」的月数（含本月），与设计稿一致。
    const HISTORY_MONTHS: u32 = 6;

    pub fn new(sites: SiteService, stats: StatsRepository) -> Self {
        Self { sites, stats }
    }

    /// `GET /api/billing/usage`
    pub async fn usage(&self, user: &User) -> Result<UsageView, ApiError> {
        let month = Self::month_of(Utc::now().date_naive());
        let first = month - Months::new(Self::HISTORY_MONTHS - 1);
        let sites = self.sites.list(user).await?;
        let site_ids: Vec<String> = sites.iter().map(|site| site.site_id.clone()).collect();
        let rows = if site_ids.is_empty() {
            Vec::new()
        } else {
            let since = first.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc();
            self.stats.monthly_pageviews(&site_ids, since).await?
        };

        let mut by_month: HashMap<NaiveDate, i64> = HashMap::new();
        let mut this_month_by_site: HashMap<&str, i64> = HashMap::new();
        let mut excluded_pageviews = 0;
        for row in &rows {
            *by_month.entry(row.month).or_default() += row.pageviews;
            if row.month != month {
                continue;
            }
            *this_month_by_site.entry(row.site_id.as_str()).or_default() += row.pageviews;
            excluded_pageviews += row.excluded_pageviews;
        }

        let mut site_rows: Vec<SiteUsage> = sites
            .iter()
            .map(|site| SiteUsage {
                site_id: site.site_id.clone(),
                name: site.name.clone(),
                pageviews: this_month_by_site.get(site.site_id.as_str()).copied().unwrap_or(0),
            })
            .collect();
        site_rows.sort_by_key(|row| std::cmp::Reverse(row.pageviews));

        let history = (0..Self::HISTORY_MONTHS)
            .map(|offset| first + Months::new(offset))
            .map(|month| MonthUsage {
                month,
                pageviews: by_month.get(&month).copied().unwrap_or(0),
            })
            .collect();

        Ok(UsageView {
            month,
            pageviews: by_month.get(&month).copied().unwrap_or(0),
            excluded_pageviews,
            sites: site_rows,
            history,
        })
    }

    /// 某天所在月的 1 日。
    fn month_of(day: NaiveDate) -> NaiveDate {
        day.with_day(1).unwrap_or(day)
    }
}
