use std::collections::HashSet;

use anyhow::Context;
use serde::Serialize;
use tokio::task::JoinSet;

use crate::http::error::ApiError;
use crate::modules::auth::domain::User;
use crate::modules::billing::rule_limit::RuleLimit;
use crate::modules::funnel::domain::{
    Funnel, FunnelBy, FunnelCounts, FunnelDetail, FunnelDraft, FunnelGroupRow, FunnelInput, FunnelNotCounted, FunnelPreview,
    FunnelPreviewInput, FunnelStarter, FunnelStep, FunnelStepStat, FunnelSteps, FunnelTile, FunnelWithin, FunnelsReport,
    FunnelsReportQuery,
};
use crate::modules::funnel::error::FunnelError;
use crate::modules::funnel::funnel_report_repository::{FunnelAudience, FunnelReportRepository};
use crate::modules::funnel::funnel_repository::{FunnelRepository, FunnelSaved};
use crate::modules::goal::goal_report_repository::GoalReportRepository;
use crate::modules::goal::goal_repository::GoalRepository;
use crate::modules::goal::rule::{GoalKind, GoalRule};
use crate::modules::report::filter::{ReportFilter, ReportScope};
use crate::modules::report::report_cache::{CacheKey, CacheReport, Cached, ReportCache};
use crate::modules::report::report_repository::ReportRepository;
use crate::modules::site::service::SiteService;
use crate::modules::stats::domain::EventWindow;

/// 缓存键里的参数（`ReportCache` 把它序列化后哈希）。字段顺序固定，同样的参数得到同样的键。
#[derive(Debug, Serialize)]
struct FunnelCacheParams {
    /// 算法的版本（[`FunnelService::ALGORITHM`]）：改了怎么算，旧结果一律对不上（已结束区间的结果否则会一直被当成够新）。
    algorithm: u32,
    funnel_id: i64,
    /// 定义的版本（`updated_at`）：改过的漏斗对不上旧结果。
    version: i64,
    /// `counts` | `by:<维度>`。
    part: String,
    /// `current` | `previous`：区间相对今天的位置，与 `days` 一起定下是哪一段（区间每天往后挪，同一行跟着重算）。
    period: &'static str,
    days: i64,
    filter: Vec<String>,
}

/// 16 Funnels：漏斗的增删改、M5 预览与 16 整页报表（系统设计 §6.4、§7）。每个接口先校验站点归属（经 `SiteService`）。
///
/// 报表经 `ReportCache` 取：每个漏斗的「本期 / 上一期计数」与选中漏斗的「16.3 分组」各是一块缓存，算不完的那块标「计算中」，
/// 前端只对它轮询。M5 预览固定近 7 天、不分组，不进缓存（系统设计 §6.4）。
#[derive(Debug, Clone)]
pub struct FunnelService {
    sites: SiteService,
    funnels: FunnelRepository,
    reports: FunnelReportRepository,
    cache: ReportCache,
    /// 16a 的起步漏斗：热门页面（11 的查询）与第一个目标。
    pages: ReportRepository,
    goals: GoalRepository,
    /// 16b 的「开头一样的页面」，与 15b 同一个查询。
    goal_reports: GoalReportRepository,
    limit: RuleLimit,
}

impl FunnelService {
    /// M5 预览看近几天（设计稿：「PREVIEW · LAST 7 DAYS · HUMAN VISITORS」）。
    const PREVIEW_DAYS: u32 = 7;
    /// 16a 的起步漏斗从近几天的热门页面里挑。
    const STARTER_DAYS: u32 = 30;
    /// 起步漏斗最多几步：有目标时两页 + 目标，没有时三页（设计稿的样子是 3 步）。
    const STARTER_STEPS: usize = 3;
    const STARTER_NAME_MAX: usize = 64;
    /// 漏斗怎么算的版本，进缓存键。改了 `FunnelReportRepository` 的口径就加一，上线后旧结果自然作废。
    const ALGORITHM: u32 = 1;

    #[allow(clippy::too_many_arguments)]
    pub fn new(
        sites: SiteService,
        funnels: FunnelRepository,
        reports: FunnelReportRepository,
        cache: ReportCache,
        pages: ReportRepository,
        goals: GoalRepository,
        goal_reports: GoalReportRepository,
        limit: RuleLimit,
    ) -> Self {
        Self {
            sites,
            funnels,
            reports,
            cache,
            pages,
            goals,
            goal_reports,
            limit,
        }
    }

    pub async fn list(&self, user: &User, site_id: &str) -> Result<Vec<Funnel>, ApiError> {
        self.sites.require_owned(user, site_id).await?;
        Ok(self.funnels.list(site_id).await?)
    }

    pub async fn create(&self, user: &User, site_id: &str, input: FunnelInput) -> Result<Funnel, ApiError> {
        let draft = FunnelDraft::new(&input)?;
        self.sites.require_owned(user, site_id).await?;
        self.limit.ensure_can_add()?;
        let saved = self.funnels.insert(site_id, &draft).await?;
        Self::saved(saved, &draft)
    }

    /// 改漏斗。版本（`updated_at`）随之变，缓存键对不上旧结果；旧结果一起软删，免得越积越多。
    pub async fn update(&self, user: &User, site_id: &str, funnel_id: &str, input: FunnelInput) -> Result<Funnel, ApiError> {
        let draft = FunnelDraft::new(&input)?;
        self.sites.require_owned(user, site_id).await?;
        let key = Self::funnel_key(funnel_id)?;
        let funnel = Self::saved(self.funnels.update(site_id, key, &draft).await?, &draft)?;
        self.cache.forget(key).await?;
        Ok(funnel)
    }

    pub async fn delete(&self, user: &User, site_id: &str, funnel_id: &str) -> Result<(), ApiError> {
        self.sites.require_owned(user, site_id).await?;
        let key = Self::funnel_key(funnel_id)?;
        if !self.funnels.delete(site_id, key).await? {
            return Err(FunnelError::NotFound.into());
        }
        self.cache.forget(key).await?;
        Ok(())
    }

    /// M5：编辑中的步骤在近 7 天的真人访客，每步一个数（错字在保存前就显出 0，设计稿 M5）。
    pub async fn preview(&self, user: &User, site_id: &str, input: FunnelPreviewInput) -> Result<FunnelPreview, ApiError> {
        let steps = FunnelSteps::validated(&input.steps)?;
        self.sites.require_owned(user, site_id).await?;
        let rules: Vec<GoalRule> = steps.iter().map(FunnelStep::rule).collect();
        let window = EventWindow::last_days(site_id, Self::PREVIEW_DAYS);
        let stats = self.reports.steps(&window, input.within, &rules, FunnelAudience::Human).await?;
        Ok(FunnelPreview {
            steps: stats.into_iter().map(|step| step.visitors).collect(),
        })
    }

    /// 16 整页。没有漏斗时只回起步漏斗（16a）。
    pub async fn report(&self, user: &User, site_id: &str, query: &FunnelsReportQuery) -> Result<FunnelsReport, ApiError> {
        let scope = query.report().scope(site_id)?;
        self.sites.require_owned(user, site_id).await?;
        let funnels = self.funnels.list(site_id).await?;
        let previous = scope.previous();
        let Some(selected) = query
            .funnel_id
            .as_deref()
            .and_then(|id| funnels.iter().find(|funnel| funnel.funnel_id == id))
            .or(funnels.first())
            .cloned()
        else {
            return Ok(FunnelsReport {
                funnels,
                previous_from: previous.from,
                previous_to: previous.to,
                tiles: Vec::new(),
                selected: None,
                starter: self.starter(site_id).await?,
            });
        };
        // 选中漏斗的本期计数就是它那一格的本期计数：只取一次，两处用同一份（同时取两次，一个认领到、一个看到「正在算」，会一处有数一处没有）
        let (tiles, breakdown) = tokio::try_join!(self.tiles(&scope, &funnels), self.breakdown(&scope, &selected, query.by))?;
        let current = tiles
            .iter()
            .zip(&funnels)
            .find(|(_, funnel)| funnel.id == selected.id)
            .map(|((_, counts), _)| counts.clone())
            .unwrap_or(Cached::Computing);
        let detail = self.detail(&scope.site_id, &selected, current, breakdown, query.by).await?;
        Ok(FunnelsReport {
            tiles: tiles.into_iter().map(|(tile, _)| tile).collect(),
            funnels,
            previous_from: previous.from,
            previous_to: previous.to,
            selected: Some(detail),
            starter: None,
        })
    }

    /// 全部格子，各漏斗同时算（每格最多等 `ReportCache` 的 3 秒，不是 3 秒 × 漏斗数）。顺序同 `funnels`。
    /// 请求被取消时 `JoinSet` 会停掉这些任务，但它们各自交给缓存的后台计算不受影响，算完照样写回。
    async fn tiles(&self, scope: &ReportScope, funnels: &[Funnel]) -> anyhow::Result<Vec<(FunnelTile, Cached<FunnelCounts>)>> {
        let mut tasks = JoinSet::new();
        for (index, funnel) in funnels.iter().cloned().enumerate() {
            let service = self.clone();
            let scope = scope.clone();
            tasks.spawn(async move { service.tile(&scope, &funnel).await.map(|tile| (index, tile)) });
        }
        let mut tiles = Vec::with_capacity(funnels.len());
        while let Some(joined) = tasks.join_next().await {
            tiles.push(joined.context("funnel tile task")??);
        }
        tiles.sort_by_key(|(index, _)| *index);
        Ok(tiles.into_iter().map(|(_, tile)| tile).collect())
    }

    /// 一格：本期与上一期的计数（各是一块缓存）。返回本期的那块，给选中漏斗的明细复用。
    async fn tile(&self, scope: &ReportScope, funnel: &Funnel) -> anyhow::Result<(FunnelTile, Cached<FunnelCounts>)> {
        let previous_scope = scope.previous();
        let (current, previous) = tokio::try_join!(
            self.counts(scope, funnel, "current"),
            self.counts(&previous_scope, funnel, "previous"),
        )?;
        let ready = |cached: &Cached<FunnelCounts>| match cached {
            Cached::Ready(counts) => Some((counts.entered(), counts.finished())),
            Cached::Computing => None,
        };
        let now = ready(&current);
        let before = ready(&previous);
        let tile = FunnelTile {
            funnel_id: funnel.funnel_id.clone(),
            computing: now.is_none(),
            entered: now.map(|(entered, _)| entered),
            finished: now.map(|(_, finished)| finished),
            previous_entered: before.map(|(entered, _)| entered),
            previous_finished: before.map(|(_, finished)| finished),
        };
        Ok((tile, current))
    }

    /// 选中漏斗的 16.2 / 16.3，以及 16b 要的「开头一样的页面」（只在有一步没人到达、且那一步是页面时查）。
    async fn detail(
        &self,
        site_id: &str,
        funnel: &Funnel,
        counts: Cached<FunnelCounts>,
        breakdown: Cached<Vec<FunnelGroupRow>>,
        by: FunnelBy,
    ) -> anyhow::Result<FunnelDetail> {
        let (computing, steps, not_counted) = match counts {
            Cached::Ready(counts) => (false, counts.steps, Some(counts.not_counted)),
            Cached::Computing => (true, Vec::new(), None),
        };
        let similar_pages = self.similar_pages(site_id, funnel, &steps).await?;
        let (breakdown_computing, breakdown) = match breakdown {
            Cached::Ready(rows) => (false, rows),
            Cached::Computing => (true, Vec::new()),
        };
        Ok(FunnelDetail {
            funnel_id: funnel.funnel_id.clone(),
            computing,
            steps,
            not_counted,
            dimension: by.dimension().key(),
            breakdown_computing,
            breakdown,
            similar_pages,
        })
    }

    /// 一个区间的计数（真人逐步 + 被排除的首尾），一块缓存。
    async fn counts(&self, scope: &ReportScope, funnel: &Funnel, period: &'static str) -> anyhow::Result<Cached<FunnelCounts>> {
        let key = self.cache_key(scope, funnel, "counts".to_owned(), period)?;
        let reports = self.reports.clone();
        let window = scope.event_window();
        let within = funnel.within;
        let rules = funnel.rules();
        self.cache
            .get_or_compute(key, async move {
                let (human, excluded) = tokio::try_join!(
                    reports.steps(&window, within, &rules, FunnelAudience::Human),
                    reports.steps(&window, within, &rules, FunnelAudience::Excluded),
                )?;
                Ok(FunnelCounts {
                    steps: human,
                    not_counted: FunnelNotCounted {
                        started: excluded.first().map_or(0, |step| step.visitors),
                        finished: excluded.last().map_or(0, |step| step.visitors),
                    },
                })
            })
            .await
    }

    /// 16.3 本期按维度分组，一块缓存（换页签是另一块）。
    async fn breakdown(&self, scope: &ReportScope, funnel: &Funnel, by: FunnelBy) -> anyhow::Result<Cached<Vec<FunnelGroupRow>>> {
        let key = self.cache_key(scope, funnel, format!("by:{}", by.dimension().key()), "current")?;
        let reports = self.reports.clone();
        let scope = scope.clone();
        let within = funnel.within;
        let rules = funnel.rules();
        self.cache
            .get_or_compute(key, async move { reports.groups(&scope, within, &rules, by).await })
            .await
    }

    /// 16b：第一个没人到达的步骤（第 2 步起）是页面时，近 30 天路径开头一样的页面（「A typo in the path is the usual reason」）。
    async fn similar_pages(&self, site_id: &str, funnel: &Funnel, steps: &[FunnelStepStat]) -> anyhow::Result<Vec<String>> {
        let zero = steps.iter().enumerate().skip(1).find(|(_, step)| step.visitors == 0).map(|(index, _)| index);
        let Some(rule) = zero.and_then(|index| funnel.steps.get(index)).map(FunnelStep::rule) else {
            return Ok(Vec::new());
        };
        let Some(prefix) = rule.similar_prefix() else {
            return Ok(Vec::new());
        };
        let pages = self.goal_reports.similar_pages(site_id, &rule, &prefix).await?;
        Ok(pages.into_iter().map(|page| page.path).collect())
    }

    /// 16a：近 30 天真人最常进来的那一页 → 其次常看的页面 → 第一个目标（有的话），去重，凑不出两步就不给。
    async fn starter(&self, site_id: &str) -> anyhow::Result<Option<FunnelStarter>> {
        let scope = ReportScope::last_days(site_id, Self::STARTER_DAYS, ReportFilter::default());
        let (entries, pages, goals) = tokio::try_join!(self.pages.entry_pages(&scope), self.pages.all_pages(&scope), self.goals.list(site_id))?;
        let goal = goals.into_iter().next();
        let page_slots = if goal.is_some() { Self::STARTER_STEPS - 1 } else { Self::STARTER_STEPS };
        let mut steps: Vec<FunnelStep> = Vec::new();
        let mut seen: HashSet<String> = HashSet::new();
        let paths = entries.into_iter().take(1).map(|row| row.path).chain(pages.into_iter().map(|row| row.path));
        for path in paths {
            if steps.len() >= page_slots {
                break;
            }
            if seen.insert(path.clone()) {
                steps.push(FunnelStep {
                    kind: GoalKind::Page,
                    pattern: path,
                });
            }
        }
        if let Some(goal) = &goal {
            let step = FunnelStep::from(goal.rule());
            // 页面目标恰好是热门页之一时不重复放
            if !(step.kind == GoalKind::Page && seen.contains(&step.pattern)) {
                steps.push(step);
            }
        }
        if steps.len() < FunnelSteps::MIN {
            return Ok(None);
        }
        let name = match &goal {
            Some(goal) => format!("Path to {}", goal.name),
            None => "Top pages".to_owned(),
        };
        Ok(Some(FunnelStarter {
            name: name.chars().take(Self::STARTER_NAME_MAX).collect(),
            goal_name: goal.map(|goal| goal.name),
            // 设计稿的起步漏斗是「7 天内」：读完介绍、隔几天再回来买，是最常见的路
            within: FunnelWithin::SevenDays,
            steps,
        }))
    }

    fn cache_key(&self, scope: &ReportScope, funnel: &Funnel, part: String, period: &'static str) -> anyhow::Result<CacheKey> {
        let params = FunnelCacheParams {
            algorithm: Self::ALGORITHM,
            funnel_id: funnel.id,
            version: funnel.version,
            part,
            period,
            days: (scope.to - scope.from).num_days() + 1,
            filter: scope.filter.canonical(),
        };
        CacheKey::new(&scope.site_id, CacheReport::Funnel, Some(funnel.id), &params, scope.to)
    }

    fn saved(saved: FunnelSaved, draft: &FunnelDraft) -> Result<Funnel, ApiError> {
        match saved {
            FunnelSaved::Saved(funnel) => Ok(funnel),
            FunnelSaved::NameTaken => Err(FunnelError::NameTaken(draft.name.clone()).into()),
            FunnelSaved::NotFound => Err(FunnelError::NotFound.into()),
        }
    }

    /// 路径里的 `funnel_id` → 主键。不是数字就当不存在（对用户来说就是「没有这个漏斗」）。
    fn funnel_key(funnel_id: &str) -> Result<i64, ApiError> {
        funnel_id.parse().map_err(|_| FunnelError::NotFound.into())
    }
}
