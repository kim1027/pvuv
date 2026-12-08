use std::collections::{HashMap, HashSet};
use std::hash::Hash;

use crate::modules::report::domain::{
    ImprovePageRow, PageVisitorsRow, PeriodChange, SearchEntryRow, SectionCountRow, SectionRow, SiteEngagement,
};

/// 两期对比与「待优化」的规则（2026-12-08 设计稿 04 What changed · 11.1 页签 · 11e / 04i；用户「确认」，Notes OPEN 38 按稿用固定门槛）。
///
/// 纯计算，查询在 `ReportRepository`：04 与 11 用同一套门槛与排序，所以 04 What changed 列出的页面就是 11.1 Growing / Declining 的前几行。
///
/// 已知的边界：两期各只取按访客排的前 `ReportRepository::COMPARE_LIMIT` 页（来源站点同）再合起来比。一个页面在两期都排在 1000 名之外
/// 却仍有 20 个访客的，只有页面极多的大站才会碰到，这时它不会出现在 Growing / Declining 里。
#[derive(Debug, Clone, Copy, Default)]
pub struct PageInsights;

impl PageInsights {
    /// 一个页面 / 来源站点在本期或上期至少要有多少真人访客，才参与涨跌排名（设计稿：20）。
    /// 少了会让「2 → 6」这种噪声挤到前面，也是 04i / 11e「数太少，比不了」的分界。
    pub const MIN_VISITORS: i64 = 20;
    /// To improve 的门槛：至少 30 次搜索访问（与报表 FEW VISITS 的 30 同一个数：样本再小，跳出率就没有意义）。
    pub const MIN_SEARCH_VISITS: i64 = 30;
    /// 跳出率比全站高出这么多（15 个百分点）算「高」。
    const BOUNCE_MARGIN: f64 = 0.15;
    /// 可见时长不到全站的这个比例（一半）算「短」。
    const VISIBLE_RATIO: f64 = 0.5;
    /// 11.1 每个页签、11.5 的行数（与别的报表表格一样 Top 20）。
    pub const TAB_ROWS: usize = 20;
    /// 04 What changed 每一列几行（设计稿 5）。
    pub const MOVER_ROWS: usize = 5;
    /// 04 Search landing pages 几行（设计稿 5）。
    pub const SEARCH_PAGE_ROWS: u64 = 5;
    /// New 先挑多少个上一周期排名里没有的候选，再去上一周期逐个确认真没人看（确认后留 [`Self::TAB_ROWS`] 个）。
    pub const NEW_CANDIDATES: usize = 40;

    /// 两期按键合起来：本期有的在前（保持本期的顺序），只在上期有的接在后面。
    pub fn pair<K: Ord + Hash + Clone>(
        current: impl IntoIterator<Item = (K, i64)>,
        previous: impl IntoIterator<Item = (K, i64)>,
    ) -> Vec<PeriodChange<K>> {
        let mut before: HashMap<K, i64> = previous.into_iter().collect();
        let mut changes: Vec<PeriodChange<K>> = current
            .into_iter()
            .map(|(key, now)| {
                let previous = before.remove(&key).unwrap_or(0);
                PeriodChange { key, current: now, previous }
            })
            .collect();
        let mut gone: Vec<PeriodChange<K>> = before
            .into_iter()
            .map(|(key, previous)| PeriodChange { key, current: 0, previous })
            .collect();
        // HashMap 的顺序不定；按上期人数排好，结果才稳定
        gone.sort_by(|a, b| b.previous.cmp(&a.previous).then_with(|| a.key.cmp(&b.key)));
        changes.extend(gone);
        changes
    }

    /// 有没有任何一行达到门槛（为 false 时画 04i / 11e，而不是「没有变化」）。
    pub fn comparable<K>(changes: &[PeriodChange<K>]) -> bool {
        changes.iter().any(Self::eligible)
    }

    /// 涨得最多的：按增加的人数（不按 %：2 → 6 不该排在 1,500 → 1,800 前面），同数按键。
    pub fn gaining<K: Ord + Clone>(changes: &[PeriodChange<K>], rows: usize) -> Vec<PeriodChange<K>> {
        Self::ranked(changes, rows, |change| change.current > change.previous)
    }

    /// 跌得最多的：按减少的人数。
    pub fn losing<K: Ord + Clone>(changes: &[PeriodChange<K>], rows: usize) -> Vec<PeriodChange<K>> {
        Self::ranked(changes, rows, |change| change.current < change.previous)
    }

    /// New 的候选：本期有人、上期排名里没有的页面，保持本期按访客的顺序。
    /// 上期只取了前 1000 页，候选还要经 `ReportRepository::seen_paths` 确认上期真没人看。
    pub fn new_candidates(current: &[PageVisitorsRow], previous: &[PageVisitorsRow]) -> Vec<String> {
        let before: HashSet<&str> = previous.iter().map(|row| row.path.as_str()).collect();
        current
            .iter()
            .filter(|row| row.visitors > 0 && !before.contains(row.path.as_str()))
            .take(Self::NEW_CANDIDATES)
            .map(|row| row.path.clone())
            .collect()
    }

    /// To improve 有没有页面够格比（为 false 时画 11e）。
    pub fn search_comparable(entries: &[SearchEntryRow]) -> bool {
        entries.iter().any(|row| row.visits >= Self::MIN_SEARCH_VISITS)
    }

    /// To improve：30 次以上搜索访问、且搜索访问的跳出率比全站高 15 个百分点以上或可见时长不到全站一半的页面，按搜索访问数。
    /// 全站没有跳出率（一次访问都没有）或没有可见时长（还没有离开事件）时，那一条就不判。
    pub fn to_improve(entries: &[SearchEntryRow], site: &SiteEngagement) -> Vec<ImprovePageRow> {
        let site_bounce = Self::ratio(site.bounces, site.entries);
        entries
            .iter()
            .filter(|row| row.visits >= Self::MIN_SEARCH_VISITS)
            .filter_map(|row| {
                let high_bounce = site_bounce
                    .zip(Self::ratio(row.bounces, row.visits))
                    .is_some_and(|(site, page)| page >= site + Self::BOUNCE_MARGIN);
                let short_visible = site
                    .avg_visible_ms
                    .zip(row.avg_visible_ms)
                    .is_some_and(|(site, page)| (page as f64) < site as f64 * Self::VISIBLE_RATIO);
                if !high_bounce && !short_visible {
                    return None;
                }
                Some(ImprovePageRow {
                    path: row.path.clone(),
                    search_visits: row.visits,
                    bounces: row.bounces,
                    avg_visible_ms: row.avg_visible_ms,
                    high_bounce,
                    short_visible,
                })
            })
            .take(Self::TAB_ROWS)
            .collect()
    }

    /// 11.5：本期的目录配上上期的访客（上期没有记 0）。
    pub fn sections(current: Vec<SectionCountRow>, previous: &[SectionCountRow]) -> Vec<SectionRow> {
        let before: HashMap<&str, i64> = previous.iter().map(|row| (row.section.as_str(), row.visitors)).collect();
        current
            .into_iter()
            .map(|row| SectionRow {
                previous_visitors: before.get(row.section.as_str()).copied().unwrap_or(0),
                section: row.section,
                visitors: row.visitors,
                pages: row.pages,
                folder: row.folder,
            })
            .collect()
    }

    fn eligible<K>(change: &PeriodChange<K>) -> bool {
        change.current.max(change.previous) >= Self::MIN_VISITORS
    }

    fn ranked<K: Ord + Clone>(
        changes: &[PeriodChange<K>],
        rows: usize,
        keep: impl Fn(&PeriodChange<K>) -> bool,
    ) -> Vec<PeriodChange<K>> {
        let mut picked: Vec<PeriodChange<K>> = changes
            .iter()
            .filter(|change| Self::eligible(change) && keep(change))
            .cloned()
            .collect();
        let moved = |change: &PeriodChange<K>| (change.current - change.previous).abs();
        picked.sort_by(|a, b| moved(b).cmp(&moved(a)).then_with(|| a.key.cmp(&b.key)));
        picked.truncate(rows);
        picked
    }

    fn ratio(part: i64, whole: i64) -> Option<f64> {
        (whole > 0).then(|| part as f64 / whole as f64)
    }
}
