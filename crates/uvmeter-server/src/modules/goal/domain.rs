use chrono::{DateTime, NaiveDate, Utc};
use sea_orm::FromQueryResult;
use serde::{Deserialize, Serialize};

use crate::http::error::ApiError;
use crate::modules::goal::rule::{GoalKind, GoalRule};
use crate::modules::report::domain::ReportQuery;
use crate::modules::report::filter::FilterDimension;

/// 目标（线上字段 snake_case；`goal_id` 是雪花 id 的字符串，JS 的 number 装不下 64 位）。
#[derive(Debug, Clone, Serialize)]
pub struct Goal {
    pub goal_id: String,
    pub name: String,
    pub kind: GoalKind,
    /// 事件名或路径通配（设计稿磁贴上的 match 一行）。
    pub pattern: String,
    pub revenue: bool,
    pub currency: Option<String>,
    pub created_at: DateTime<Utc>,
}

impl Goal {
    pub fn rule(&self) -> GoalRule {
        GoalRule {
            kind: self.kind,
            pattern: self.pattern.clone(),
        }
    }
}

/// 新建目标的请求体（M4）。
#[derive(Debug, Clone, Deserialize)]
pub struct GoalInput {
    pub name: String,
    pub kind: GoalKind,
    pub pattern: String,
    #[serde(default)]
    pub revenue: bool,
    pub currency: Option<String>,
}

/// 修改目标的请求体（M4 编辑）。没有 `kind`：类型建好就不能改（设计稿 M4：换类型请新建一个）。
#[derive(Debug, Clone, Deserialize)]
pub struct GoalChanges {
    pub name: String,
    pub pattern: String,
    #[serde(default)]
    pub revenue: bool,
    pub currency: Option<String>,
}

/// 校验过的目标定义（新建与修改共用一份校验）。
#[derive(Debug, Clone)]
pub struct GoalDraft {
    pub name: String,
    pub rule: GoalRule,
    pub revenue: bool,
    pub currency: Option<String>,
}

impl GoalDraft {
    const MAX_NAME_LEN: usize = 64;
    /// 设计稿 M4 的币种下拉默认 USD：勾了「带收入」却没给币种时取它。
    const DEFAULT_CURRENCY: &'static str = "USD";

    /// 名字去首尾空白、1–64 字；规则见 [`GoalRule::normalized`]；收入只对事件目标，币种转大写、必须是三个字母。
    /// 页面目标传了 `revenue = true` 不报错而是忽略：M4 的页面模式根本没有这个勾选框，报错只会让人困惑。
    pub fn new(name: &str, kind: GoalKind, pattern: &str, revenue: bool, currency: Option<&str>) -> Result<Self, ApiError> {
        let name = name.trim();
        if name.is_empty() || name.chars().count() > Self::MAX_NAME_LEN {
            return Err(ApiError::Invalid(format!("Goal names are 1–{} characters.", Self::MAX_NAME_LEN)));
        }
        let rule = GoalRule::normalized(kind, pattern)?;
        let revenue = revenue && kind == GoalKind::Event;
        if !revenue {
            return Ok(Self {
                name: name.to_owned(),
                rule,
                revenue,
                currency: None,
            });
        }
        let currency = currency.map(str::trim).filter(|c| !c.is_empty()).unwrap_or(Self::DEFAULT_CURRENCY).to_ascii_uppercase();
        if currency.len() != 3 || !currency.bytes().all(|b| b.is_ascii_uppercase()) {
            return Err(ApiError::Invalid("Currency is a three-letter code, like USD.".to_owned()));
        }
        Ok(Self {
            name: name.to_owned(),
            rule,
            revenue,
            currency: Some(currency),
        })
    }
}

/// 删除目标的响应。
#[derive(Debug, Clone, Serialize)]
pub struct GoalDeleted {
    pub goal_id: String,
}

/// 15.3 按什么分（设计稿四个页签）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalBy {
    #[default]
    Channel,
    Source,
    Campaign,
    LandingPage,
}

impl GoalBy {
    /// 「Converting visit」按访问上的哪个维度分；点一行加的筛选也是这个维度（同一个表达式，筛得回那一行）。
    pub fn dimension(self) -> FilterDimension {
        match self {
            Self::Channel => FilterDimension::Channel,
            Self::Source => FilterDimension::Source,
            Self::Campaign => FilterDimension::UtmCampaign,
            Self::LandingPage => FilterDimension::LandingPage,
        }
    }
}

/// 15.3 的转化算给谁（用户 2026-12-04「4 可以」：默认算到转化那次访问，可切首次访问）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalCredit {
    #[default]
    Visit,
    First,
}

/// `GET reports/goals` 的查询参数：报表的周期与筛选（同 [`ReportQuery`]）+ 选中的目标与 15.3 的两组页签。
///
/// 不用 `#[serde(flatten)]` 嵌 `ReportQuery`：flatten 经 serde 的缓冲层，同名参数收不成 `Vec`（`filter` 会丢）。
#[derive(Debug, Clone, Deserialize)]
pub struct GoalsReportQuery {
    pub period_days: Option<u32>,
    #[serde(default)]
    pub filter: Vec<String>,
    /// 下面 15.2 / 15.3 看哪个目标；不给或不认识时取第一个。
    pub goal_id: Option<String>,
    #[serde(default)]
    pub by: GoalBy,
    #[serde(default)]
    pub credit: GoalCredit,
}

impl GoalsReportQuery {
    pub fn report(&self) -> ReportQuery {
        ReportQuery {
            period_days: self.period_days,
            filter: self.filter.clone(),
        }
    }
}

/// `GET events/seen` 的查询参数（M4 的事件列表：近 7 天）。
#[derive(Debug, Clone, Deserialize)]
pub struct SeenEventsQuery {
    pub period_days: Option<u32>,
}

/// `GET pages/seen` 的查询参数（M4a：输入的路径通配）。
#[derive(Debug, Clone, Deserialize)]
pub struct SeenPagesQuery {
    pub pattern: String,
}

/// 15 整页（系统设计 §7）。一次请求给齐，前端不用为磁贴、曲线、表各发一次。
#[derive(Debug, Clone, Serialize)]
pub struct GoalsReport {
    pub goals: Vec<Goal>,
    /// 范围里的真人访客（转化率的分母，与 11–13 同一个数）。
    pub visitors: i64,
    /// 一个目标一格（15.1），顺序同 `goals`。
    pub tiles: Vec<GoalTile>,
    /// 选中目标的 15.2 / 15.3；没有目标时为空。
    pub selected: Option<GoalDetail>,
    /// 15.4：只列有被排除事件的目标。
    pub not_counted: Vec<NotCountedRow>,
    /// 15a / 15c：本周期站点发过的自定义事件（不看筛选）。
    pub seen_events: Vec<SeenEvent>,
}

/// 15.1 一格。
#[derive(Debug, Clone, Serialize)]
pub struct GoalTile {
    pub goal_id: String,
    /// 转化 = 命中规则的 clean 事件条数。
    pub conversions: i64,
    /// 有转化的真人访客（去重）；÷ `GoalsReport.visitors` = 转化率。
    pub converters: i64,
    /// 上一个等长周期的转化，同一组筛选。
    pub previous_conversions: i64,
    /// 只对带收入的目标；这期一笔可用的金额都没有时为 `None`（设计稿：「No revenue amount sent yet」，而不是 $0）。
    pub revenue: Option<f64>,
    pub previous_revenue: Option<f64>,
}

/// 选中目标的明细。
#[derive(Debug, Clone, Serialize)]
pub struct GoalDetail {
    pub goal_id: String,
    /// 15.2：本周期每天一条，带上一周期对应的那一天。
    pub daily: Vec<GoalDay>,
    /// 15.3 这次按的维度（前端点行加筛选用它的 key；与 `by` 一一对应，后端说了算，前端不再存一份映射）。
    pub dimension: &'static str,
    pub breakdown: Vec<GoalBreakdownRow>,
    /// 15b：本周期一次都没转化时，历史上最近一次转化的时刻（`None` = 从来没有，设计稿「…, or before」）。
    pub last_converted_at: Option<DateTime<Utc>>,
    /// 15b：页面目标本周期没转化时，近 30 天路径开头一样的页面（`GoalRule::similar_prefix`）。
    pub similar_pages: Vec<String>,
}

/// 15.2 的一天。
#[derive(Debug, Clone, Serialize)]
pub struct GoalDay {
    pub date: NaiveDate,
    pub conversions: i64,
    pub converters: i64,
    /// 当天的真人访客（提示里「x% of human visitors」的分母）。
    pub visitors: i64,
    pub previous_date: NaiveDate,
    pub previous_conversions: i64,
}

/// 15.3 一行。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct GoalBreakdownRow {
    /// 维度的值；`None` = 没有（来源为空即直接访问、没有活动名），前端按维度显示「(direct)」「(no campaign)」，不能点。
    pub value: Option<String>,
    /// 这个值下的真人访客。
    pub visitors: i64,
    pub conversions: i64,
    pub converters: i64,
    pub revenue: Option<f64>,
}

/// 15.4 一行。
#[derive(Debug, Clone, Serialize)]
pub struct NotCountedRow {
    pub goal_id: String,
    /// bot / suspect 访问里命中规则的事件。
    pub not_counted: i64,
    /// 命中规则的全部事件（任何判定），「OF ALL EVENTS」的分母。
    pub all_events: i64,
    /// 最常见的被判原因（`BotFlags` 位名小写，同 14 的信号键）。
    pub top_reason: Option<String>,
    pub top_network: Option<TopNetwork>,
}

/// 15.4 最常见的来源网络。
#[derive(Debug, Clone, Serialize)]
pub struct TopNetwork {
    pub asn: Option<i64>,
    pub as_organization: Option<String>,
}

/// 站点发过的自定义事件（15a / 15c / M4）。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct SeenEvent {
    pub name: String,
    pub count: i64,
}

/// M4a：匹配通配的页面。
#[derive(Debug, Clone, Serialize, FromQueryResult)]
pub struct SeenPage {
    pub path: String,
    pub count: i64,
}

/// 仓储层的原始行：一个目标在「本周期 + 上一周期」里的计数（`GoalReportRepository::tiles`）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct GoalCountRow {
    pub goal_id: String,
    pub conversions: i64,
    pub converters: i64,
    pub previous_conversions: i64,
    pub revenue: Option<f64>,
    pub previous_revenue: Option<f64>,
    pub not_counted: i64,
    pub all_events: i64,
}

/// 仓储层的原始行：选中目标在「上一周期 + 本周期」里的一天（服务层切成两半对齐）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct GoalDayRow {
    pub date: NaiveDate,
    pub conversions: i64,
    pub converters: i64,
    pub visitors: i64,
}

/// 仓储层的原始行：某目标被排除的事件按信号位计数。
#[derive(Debug, Clone, FromQueryResult)]
pub struct GoalSignalRow {
    pub goal_id: String,
    pub bit: i64,
    pub bot_events: i64,
    pub suspect_events: i64,
}

/// 仓储层的原始行：某目标被排除的事件按网络计数。
#[derive(Debug, Clone, FromQueryResult)]
pub struct GoalNetworkRow {
    pub goal_id: String,
    pub asn: Option<i64>,
    pub as_organization: Option<String>,
    pub events: i64,
}
