use std::collections::HashMap;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::billing::free_beta::FreeBeta;
use crate::modules::goal::domain::{
    Goal, GoalChanges, GoalCountRow, GoalDay, GoalDayRow, GoalDetail, GoalDraft, GoalInput, GoalNetworkRow, GoalSignalRow, GoalTile,
    GoalsReport, GoalsReportQuery, NotCountedRow, SeenEvent, SeenEventsQuery, SeenPage, SeenPagesQuery, TopNetwork,
};
use crate::modules::goal::error::GoalError;
use crate::modules::goal::goal_report_repository::GoalReportRepository;
use crate::modules::goal::goal_repository::{GoalRepository, GoalSaved};
use crate::modules::goal::rule::{GoalKind, GoalRule};
use crate::modules::report::filter::ReportScope;
use crate::modules::report::report_repository::ReportRepository;
use crate::modules::site::service::SiteService;
use crate::modules::stats::breakdown::BreakdownAssembler;
use crate::modules::stats::domain::{EventWindow, SignalCountRow, StatsQuery};

/// 15 Goals：目标的增删改与 15 整页报表（系统设计 §6.3、§7）。每个接口先校验站点归属（经 `SiteService`）。
#[derive(Debug, Clone)]
pub struct GoalService {
    sites: SiteService,
    goals: GoalRepository,
    reports: GoalReportRepository,
    report_totals: ReportRepository,
    free_beta: FreeBeta,
    /// 15.4 的信号位与位名，与 14 同一份（`BotFlags`）。
    signals: BreakdownAssembler,
}

impl GoalService {
    /// M4a 预览、M4 的事件列表看近几天（设计稿：「Events your site sent in the last 7 days」）。
    const SEEN_DAYS: u32 = 7;

    pub fn new(
        sites: SiteService,
        goals: GoalRepository,
        reports: GoalReportRepository,
        report_totals: ReportRepository,
        free_beta: FreeBeta,
    ) -> Self {
        Self {
            sites,
            goals,
            reports,
            report_totals,
            free_beta,
            signals: BreakdownAssembler::default(),
        }
    }

    pub async fn list(&self, user: &User, site_id: &str) -> Result<Vec<Goal>, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        Ok(self.goals.list(site_id).await?)
    }

    pub async fn create(&self, user: &User, site_id: &str, input: GoalInput) -> Result<Goal, ApiError> {
        let draft = GoalDraft::new(&input.name, input.kind, &input.pattern, input.revenue, input.currency.as_deref())?;
        self.sites.require_owned(user, site_id).await?;
        self.ensure_within_limit()?;
        let saved = self.goals.insert(site_id, &draft).await?;
        Self::saved(saved, &draft)
    }

    /// 改目标。类型取自原目标（请求体里没有 `kind`），规则按原类型校验。
    pub async fn update(&self, user: &User, site_id: &str, goal_id: &str, changes: GoalChanges) -> Result<Goal, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        let current = self.find(site_id, goal_id).await?;
        let draft = GoalDraft::new(&changes.name, current.kind, &changes.pattern, changes.revenue, changes.currency.as_deref())?;
        let saved = self.goals.update(site_id, Self::goal_key(goal_id)?, &draft).await?;
        Self::saved(saved, &draft)
    }

    pub async fn delete(&self, user: &User, site_id: &str, goal_id: &str) -> Result<(), ApiError> {
        self.sites.require_owned(user, site_id).await?;
        if !self.goals.delete(site_id, Self::goal_key(goal_id)?).await? {
            return Err(GoalError::NotFound.into());
        }
        Ok(())
    }

    /// M4 的事件列表（近 7 天，或 `period_days`）。
    pub async fn seen_events(&self, user: &User, site_id: &str, query: &SeenEventsQuery) -> Result<Vec<SeenEvent>, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        let days = query.period_days.unwrap_or(Self::SEEN_DAYS);
        let days = StatsQuery { period_days: Some(days) }.days();
        Ok(self.reports.seen_events(&EventWindow::last_days(site_id, days)).await?)
    }

    /// M4a：近 7 天匹配这个通配的页面。
    pub async fn seen_pages(&self, user: &User, site_id: &str, query: &SeenPagesQuery) -> Result<Vec<SeenPage>, ApiError> {
        let rule = GoalRule::normalized(GoalKind::Page, &query.pattern)?;
        self.sites.require_owned(user, site_id).await?;
        let window = EventWindow::last_days(site_id, Self::SEEN_DAYS);
        Ok(self.reports.seen_pages(&window, &rule).await?)
    }

    /// 15 整页。没有目标时只回站点发过的事件（15a）。
    pub async fn report(&self, user: &User, site_id: &str, query: &GoalsReportQuery) -> Result<GoalsReport, ApiError> {
        let scope = query.report().scope(site_id)?;
        self.sites.require_owned(user, site_id).await?;
        let goals = self.goals.list(site_id).await?;
        let seen_window = EventWindow {
            sessions: None,
            ..scope.event_window()
        };
        let (totals, counts, seen_events) = tokio::try_join!(
            self.report_totals.totals(&scope),
            self.reports.counts(&scope, &goals),
            self.reports.seen_events(&seen_window),
        )?;
        let selected_goal = query
            .goal_id
            .as_deref()
            .and_then(|id| goals.iter().find(|goal| goal.goal_id == id))
            .or(goals.first());
        let counts: HashMap<String, GoalCountRow> = counts.into_iter().map(|row| (row.goal_id.clone(), row)).collect();
        let (selected, not_counted) = tokio::try_join!(
            self.detail(&scope, query, selected_goal, &counts),
            self.not_counted(&scope, &goals, &counts),
        )?;
        Ok(GoalsReport {
            tiles: goals.iter().map(|goal| Self::tile(goal, counts.get(&goal.goal_id))).collect(),
            goals,
            visitors: totals.visitors,
            selected,
            not_counted,
            seen_events,
        })
    }

    /// 选中目标的 15.2 / 15.3，以及 15b 要的「最近一次」「相近页面」（只在本周期一次都没转化时查）。
    async fn detail(
        &self,
        scope: &ReportScope,
        query: &GoalsReportQuery,
        goal: Option<&Goal>,
        counts: &HashMap<String, GoalCountRow>,
    ) -> anyhow::Result<Option<GoalDetail>> {
        let Some(goal) = goal else {
            return Ok(None);
        };
        let rule = goal.rule();
        let converted = counts.get(&goal.goal_id).is_some_and(|row| row.conversions > 0);
        let (daily, breakdown, last_converted_at, similar_pages) = tokio::try_join!(
            self.reports.daily(scope, goal),
            self.reports.breakdown(scope, goal, query.by, query.credit),
            async {
                if converted {
                    return Ok(None);
                }
                self.reports.last_conversion(&scope.site_id, &rule).await
            },
            async {
                let Some(prefix) = rule.similar_prefix().filter(|_| !converted) else {
                    return Ok(Vec::new());
                };
                self.reports.similar_pages(&scope.site_id, &rule, &prefix).await
            },
        )?;
        Ok(Some(GoalDetail {
            goal_id: goal.goal_id.clone(),
            daily: Self::align_days(daily),
            dimension: query.by.dimension().key(),
            breakdown,
            last_converted_at,
            similar_pages: similar_pages.into_iter().map(|page| page.path).collect(),
        }))
    }

    /// 15.4：有被排除事件的目标，配上最常见的原因与网络。原因 / 网络两条查询只带这些目标。
    async fn not_counted(
        &self,
        scope: &ReportScope,
        goals: &[Goal],
        counts: &HashMap<String, GoalCountRow>,
    ) -> anyhow::Result<Vec<NotCountedRow>> {
        let flagged: Vec<&Goal> = goals
            .iter()
            .filter(|goal| counts.get(&goal.goal_id).is_some_and(|row| row.not_counted > 0))
            .collect();
        if flagged.is_empty() {
            return Ok(Vec::new());
        }
        let bits = self.signals.signal_bits();
        let (signals, networks) = tokio::try_join!(
            self.reports.signals(scope, &flagged, &bits),
            self.reports.networks(scope, &flagged),
        )?;
        let mut reasons = self.top_reasons(signals);
        let mut top_networks = Self::top_networks(networks);
        Ok(flagged
            .into_iter()
            .filter_map(|goal| {
                let row = counts.get(&goal.goal_id)?;
                Some(NotCountedRow {
                    goal_id: goal.goal_id.clone(),
                    not_counted: row.not_counted,
                    all_events: row.all_events,
                    top_reason: reasons.remove(&goal.goal_id),
                    top_network: top_networks.remove(&goal.goal_id),
                })
            })
            .collect())
    }

    /// 每个目标命中最多的信号位 → 信号键。位名与排序交给 `BreakdownAssembler::signals`（与 14 同一套），取第一个。
    fn top_reasons(&self, rows: Vec<GoalSignalRow>) -> HashMap<String, String> {
        let mut by_goal: HashMap<String, Vec<SignalCountRow>> = HashMap::new();
        for row in rows {
            by_goal.entry(row.goal_id).or_default().push(SignalCountRow {
                bit: row.bit,
                // 字段名沿用 14 的「浏览量」，这里装的是目标事件条数；排序只看总数，单位不影响结果
                bot_pageviews: row.bot_events,
                suspect_pageviews: row.suspect_events,
            });
        }
        by_goal
            .into_iter()
            .filter_map(|(goal_id, rows)| {
                let top = self.signals.signals(rows).into_iter().next()?;
                Some((goal_id, top.signal))
            })
            .collect()
    }

    /// 每个目标被排除事件最多的网络；同票取 AS 号小的，结果稳定。
    fn top_networks(rows: Vec<GoalNetworkRow>) -> HashMap<String, TopNetwork> {
        let mut best: HashMap<String, GoalNetworkRow> = HashMap::new();
        for row in rows {
            let replace = best
                .get(&row.goal_id)
                .is_none_or(|current| (row.events, std::cmp::Reverse(row.asn)) > (current.events, std::cmp::Reverse(current.asn)));
            if replace {
                best.insert(row.goal_id.clone(), row);
            }
        }
        best.into_iter()
            .map(|(goal_id, row)| {
                (
                    goal_id,
                    TopNetwork {
                        asn: row.asn,
                        as_organization: row.as_organization,
                    },
                )
            })
            .collect()
    }

    /// 「上一周期 + 本周期」的连续日子 → 本周期每天配上上一周期同位置的那天（仓储层已补齐、升序，长度是两期天数之和）。
    fn align_days(rows: Vec<GoalDayRow>) -> Vec<GoalDay> {
        let half = rows.len() / 2;
        let (previous, current) = rows.split_at(half);
        current
            .iter()
            .zip(previous)
            .map(|(day, before)| GoalDay {
                date: day.date,
                conversions: day.conversions,
                converters: day.converters,
                visitors: day.visitors,
                previous_date: before.date,
                previous_conversions: before.conversions,
            })
            .collect()
    }

    fn tile(goal: &Goal, counts: Option<&GoalCountRow>) -> GoalTile {
        let Some(row) = counts else {
            return GoalTile {
                goal_id: goal.goal_id.clone(),
                conversions: 0,
                converters: 0,
                previous_conversions: 0,
                revenue: None,
                previous_revenue: None,
            };
        };
        GoalTile {
            goal_id: goal.goal_id.clone(),
            conversions: row.conversions,
            converters: row.converters,
            previous_conversions: row.previous_conversions,
            revenue: row.revenue,
            previous_revenue: row.previous_revenue,
        }
    }

    async fn find(&self, site_id: &str, goal_id: &str) -> Result<Goal, ApiError> {
        let goal = self.goals.find(site_id, Self::goal_key(goal_id)?).await?;
        goal.ok_or_else(|| GoalError::NotFound.into())
    }

    /// 目标数量的检查点（系统设计 §7）。内测期间不限（用户 2026-12-04「3 内测期间不限」）；
    /// 内测后限不限、限多少还没定（「1 内测后再定」），定了在这里按套餐数一下，现在一律放行。
    fn ensure_within_limit(&self) -> Result<(), ApiError> {
        if self.free_beta.is_on() {
            return Ok(());
        }
        Ok(())
    }

    fn saved(saved: GoalSaved, draft: &GoalDraft) -> Result<Goal, ApiError> {
        match saved {
            GoalSaved::Saved(goal) => Ok(goal),
            GoalSaved::NameTaken => Err(GoalError::NameTaken(draft.name.clone()).into()),
            GoalSaved::NotFound => Err(GoalError::NotFound.into()),
        }
    }

    /// 路径里的 `goal_id` → 主键。不是数字就当不存在（不回 400：对用户来说就是「没有这个目标」）。
    fn goal_key(goal_id: &str) -> Result<i64, ApiError> {
        goal_id.parse().map_err(|_| GoalError::NotFound.into())
    }
}
