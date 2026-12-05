use chrono::{Duration, NaiveDate, Utc};
use sea_orm::sea_query::{CaseStatement, Condition, Expr, ExprTrait, Func, Query, SelectStatement};
use uvmeter_core::wire::ingest_event::IngestEvent;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::http::error::ApiError;
use crate::modules::report::domain::ScreenBucket;
use crate::modules::stats::domain::EventWindow;

/// 筛选能用的维度（系统设计 §6.1）。除 `Page` 外都是 `t_visits` 上的值；同一个维度在「按它分组」与「按它筛选」时
/// 用同一个表达式（[`Self::expr`]），所以点表格的一行加出来的筛选，一定筛得回那一行。
///
/// 暂不支持（2026-12-04 第 2 期）：14 的 `flag` / `network` / 爬虫名 / 天（它们是事件级的，放进跨报表的筛选里，
/// 11–13 会全空；14 的这些行先不能点）、17 的 `first_channel`（第 5 期随留存加）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FilterDimension {
    Channel,
    /// 来源站点（`referrer_host`）。
    Source,
    UtmSource,
    UtmMedium,
    UtmCampaign,
    /// 广告网络（`click_id_type`）。
    AdNetwork,
    LandingPage,
    ExitPage,
    Country,
    Region,
    City,
    Device,
    Browser,
    Os,
    /// 主语言子标签（`en-US` → `en`）。
    Lang,
    /// 屏宽档（`ScreenBucket::key`）。
    Screen,
    /// 这次访问看过这一页（`EXISTS` 到 `t_events`）。
    Page,
}

impl FilterDimension {
    const ALL: [Self; 17] = [
        Self::Channel,
        Self::Source,
        Self::UtmSource,
        Self::UtmMedium,
        Self::UtmCampaign,
        Self::AdNetwork,
        Self::LandingPage,
        Self::ExitPage,
        Self::Country,
        Self::Region,
        Self::City,
        Self::Device,
        Self::Browser,
        Self::Os,
        Self::Lang,
        Self::Screen,
        Self::Page,
    ];

    /// 线上的维度名（`filter=<key>:<value>` 的 key）。
    pub fn key(self) -> &'static str {
        match self {
            Self::Channel => "channel",
            Self::Source => "source",
            Self::UtmSource => "utm_source",
            Self::UtmMedium => "utm_medium",
            Self::UtmCampaign => "utm_campaign",
            Self::AdNetwork => "ad_network",
            Self::LandingPage => "landing_page",
            Self::ExitPage => "exit_page",
            Self::Country => "country",
            Self::Region => "region",
            Self::City => "city",
            Self::Device => "device",
            Self::Browser => "browser",
            Self::Os => "os",
            Self::Lang => "lang",
            Self::Screen => "screen",
            Self::Page => "page",
        }
    }

    fn by_key(key: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|dimension| dimension.key() == key)
    }

    /// 这个维度在 `t_visits` 上的值（列名不带表名，在只 FROM `t_visits` 的查询里用）。`Page` 不是访问上的一个值，返回 `None`。
    pub fn expr(self) -> Option<Expr> {
        let column = match self {
            Self::Channel => Vi::Channel,
            Self::Source => Vi::ReferrerHost,
            Self::UtmSource => Vi::UtmSource,
            Self::UtmMedium => Vi::UtmMedium,
            Self::UtmCampaign => Vi::UtmCampaign,
            Self::AdNetwork => Vi::ClickIdType,
            Self::LandingPage => Vi::EntryPath,
            Self::ExitPage => Vi::ExitPath,
            Self::Country => Vi::Country,
            Self::Region => Vi::Region,
            Self::City => Vi::City,
            Self::Device => Vi::Device,
            Self::Browser => Vi::Browser,
            Self::Os => Vi::Os,
            Self::Lang => return Some(Self::primary_language()),
            Self::Screen => return Some(Self::screen_bucket()),
            Self::Page => return None,
        };
        Some(Expr::col(column))
    }

    /// `lower(split_part(lang, '-', 1))`：`en-US` 与 `en-GB` 合成一行 `en`（13.4 说的是「浏览器首选语言」，不分地区）。
    fn primary_language() -> Expr {
        Func::lower(Func::cust("split_part").args([Expr::col(Vi::Lang), Expr::val("-"), Expr::val(1)])).into()
    }

    /// 屏宽 → 档位键（`ScreenBucket::ALL`）；没有屏宽为 NULL。
    fn screen_bucket() -> Expr {
        let mut case = CaseStatement::new();
        for bucket in ScreenBucket::ALL {
            let mut range = Condition::all().add(Expr::col(Vi::ScreenWidth).is_not_null());
            if let Some(min) = bucket.min {
                range = range.add(Expr::col(Vi::ScreenWidth).gte(min));
            }
            if let Some(max) = bucket.max {
                range = range.add(Expr::col(Vi::ScreenWidth).lt(max));
            }
            case = case.case(range, Expr::val(bucket.key));
        }
        case.into()
    }
}

/// 解析好的一组筛选（W3）。只有「等于」，之间是 AND。
#[derive(Debug, Clone, Default)]
pub struct ReportFilter {
    pub terms: Vec<(FilterDimension, String)>,
}

impl ReportFilter {
    /// 一次最多几个筛选：设计稿 W3 的胶囊一行放得下的量，也防有人拼一长串把查询拖慢。
    const MAX_TERMS: usize = 10;
    /// 单个值的上限：最长的是页面路径与外链，SDK 截在 2048。
    const MAX_VALUE_LEN: usize = 2048;

    /// 解析 `维度:值`（按第一个冒号切，值里可以再有冒号）。不认识的维度、空值、太多都回 400，说清哪一个不对。
    pub fn parse(raw: &[String]) -> Result<Self, ApiError> {
        if raw.len() > Self::MAX_TERMS {
            return Err(ApiError::Invalid(format!("at most {} filters", Self::MAX_TERMS)));
        }
        let mut terms = Vec::with_capacity(raw.len());
        for item in raw {
            let Some((key, value)) = item.split_once(':') else {
                return Err(ApiError::Invalid(format!("filter `{item}` should be dimension:value")));
            };
            let Some(dimension) = FilterDimension::by_key(key) else {
                return Err(ApiError::Invalid(format!("unknown filter dimension `{key}`")));
            };
            if value.is_empty() || value.len() > Self::MAX_VALUE_LEN {
                return Err(ApiError::Invalid(format!("filter `{key}` needs a value")));
            }
            if dimension == FilterDimension::Screen && ScreenBucket::by_key(value).is_none() {
                return Err(ApiError::Invalid(format!("unknown screen width bucket `{value}`")));
            }
            terms.push((dimension, value.to_owned()));
        }
        Ok(Self { terms })
    }

    pub fn is_empty(&self) -> bool {
        self.terms.is_empty()
    }

    /// 规范写法：`维度:值`、排好序。同一组筛选不管在地址栏里什么顺序，都得到同一串（慢报表的缓存键用它）。
    pub fn canonical(&self) -> Vec<String> {
        let mut terms: Vec<String> = self
            .terms
            .iter()
            .map(|(dimension, value)| format!("{}:{value}", dimension.key()))
            .collect();
        terms.sort();
        terms
    }
}

/// 一次报表查询的范围：站点 + UTC 日期区间 + 筛选。筛选只在这里实现一次（系统设计 §6.1），
/// 各报表都从 [`Self::visits`]（`t_visits` 上的条件）或 [`Self::event_window`]（落到事件上）出发。
#[derive(Debug, Clone)]
pub struct ReportScope {
    pub site_id: String,
    pub from: NaiveDate,
    /// 含这一天。
    pub to: NaiveDate,
    pub filter: ReportFilter,
}

impl ReportScope {
    /// 含今天在内往回 `days` 天（与 04 同一个窗口）。
    pub fn last_days(site_id: &str, days: u32, filter: ReportFilter) -> Self {
        let to = Utc::now().date_naive();
        Self {
            site_id: site_id.to_owned(),
            from: to - Duration::days(i64::from(days) - 1),
            to,
            filter,
        }
    }

    /// 紧挨着的上一个等长周期，同一组筛选（12.1 的 CHANGE 列；W3：对比永远是之前等长的一段）。
    pub fn previous(&self) -> Self {
        let days = (self.to - self.from).num_days() + 1;
        Self {
            site_id: self.site_id.clone(),
            from: self.from - Duration::days(days),
            to: self.from - Duration::days(1),
            filter: self.filter.clone(),
        }
    }

    /// 上一周期 + 本周期连成的一段，同一组筛选：一条查询里用 `ts` 分开两期（15 的磁贴与按天曲线），
    /// 不必为上一周期再扫一遍。会话子查询覆盖整段，访问不跨天，所以每期筛出的会话与各自单独筛完全一样。
    pub fn with_previous(&self) -> Self {
        Self {
            from: self.previous().from,
            ..self.clone()
        }
    }

    /// 区间里的某一天，同一组筛选（14.2 查某个异常日的原因）。
    pub fn day_window(&self, day: NaiveDate) -> EventWindow {
        EventWindow {
            from: day,
            to: day,
            ..self.event_window()
        }
    }

    /// `t_visits` 上的范围：本站点、`day` 在区间内（分区裁剪）、未软删、满足全部筛选。不含「算真人」：
    /// HUMAN SHARE 要拿全部访问作分母，真人条件由各查询用 `FILTER` 自己加。
    pub fn visits(&self) -> Condition {
        let mut condition = Condition::all()
            .add(Expr::col(Vi::SiteId).eq(self.site_id.as_str()))
            .add(Expr::col(Vi::Day).gte(self.from))
            .add(Expr::col(Vi::Day).lte(self.to))
            .add(Visits::alive());
        for (dimension, value) in &self.filter.terms {
            condition = condition.add(self.term(*dimension, value));
        }
        condition
    }

    /// 落到事件上的时间窗：带筛选时只算筛出来的会话（`session_id IN (SELECT session_id FROM t_visits WHERE …)`），
    /// 不带时不加子查询，04 与无筛选的报表走同样快的路径。
    pub fn event_window(&self) -> EventWindow {
        EventWindow {
            sessions: (!self.filter.is_empty()).then(|| self.sessions()),
            ..self.unfiltered_window()
        }
    }

    fn unfiltered_window(&self) -> EventWindow {
        EventWindow {
            site_id: self.site_id.clone(),
            from: self.from,
            to: self.to,
            sessions: None,
        }
    }

    fn sessions(&self) -> SelectStatement {
        Query::select().column(Vi::SessionId).from(Visits).cond_where(self.visits()).to_owned()
    }

    fn term(&self, dimension: FilterDimension, value: &str) -> Expr {
        match dimension.expr() {
            Some(expr) => expr.eq(value),
            None => Expr::exists(self.viewed_page(value)),
        }
    }

    /// `EXISTS`：这次访问里有一条这个路径的 pageview（任何判定都算：筛的是「访问」，算不算人由报表决定）。
    /// 关联到外层用带表名的 `t_visits.session_id`，所以外层必须是不带别名的 `FROM t_visits`。
    fn viewed_page(&self, path: &str) -> SelectStatement {
        let window = self.unfiltered_window();
        Query::select()
            .expr(Expr::val(1))
            .from(Events)
            .and_where(Expr::col((Events, Ev::SiteId)).equals((Visits, Vi::SiteId)))
            .and_where(Expr::col((Events, Ev::SessionId)).equals((Visits, Vi::SessionId)))
            .and_where(Expr::col((Events, Ev::Ts)).gte(window.start()))
            .and_where(Expr::col((Events, Ev::Ts)).lt(window.end()))
            .and_where(Expr::col((Events, Ev::Event)).eq(IngestEvent::PAGEVIEW))
            .and_where(Expr::col((Events, Ev::Path)).eq(path))
            // 不带表名的 deleted_at：子查询里先解析到 t_events
            .and_where(Events::alive())
            .to_owned()
    }
}
