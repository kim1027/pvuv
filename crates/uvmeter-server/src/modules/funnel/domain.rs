use chrono::{DateTime, NaiveDate, Utc};
use sea_orm::FromQueryResult;
use serde::{Deserialize, Serialize};

use crate::http::error::ApiError;
use crate::modules::goal::rule::{GoalKind, GoalRule};
use crate::modules::report::domain::ReportQuery;
use crate::modules::report::filter::FilterDimension;

/// 后面的步骤要在什么范围里发生（设计稿 M5「Steps happen」）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum FunnelWithin {
    /// 每一步都在同一次访问里（30 分钟无活动即结束；访问不跨 UTC 日）。
    #[serde(rename = "visit")]
    Visit,
    /// 第 1 步之后 7 天内，同一浏览器的任何访问。
    #[serde(rename = "7d")]
    SevenDays,
}

impl FunnelWithin {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Visit => "visit",
            Self::SevenDays => "7d",
        }
    }

    /// 库里的取值 → 枚举。库里有 CHECK，认不出只可能是手工改坏的行，按同一次访问处理（不让一行坏数据拖垮整页）。
    pub fn from_db(value: &str) -> Self {
        match value {
            "7d" => Self::SevenDays,
            _ => Self::Visit,
        }
    }
}

/// 一步：一个页面（路径，`*` 通配）或一个事件（名字精确匹配），与目标同一套（设计稿 M5：「Your goals' pages and events work as steps too」）。
/// 线上与 `t_funnels.steps` 里同形。系统设计 §3.5 里这个字段叫 `match`，跟着目标改叫 `pattern`（§14 第 1 条、§15）。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FunnelStep {
    pub kind: GoalKind,
    pub pattern: String,
}

impl FunnelStep {
    pub fn rule(&self) -> GoalRule {
        GoalRule {
            kind: self.kind,
            pattern: self.pattern.clone(),
        }
    }
}

impl From<GoalRule> for FunnelStep {
    fn from(rule: GoalRule) -> Self {
        Self {
            kind: rule.kind,
            pattern: rule.pattern,
        }
    }
}

/// 漏斗（线上字段 snake_case；`funnel_id` 是雪花 id 的字符串）。
#[derive(Debug, Clone, Serialize)]
pub struct Funnel {
    pub funnel_id: String,
    pub name: String,
    pub within: FunnelWithin,
    pub steps: Vec<FunnelStep>,
    pub created_at: DateTime<Utc>,
    /// 主键（缓存行的 `subject_id`）。
    #[serde(skip)]
    pub id: i64,
    /// 定义的版本（`updated_at` 毫秒）：进缓存键，改过就对不上旧结果。
    #[serde(skip)]
    pub version: i64,
}

impl Funnel {
    pub fn rules(&self) -> Vec<GoalRule> {
        self.steps.iter().map(FunnelStep::rule).collect()
    }
}

/// 新建 / 修改漏斗的请求体（M5）。与目标不同，修改时什么都能改（设计稿 M5 编辑没有锁住的项）。
#[derive(Debug, Clone, Deserialize)]
pub struct FunnelInput {
    pub name: String,
    pub within: FunnelWithin,
    pub steps: Vec<FunnelStep>,
}

/// 校验过的漏斗定义（新建与修改共用一份校验）。
#[derive(Debug, Clone)]
pub struct FunnelDraft {
    pub name: String,
    pub within: FunnelWithin,
    pub steps: Vec<FunnelStep>,
}

impl FunnelDraft {
    const MAX_NAME_LEN: usize = 64;

    /// 名字去首尾空白、1–64 字；步骤见 [`FunnelSteps::validated`]。
    pub fn new(input: &FunnelInput) -> Result<Self, ApiError> {
        let name = input.name.trim();
        if name.is_empty() || name.chars().count() > Self::MAX_NAME_LEN {
            return Err(ApiError::Invalid(format!("Funnel names are 1–{} characters.", Self::MAX_NAME_LEN)));
        }
        Ok(Self {
            name: name.to_owned(),
            within: input.within,
            steps: FunnelSteps::validated(&input.steps)?,
        })
    }
}

/// 步骤的校验，漏斗本身与 M5 的预览共用。
pub struct FunnelSteps;

impl FunnelSteps {
    /// 设计稿 M5a：至少 2 步。
    pub const MIN: usize = 2;
    /// 设计稿 M5c：「8 steps is the most. Long paths read better as two funnels.」，也是逐步 CTE 的层数上限（系统设计 §6.4）。
    pub const MAX: usize = 8;

    /// 每一步按目标的规则归一化（`GoalRule::normalized`），步数 2–8。空的步骤前端已经去掉，这里再来就是没填，按数量不够报。
    pub fn validated(steps: &[FunnelStep]) -> Result<Vec<FunnelStep>, ApiError> {
        if steps.len() < Self::MIN {
            return Err(ApiError::Invalid("A funnel needs at least 2 steps with a page or an event filled in.".to_owned()));
        }
        if steps.len() > Self::MAX {
            return Err(ApiError::Invalid(format!("A funnel has at most {} steps.", Self::MAX)));
        }
        steps
            .iter()
            .map(|step| GoalRule::normalized(step.kind, &step.pattern).map(FunnelStep::from))
            .collect()
    }
}

/// 删除漏斗的响应。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelDeleted {
    pub funnel_id: String,
}

/// 16.3 按什么分（设计稿三个页签）：第 1 步所在那次访问上的值（系统设计 §6.4）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FunnelBy {
    #[default]
    Channel,
    Device,
    Country,
}

impl FunnelBy {
    /// 访问上的维度；点一行加的筛选也是它（同一个表达式，筛得回那一行）。
    pub fn dimension(self) -> FilterDimension {
        match self {
            Self::Channel => FilterDimension::Channel,
            Self::Device => FilterDimension::Device,
            Self::Country => FilterDimension::Country,
        }
    }
}

/// `GET reports/funnels` 的查询参数。不用 `#[serde(flatten)]` 嵌 `ReportQuery`（同 `GoalsReportQuery`：flatten 收不成 `Vec`）。
#[derive(Debug, Clone, Deserialize)]
pub struct FunnelsReportQuery {
    pub period_days: Option<u32>,
    #[serde(default)]
    pub filter: Vec<String>,
    /// 下面 16.2 / 16.3 看哪个漏斗；不给或不认识时取第一个。
    pub funnel_id: Option<String>,
    #[serde(default)]
    pub by: FunnelBy,
}

impl FunnelsReportQuery {
    pub fn report(&self) -> ReportQuery {
        ReportQuery {
            period_days: self.period_days,
            filter: self.filter.clone(),
        }
    }
}

/// `POST funnels/preview` 的请求体（M5：编辑中的步骤，近 7 天）。
#[derive(Debug, Clone, Deserialize)]
pub struct FunnelPreviewInput {
    pub within: FunnelWithin,
    pub steps: Vec<FunnelStep>,
}

/// M5 预览：近 7 天每一步的真人访客。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelPreview {
    pub steps: Vec<i64>,
}

/// 16 整页（系统设计 §7；与 15 一样一次给齐，见 §15 的出入）。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelsReport {
    pub funnels: Vec<Funnel>,
    /// 磁贴「vs …」比的那一段（UTC 日期，含两端）。由后端给：窗口在这里定，前端不再按「今天」推一遍。
    pub previous_from: NaiveDate,
    pub previous_to: NaiveDate,
    /// 一个漏斗一格（16.1），顺序同 `funnels`。
    pub tiles: Vec<FunnelTile>,
    /// 选中漏斗的 16.2 / 16.3；没有漏斗时为空。
    pub selected: Option<FunnelDetail>,
    /// 16a：还没有漏斗时，从热门页面与第一个目标拼出的起步漏斗；数据不够拼两步时为空。
    pub starter: Option<FunnelStarter>,
}

/// 16.1 一格。还在算（16c）时数字为空。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelTile {
    pub funnel_id: String,
    pub computing: bool,
    /// 走了第 1 步的真人访客。
    pub entered: Option<i64>,
    /// 走完最后一步的。
    pub finished: Option<i64>,
    /// 上一个等长周期的同两数，同一组筛选（▲ ▼ 比的是完成率）。
    pub previous_entered: Option<i64>,
    pub previous_finished: Option<i64>,
}

/// 选中漏斗的明细。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelDetail {
    pub funnel_id: String,
    /// 16c：步骤还在算，`steps` 为空。
    pub computing: bool,
    /// 16.2：每一步的真人访客与从上一步过来的中位时长。
    pub steps: Vec<FunnelStepStat>,
    /// 16.2 末尾那句：bot / suspect 访客里开始了的、「走完」了的。
    pub not_counted: Option<FunnelNotCounted>,
    /// 16.3 这次按的维度（前端点行加筛选用它的 key）。
    pub dimension: &'static str,
    /// 16.3 还在算。
    pub breakdown_computing: bool,
    pub breakdown: Vec<FunnelGroupRow>,
    /// 16b：第一个没人到达的页面步骤，近 30 天路径开头一样的页面（与 15b 同一条规则 `GoalRule::similar_prefix`）。
    pub similar_pages: Vec<String>,
}

/// 16.2 的一步。缓存里也是这个形状。
#[derive(Debug, Clone, Serialize, Deserialize, FromQueryResult)]
pub struct FunnelStepStat {
    pub visitors: i64,
    /// 从上一步到这一步的中位秒数；第 1 步、没人走到这一步时为空。
    pub median_seconds: Option<f64>,
}

/// 16.2 被排除的那一行。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FunnelNotCounted {
    pub started: i64,
    pub finished: i64,
}

/// 16.3 一行：第 1 步所在访问上的一个值，每一步的真人访客（第一个数就是 ENTERED）。缓存里也是这个形状。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FunnelGroupRow {
    /// `None` = 访问上没有这个值（比如查不到国家），前端显示为「(unknown)」、不能点。
    pub value: Option<String>,
    pub steps: Vec<i64>,
}

/// 16a 的起步漏斗：前端原样拿去 `POST funnels`。
#[derive(Debug, Clone, Serialize)]
pub struct FunnelStarter {
    pub name: String,
    /// 拼进去的目标名（设计稿：「A STARTER, FROM YOUR TOP PAGES AND YOUR GOAL “…”」）；没有目标时为空。
    pub goal_name: Option<String>,
    pub within: FunnelWithin,
    pub steps: Vec<FunnelStep>,
}

/// 一个区间的漏斗结果（缓存的一块）：真人的逐步计数 + 被排除的首尾两数。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FunnelCounts {
    pub steps: Vec<FunnelStepStat>,
    pub not_counted: FunnelNotCounted,
}

impl FunnelCounts {
    pub fn entered(&self) -> i64 {
        self.steps.first().map_or(0, |step| step.visitors)
    }

    pub fn finished(&self) -> i64 {
        self.steps.last().map_or(0, |step| step.visitors)
    }
}

/// 仓储层的原始行：某一步的计数与中位时长。
#[derive(Debug, Clone, FromQueryResult)]
pub struct FunnelStepRow {
    pub step: i32,
    pub visitors: i64,
    pub median_seconds: Option<f64>,
}

/// 仓储层的原始行：某一步在某个值下的真人访客。
#[derive(Debug, Clone, FromQueryResult)]
pub struct FunnelGroupStepRow {
    pub step: i32,
    pub value: Option<String>,
    pub visitors: i64,
}
