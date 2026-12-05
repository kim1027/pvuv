use std::collections::BTreeMap;

use anyhow::Context;
use sea_orm::DatabaseConnection;
use sea_orm::sea_query::{Alias, Condition, Expr, ExprTrait, Func, IntoColumnRef, JoinType, Order, Query, SelectStatement};

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::infra::sql::SqlQuery;
use crate::modules::funnel::domain::{FunnelBy, FunnelGroupRow, FunnelGroupStepRow, FunnelStepRow, FunnelStepStat, FunnelWithin};
use crate::modules::goal::goal_report_repository::GoalReportRepository;
use crate::modules::goal::rule::GoalRule;
use crate::modules::report::filter::ReportScope;
use crate::modules::stats::domain::EventWindow;

/// 数哪一类访客走漏斗：真人（16 的所有数字），或被排除的 bot / suspect（16.2 末尾那句）。判定条件与目标同一份。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FunnelAudience {
    Human,
    Excluded,
}

impl FunnelAudience {
    fn condition(self) -> Expr {
        match self {
            Self::Human => GoalReportRepository::is_clean(),
            Self::Excluded => GoalReportRepository::is_bot_or_suspect(),
        }
    }
}

/// 一个漏斗的逐步 CTE（系统设计 §6.4）：`s1` 是区间里每个单位第一次走第 1 步的时刻，`s{i}` 是 `s{i-1}` 之后
/// （同一次访问 / 第 1 步 7 天内）第一次走第 i 步的时刻。每层四列：`session_id`（第 1 步所在的访问，16.3 按它分组）、
/// `visitor_id`、`t1`（第 1 步的时刻，7 天窗口从它算）、`t`（这一步的时刻）；第 2 层起多一列 `prev_t`（上一步的时刻，算中位耗时）。
///
/// - 单位：同一次访问的漏斗按访问走（每次访问各走各的），7 天的按访客走；最后都数**去重的访客**（设计稿：「human visitors,
///   one browser = one visitor, each counted once per step」）。系统设计 §6.4 写的是「真人访问」为单位，界面上说的都是访客，按界面（§15）。
/// - 每一步取上一步之后**最早**的一次：越早，后面的步骤越有机会落在窗口里，走得最远的那条路一定被数到。
/// - 筛选（W3）只落在第 1 步上：后面的步骤可能在另一次访问里（7 天漏斗），筛的是「从哪儿进来的人」。
/// - 后面的步骤也不越过区间的最后一天：区间之外的事还没发生（含今天）或不属于这段（过去的区间），数字才与区间对得上。
/// - 16.3 分组时（`grouped`），第 1 步按「值 × 单位」各取最早一次：一个访客从 Search 进来过、也从 Direct 进来过，两行里都有他。
///   这样某一行的数恰好等于「加上这个值的筛选」后的漏斗（点一行加筛选，数字对得上）；只按他最早那次访问归一行就对不上了。
struct FunnelChain<'a> {
    window: &'a EventWindow,
    within: FunnelWithin,
    rules: &'a [GoalRule],
    audience: FunnelAudience,
    /// 每层多一列 `grp`（第 1 步所在访问上的值，取自名为 `dims` 的 CTE：`d_session`、`grp` 两列）。
    grouped: bool,
}

impl FunnelChain<'_> {
    /// 分组值所在的 CTE（由 `FunnelReportRepository::groups` 放在 WITH 的最前面）。
    const DIMS: &'static str = "dims";

    /// 第 `step` 层（从 1 起）的 CTE 名。
    fn name(step: usize) -> String {
        format!("s{step}")
    }

    fn ctes(&self) -> Vec<(String, SelectStatement)> {
        (1..=self.rules.len())
            .map(|step| {
                let query = if step == 1 { self.first() } else { self.next(step) };
                (Self::name(step), query)
            })
            .collect()
    }

    /// `s1`：`DISTINCT ON ([grp,] 单位) … ORDER BY [grp,] 单位, ts`，即每个单位（分组时每个值 × 单位）最早的一次第 1 步。
    /// 分组时连 `dims`：它的列名特意不叫 `session_id`，窗口条件（`EventWindow::events`）里不带表名的 `session_id` 才不会有歧义。
    fn first(&self) -> SelectStatement {
        let unit = match self.within {
            FunnelWithin::Visit => Ev::SessionId,
            FunnelWithin::SevenDays => Ev::VisitorId,
        };
        let mut query = Query::select();
        query
            .columns([Ev::SessionId, Ev::VisitorId])
            .expr_as(Expr::col(Ev::Ts), "t1")
            .expr_as(Expr::col(Ev::Ts), "t")
            .from(Events)
            .cond_where(
                Condition::all()
                    .add(self.window.events())
                    .add(self.rules[0].condition())
                    .add(self.audience.condition()),
            );
        if self.grouped {
            query
                .distinct_on([("d", "grp").into_column_ref(), unit.into_column_ref()])
                .expr_as(Expr::col(("d", "grp")), "grp")
                .join_as(
                    JoinType::InnerJoin,
                    Alias::new(Self::DIMS),
                    "d",
                    Expr::col(("d", "d_session")).equals((Events, Ev::SessionId)),
                )
                .order_by(("d", "grp"), Order::Asc);
        } else {
            query.distinct_on([unit]);
        }
        query.order_by(unit, Order::Asc).order_by(Ev::Ts, Order::Asc).to_owned()
    }

    /// `s{step}`：上一层每个单位，在它之后第一次命中这一步的事件。事件表不起别名：`Events::alive()` 带的是表名限定的列。
    /// 规则（`GoalRule::condition`）与判定条件里的列不带表名，上一层（`p`）里没有同名列，解析到事件表。
    fn next(&self, step: usize) -> SelectStatement {
        let prev = || Expr::col(("p", "t"));
        let ts = || Expr::col((Events, Ev::Ts));
        let on = Condition::all()
            .add(Expr::col((Events, Ev::SiteId)).eq(self.window.site_id.as_str()))
            .add(Events::alive())
            // 区间两头都写上：落在分区裁剪与 (site_id, event, ts) 索引上
            .add(ts().gte(self.window.start()))
            .add(ts().lt(self.window.end()))
            .add(ts().gt(prev()))
            .add(self.audience.condition())
            .add(self.rules[step - 1].condition())
            .add(self.same_unit());
        let mut query = Query::select();
        query
            .expr_as(Expr::col(("p", "session_id")), "session_id")
            .expr_as(Expr::col(("p", "visitor_id")), "visitor_id")
            .expr_as(Expr::col(("p", "t1")), "t1")
            .expr_as(Func::min(ts()), "t")
            .expr_as(prev(), "prev_t")
            .from_as(Alias::new(Self::name(step - 1)), "p")
            .join(JoinType::InnerJoin, Events, on)
            .group_by_col(("p", "session_id"))
            .group_by_col(("p", "visitor_id"))
            .group_by_col(("p", "t1"))
            .group_by_col(("p", "t"));
        if self.grouped {
            query.expr_as(Expr::col(("p", "grp")), "grp").group_by_col(("p", "grp"));
        }
        query.to_owned()
    }

    /// 同一次访问：同一个 `session_id`；7 天：同一个访客、不晚于第 1 步 7 天。
    fn same_unit(&self) -> Condition {
        match self.within {
            FunnelWithin::Visit => Condition::all().add(Expr::col((Events, Ev::SessionId)).equals(("p", "session_id"))),
            FunnelWithin::SevenDays => Condition::all()
                .add(Expr::col((Events, Ev::VisitorId)).equals(("p", "visitor_id")))
                .add(Expr::col((Events, Ev::Ts)).lte(Expr::col(("p", "t1")).add(Expr::val("7 days").cast_as("interval")))),
        }
    }
}

/// 16 Funnels 的查询（系统设计 §6.4）。结果不在这里缓存：`FunnelService` 经 `ReportCache` 调用，算得久的转到后台。
#[derive(Debug, Clone)]
pub struct FunnelReportRepository {
    db: DatabaseConnection,
}

impl FunnelReportRepository {
    /// 16.3 列几个值（与 11–15 的表一样 Top 20，按走进来的人数）。
    const TOP_LIMIT: usize = 20;

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    /// 每一步的去重访客与从上一步过来的中位秒数（16.2、16.1、M5 预览）。一步都没有时为空。
    pub async fn steps(
        &self,
        window: &EventWindow,
        within: FunnelWithin,
        rules: &[GoalRule],
        audience: FunnelAudience,
    ) -> anyhow::Result<Vec<FunnelStepStat>> {
        let chain = FunnelChain {
            window,
            within,
            rules,
            audience,
            grouped: false,
        };
        let branches = (1..=rules.len()).map(|step| {
            Query::select()
                .expr_as(Expr::val(Self::step_number(step)), "step")
                .expr_as(Func::count_distinct(Expr::col("visitor_id")), "visitors")
                .expr_as(Self::median_seconds(step), "median_seconds")
                .from(Alias::new(FunnelChain::name(step)))
                .to_owned()
        });
        let Some(query) = SqlQuery::union_all(branches) else {
            return Ok(Vec::new());
        };
        let query = query.with(SqlQuery::ctes(chain.ctes()));
        let mut rows: Vec<FunnelStepRow> = SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("funnel steps for {}", window.site_id))?;
        // UNION ALL 不保证各段的先后
        rows.sort_by_key(|row| row.step);
        Ok(rows
            .into_iter()
            .map(|row| FunnelStepStat {
                visitors: row.visitors,
                median_seconds: row.median_seconds,
            })
            .collect())
    }

    /// 16.3：按第 1 步所在访问上的值，每一步的真人访客。走进来的人最多的 20 个值。
    pub async fn groups(
        &self,
        scope: &ReportScope,
        within: FunnelWithin,
        rules: &[GoalRule],
        by: FunnelBy,
    ) -> anyhow::Result<Vec<FunnelGroupRow>> {
        let Some(value) = by.dimension().expr() else {
            return Ok(Vec::new());
        };
        let window = scope.event_window();
        let chain = FunnelChain {
            window: &window,
            within,
            rules,
            audience: FunnelAudience::Human,
            grouped: true,
        };
        // 范围里（带同一组筛选）每次访问上的值；第 1 步的事件按 session_id 连过来
        let dims = Query::select()
            .expr_as(Expr::col(Vi::SessionId), "d_session")
            .expr_as(value, "grp")
            .from(Visits)
            .cond_where(scope.visits())
            .to_owned();
        let branches = (1..=rules.len()).map(|step| {
            Query::select()
                .expr_as(Expr::val(Self::step_number(step)), "step")
                .expr_as(Expr::col("grp"), "value")
                .expr_as(Func::count_distinct(Expr::col("visitor_id")), "visitors")
                .from(Alias::new(FunnelChain::name(step)))
                .group_by_col("grp")
                .to_owned()
        });
        let Some(query) = SqlQuery::union_all(branches) else {
            return Ok(Vec::new());
        };
        let ctes = std::iter::once((FunnelChain::DIMS.to_owned(), dims)).chain(chain.ctes());
        let query = query.with(SqlQuery::ctes(ctes));
        let rows: Vec<FunnelGroupStepRow> = SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("funnel groups for {}", scope.site_id))?;
        Ok(Self::group_rows(rows, rules.len()))
    }

    /// 长表（值 × 步）→ 每个值一行、每步一个数（没出现的步补 0），按走进来的人数取前 20。
    fn group_rows(rows: Vec<FunnelGroupStepRow>, steps: usize) -> Vec<FunnelGroupRow> {
        let mut by_value: BTreeMap<Option<String>, Vec<i64>> = BTreeMap::new();
        for row in rows {
            let Some(index) = usize::try_from(row.step).ok().and_then(|step| step.checked_sub(1)).filter(|index| *index < steps) else {
                continue;
            };
            by_value.entry(row.value).or_insert_with(|| vec![0; steps])[index] = row.visitors;
        }
        let mut groups: Vec<FunnelGroupRow> = by_value
            .into_iter()
            .map(|(value, steps)| FunnelGroupRow { value, steps })
            .filter(|row| row.steps.first().is_some_and(|entered| *entered > 0))
            .collect();
        // 走进来的人多的在前；同数按值的字母序（BTreeMap 已排好，sort_by 是稳定排序）
        groups.sort_by(|a, b| b.steps[0].cmp(&a.steps[0]));
        groups.truncate(Self::TOP_LIMIT);
        groups
    }

    /// 第 1 步没有「上一步」，恒为 NULL；之后是 `percentile_cont(0.5) WITHIN GROUP (ORDER BY 秒数)`。
    /// sea-query 没有有序集聚合的构造器，用它官方的 `Expr::cust_with_expr` 只写这一个语法外壳，里面的表达式仍是构造出来的。
    fn median_seconds(step: usize) -> Expr {
        if step == 1 {
            return Expr::val(Option::<f64>::None).cast_as("double precision");
        }
        let seconds = Func::cust("date_part").args([Expr::val("epoch"), Expr::col("t").sub(Expr::col("prev_t"))]);
        Expr::cust_with_expr("percentile_cont(0.5) WITHIN GROUP (ORDER BY $1)", seconds)
    }

    /// 步数最多 8（`FunnelSteps::MAX`），转成 SQL 的 int 不会溢出。
    fn step_number(step: usize) -> i32 {
        i32::try_from(step).unwrap_or(i32::MAX)
    }
}
