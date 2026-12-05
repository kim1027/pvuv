use crate::modules::stats::domain::{DailyPoint, TrendDay};

/// 「异常日」规则（设计稿 04 与 14.2 同一条，AdSense 场景：哪天被刷了）：
/// 这一天的非真人占比 ≥ 周期中位数的 2 倍，**且**比中位数高至少 5 个百分点，**且**这一天至少 50 次浏览。
///
/// 三个条件缺一不可：只看倍数，中位数接近 0 时 1% 就成了异常；只看差值，大站的正常波动会天天报警；
/// 不设下限，一天 3 次浏览里 2 次是 bot 也算异常。中位数只取有浏览的日子（没流量的天没有「占比」）。
#[derive(Debug, Clone, Copy, Default)]
pub struct UnusualDayRule;

/// 一个周期按规则判完的结果。
#[derive(Debug, Clone)]
pub struct UnusualDays {
    /// 周期的中位数占比（0–1），14.2 的 USUAL 列。
    pub median_share: f64,
    /// 与输入的天一一对应。
    pub flags: Vec<bool>,
}

impl UnusualDayRule {
    const MIN_RATIO: f64 = 2.0;
    const MIN_POINTS_ABOVE: f64 = 0.05;
    const MIN_PAGEVIEWS: i64 = 50;

    pub fn judge(&self, days: &[DailyPoint]) -> UnusualDays {
        let median_share = Self::median(days.iter().filter_map(Self::share).collect());
        let flags = days
            .iter()
            .map(|day| self.is_unusual(day, median_share))
            .collect();
        UnusualDays { median_share, flags }
    }

    /// 给每一天标上是不是异常日（04 趋势与 14.1 共用）。
    pub fn mark(&self, days: &[DailyPoint], judged: &UnusualDays) -> Vec<TrendDay> {
        days.iter()
            .zip(&judged.flags)
            .map(|(point, unusual)| TrendDay {
                point: point.clone(),
                unusual: *unusual,
            })
            .collect()
    }

    /// 非真人浏览占比；这一天没有浏览时为 `None`。
    pub fn share(day: &DailyPoint) -> Option<f64> {
        let total = day.pageviews + day.excluded_pageviews;
        (total > 0).then(|| day.excluded_pageviews as f64 / total as f64)
    }

    fn is_unusual(&self, day: &DailyPoint, median: f64) -> bool {
        if day.pageviews + day.excluded_pageviews < Self::MIN_PAGEVIEWS {
            return false;
        }
        let Some(share) = Self::share(day) else {
            return false;
        };
        share >= median * Self::MIN_RATIO && share >= median + Self::MIN_POINTS_ABOVE
    }

    fn median(mut shares: Vec<f64>) -> f64 {
        if shares.is_empty() {
            return 0.0;
        }
        shares.sort_by(f64::total_cmp);
        let mid = shares.len() / 2;
        if shares.len() % 2 == 1 {
            return shares[mid];
        }
        (shares[mid - 1] + shares[mid]) / 2.0
    }
}
