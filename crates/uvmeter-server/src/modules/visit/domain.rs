use chrono::{DateTime, NaiveDate, Utc};
use sea_orm::FromQueryResult;

/// 一次访问的业务键：`t_visits` 的唯一约束 `(site_id, day, session_id)`。
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct VisitKey {
    pub site_id: String,
    pub session_id: String,
    /// 访问所在的 UTC 日期（事件 `ts` 的日期）。
    pub day: NaiveDate,
}

/// 一个访客的业务键：`t_visitor_firsts` 的唯一约束 `(site_id, visitor_id)`。
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct VisitorKey {
    pub site_id: String,
    pub visitor_id: String,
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

/// 从 `t_visits` 聚合出的一个访客的首访（`VisitProjector` 的查询结果）。
#[derive(Debug, Clone, FromQueryResult)]
pub struct VisitorFacts {
    pub site_id: String,
    pub visitor_id: String,
    pub first_seen_at: DateTime<Utc>,
    pub last_seen_at: DateTime<Utc>,
    pub first_channel: String,
    pub first_referrer_host: Option<String>,
    pub first_utm_campaign: Option<String>,
    pub first_entry_path: String,
}
