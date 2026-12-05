use sea_orm::sea_query::{Condition, Expr, ExprTrait, LikeExpr};
use serde::{Deserialize, Serialize};
use uvmeter_core::wire::ingest_event::IngestEvent;

use crate::entity::t_events::Column as Ev;
use crate::http::error::ApiError;

/// 目标数什么（设计稿 M4「Counts」：Custom event / Page visit）。建好后不能改（M4：「A goal's kind can't change」）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GoalKind {
    /// 自定义事件，按名字精确匹配（区分大小写）。
    Event,
    /// pageview 的路径，`*` 通配。
    Page,
}

impl GoalKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Event => "event",
            Self::Page => "page",
        }
    }

    /// 库里的取值 → 枚举。库里有 CHECK，认不出只可能是手工改坏的行，按事件处理（不让一行坏数据拖垮整页）。
    pub fn from_db(value: &str) -> Self {
        match value {
            "page" => Self::Page,
            _ => Self::Event,
        }
    }
}

/// 一条目标规则：类型 + 事件名或路径通配（系统设计 §6.3）。校验、归一化、落到 `t_events` 的 SQL 条件都只在这里写一次，
/// 目标报表、M4 的页面预览（`pages/seen`）、15b 的「相近页面」共用。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GoalRule {
    pub kind: GoalKind,
    pub pattern: String,
}

impl GoalRule {
    /// 事件名上限：与 SDK 截断的长度一致（`packages/sdk/src/tracker.ts` 的 `MAX_EVENT_LEN`），再长的名字不可能被发来。
    const MAX_EVENT_LEN: usize = 64;
    /// 路径上限：SDK 上报的 URL 截在 2048。
    const MAX_PATH_LEN: usize = 2048;
    /// LIKE 的转义符。PG 默认就是反斜杠，这里写明，免得有人以为 `%`、`_` 原样当通配。
    const LIKE_ESCAPE: char = '\\';

    /// 校验并归一化。事件名只去首尾空白（大小写原样：SDK 不改大小写，`Signup` 与 `signup` 是两个事件）。
    /// 路径：用户常把整条地址粘进来，这里去掉协议与域名、查询串与锚点（设计稿 M4a：「Without the domain or the query string」），
    /// 剩下的必须以 `/` 开头。
    pub fn normalized(kind: GoalKind, raw: &str) -> Result<Self, ApiError> {
        let trimmed = raw.trim();
        let pattern = match kind {
            GoalKind::Event => Self::event_name(trimmed)?,
            GoalKind::Page => Self::page_path(trimmed)?,
        };
        Ok(Self { kind, pattern })
    }

    /// `t_events` 上「命中这条规则」的条件（列名不带表名，在只 FROM `t_events` 的查询里用）。不含判定：
    /// 转化要 clean，15.4 要 bot / suspect，由调用方各加。
    pub fn condition(&self) -> Condition {
        match self.kind {
            GoalKind::Event => Condition::all().add(Expr::col(Ev::Event).eq(self.pattern.as_str())),
            GoalKind::Page => Condition::all()
                .add(Expr::col(Ev::Event).eq(IngestEvent::PAGEVIEW))
                .add(Expr::col(Ev::Path).like(self.like())),
        }
    }

    /// 15b「Pages seen that start the same way」用的前缀：通配前的字面部分，截到第一段路径里第一个 `-` / `_` / `.` 之前
    /// （`/thank-you*` → `/thank`，于是 `/thanks`、`/thank-you-for-subscribing` 都算「开头一样」）。
    /// 截完只剩 `/` 时不给：那等于「所有页面」，提示就没有意义了。
    pub fn similar_prefix(&self) -> Option<String> {
        if self.kind != GoalKind::Page {
            return None;
        }
        let literal = self.pattern.split('*').next().unwrap_or_default();
        let first_segment = literal.trim_start_matches('/').split('/').next().unwrap_or_default();
        let stem = first_segment.split(['-', '_', '.']).next().unwrap_or_default();
        if stem.is_empty() {
            return None;
        }
        Some(format!("/{stem}"))
    }

    /// 以 `prefix` 开头的路径（转义后的 LIKE）。
    pub fn starts_with(prefix: &str) -> Expr {
        Expr::col(Ev::Path).like(LikeExpr::new(format!("{}%", Self::escape_like(prefix))).escape(Self::LIKE_ESCAPE))
    }

    fn like(&self) -> LikeExpr {
        let escaped = Self::escape_like(&self.pattern).replace('*', "%");
        LikeExpr::new(escaped).escape(Self::LIKE_ESCAPE)
    }

    /// 路径里本来的 `\`、`%`、`_` 是字面字符，不能被 LIKE 当成转义或通配。
    fn escape_like(raw: &str) -> String {
        let mut out = String::with_capacity(raw.len());
        for c in raw.chars() {
            if matches!(c, '\\' | '%' | '_') {
                out.push(Self::LIKE_ESCAPE);
            }
            out.push(c);
        }
        out
    }

    fn event_name(raw: &str) -> Result<String, ApiError> {
        if raw.is_empty() || raw.chars().count() > Self::MAX_EVENT_LEN {
            return Err(ApiError::Invalid(format!("Event names are 1–{} characters.", Self::MAX_EVENT_LEN)));
        }
        Ok(raw.to_owned())
    }

    fn page_path(raw: &str) -> Result<String, ApiError> {
        // 粘了整条地址：去掉 `scheme://host`
        let without_origin = match raw.split_once("://") {
            Some((_, rest)) => rest.find('/').map_or("/", |at| &rest[at..]),
            None => raw,
        };
        let path = without_origin.split(['?', '#']).next().unwrap_or_default();
        if !path.starts_with('/') {
            return Err(ApiError::Invalid("Start the path with /, like /thank-you.".to_owned()));
        }
        if path.len() > Self::MAX_PATH_LEN {
            return Err(ApiError::Invalid(format!("Paths are at most {} characters.", Self::MAX_PATH_LEN)));
        }
        Ok(path.to_owned())
    }
}
