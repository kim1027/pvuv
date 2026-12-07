use serde::{Deserialize, Serialize};

/// `GET /api/tools/channel` 的查询参数。
#[derive(Debug, Clone, Deserialize)]
pub struct ChannelCheckQuery {
    /// 完整的落地页链接（含 UTM）。缺省当空串：与「不是合法链接」走同一个业务错误，前端只认一种失败形态。
    #[serde(default)]
    pub url: String,
}

/// 渠道判定结果（线上字段 snake_case，契约见 `docs/design/2026-12-04-site-reports.md` §18 实现）。
#[derive(Debug, Clone, Serialize)]
pub struct ChannelCheck {
    /// `Channel::as_str` 的值（`"AI"` 等），与 `t_visits.channel`、报表里显示的同名。
    /// 不直接序列化 `Channel`：它的 serde 名是变体名（`Ai`），与线上值不一致。
    pub channel: &'static str,
    /// `utm_medium` 为空，或报表认识它。
    pub medium_known: bool,
    /// 不认识时最接近的已知 medium（如 `emial` → `email`），没有就是 null。
    pub medium_suggestion: Option<&'static str>,
}
