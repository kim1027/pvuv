use chrono::{DateTime, NaiveDate, Utc};
use sea_orm::FromQueryResult;
use sea_orm::sea_query::{Expr, ExprTrait};
use serde::{Deserialize, Serialize};

use crate::entity::audit::AuditedEntity;
use crate::entity::t_visitor_firsts::Entity as VisitorFirsts;

/// 一次访问的业务键：`t_visits` 的唯一约束 `(site_id, day, session_id)`。
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct VisitKey {
    pub site_id: String,
    pub session_id: String,
    /// 访问所在的 UTC 日期（事件 `ts` 的日期）。
    pub day: NaiveDate,
}

/// 「一个人」按什么认（17 Retention 的 Visitors / Signed-in users 切换）：首访表、访问上的身份列都由它决定。
///
/// 两张首访表同构（`t_visitor_firsts` / `t_user_firsts`，只差键列名），写入（`VisitProjector`）与读取（留存报表）都按这里给的
/// 表名与列名走同一份代码，不为两张表各写一套。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Who {
    /// 一个浏览器：访客 cookie（`visitor_id`，最长 13 个月）。
    #[default]
    Visitors,
    /// 一个登录用户：站长 `identify()` 传进来的 `user_id`，跨浏览器与设备。
    Users,
}

impl Who {
    pub const ALL: [Self; 2] = [Self::Visitors, Self::Users];

    /// 日志里的写法，与接口参数（serde 的 `who=visitors|users`）同名。
    pub fn key(self) -> &'static str {
        match self {
            Self::Visitors => "visitors",
            Self::Users => "users",
        }
    }

    /// 这个人在 `t_visits` 上的身份列（也是首访表的键列，两边同名）。
    pub fn id_column(self) -> &'static str {
        match self {
            Self::Visitors => "visitor_id",
            Self::Users => "user_id",
        }
    }

    /// 首访表名。
    pub fn firsts_table(self) -> &'static str {
        match self {
            Self::Visitors => "t_visitor_firsts",
            Self::Users => "t_user_firsts",
        }
    }

    /// 首访表「未软删」的条件（列带表名，join 时不会认错）。两张表都是标准字段，与 `AuditedEntity::alive` 同一个取值。
    pub fn firsts_alive(self) -> Expr {
        Expr::col((self.firsts_table(), "deleted_at")).eq(<VisitorFirsts as AuditedEntity>::ALIVE)
    }
}

/// 首访表里一行的业务键：`(site_id, 身份)`，即 `t_visitor_firsts` / `t_user_firsts` 的唯一约束。
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct FirstKey {
    pub site_id: String,
    pub who: Who,
    /// `visitor_id` 或 `user_id`（看 `who`）。
    pub id: String,
}

/// 从 `t_events` 聚合出的一次访问（`VisitProjector` 的查询结果），还差雪花 id 与渠道就是 `t_visits` 的一行。
#[derive(Debug, Clone, FromQueryResult)]
pub struct VisitFacts {
    pub site_id: String,
    pub day: NaiveDate,
    pub session_id: String,
    pub visitor_id: String,
    pub user_id: Option<String>,
    pub started_at: DateTime<Utc>,
    pub ended_at: DateTime<Utc>,
    pub entry_path: String,
    pub exit_path: String,
    pub pageviews_clean: i64,
    pub pageviews_excluded: i64,
    pub duration_ms: i64,
    pub referrer_host: Option<String>,
    pub utm_source: Option<String>,
    pub utm_medium: Option<String>,
    pub utm_campaign: Option<String>,
    pub utm_term: Option<String>,
    pub utm_content: Option<String>,
    pub click_id_type: Option<String>,
    pub country: Option<String>,
    pub region: Option<String>,
    pub city: Option<String>,
    pub device: Option<String>,
    pub browser: Option<String>,
    pub os: Option<String>,
    pub lang: Option<String>,
    pub screen_width: Option<i32>,
    /// 访问内最差判定的名次（见 `VisitProjector::VERDICT_RANKS`）。
    pub worst_rank: i32,
}

/// 从 `t_visits` 聚合出的一个人的首访（`VisitProjector` 的查询结果；访客与登录用户同一个形状，身份列在查询里统一叫 `id`）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct FirstFacts {
    pub site_id: String,
    pub id: String,
    pub first_seen_at: DateTime<Utc>,
    pub last_seen_at: DateTime<Utc>,
    pub first_channel: String,
    pub first_referrer_host: Option<String>,
    pub first_utm_campaign: Option<String>,
    pub first_entry_path: String,
}

/// 首访早于保留期起点、之后还来过的一行（`VisitProjector::expire_firsts` 要重算的）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct StaleFirst {
    /// 首访表的主键，分批时按它往后翻。
    pub row_id: i64,
    pub site_id: String,
    /// 访客 id 或登录用户 id（按 [`Who`]）。
    pub id: String,
}

/// 保留期清理对首访表做了什么（两张表合计）。
#[derive(Debug, Clone, Copy, Default)]
pub struct ExpiredFirsts {
    /// 硬删的行：已经没有留下的访问，或早就软删了。
    pub deleted: u64,
    /// 按留下的访问重算了首访的行。
    pub recomputed: u64,
}
