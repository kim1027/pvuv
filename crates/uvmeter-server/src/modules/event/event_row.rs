use chrono::{DateTime, Utc};
use serde_json::Value;
use uvmeter_core::classify::device::DeviceClassifier;
use uvmeter_core::page::page_url::PageUrl;
use uvmeter_core::page::referrer_host::ReferrerHost;
use uvmeter_core::wire::queued_event::QueuedEvent;

use crate::modules::event::user_agent::{BrowserOs, UserAgentReader};

/// `t_events` 表的一行。由队列消息展开而来：URL 维度与报表维度（来源主机、浏览器 / 系统、设备）在这里算，
/// 不让边缘和客户端做——规则变了只改源站，存量用 `uvmeter rebuild-derived` 重算。
#[derive(Debug, Clone)]
pub struct EventRow {
    pub event_id: String,
    pub ts: DateTime<Utc>,
    pub site_id: String,
    pub event: String,
    pub visitor_id: String,
    pub session_id: String,
    pub user_id: Option<String>,
    pub url: String,
    pub page: PageUrl,
    pub referrer: Option<String>,
    /// 规范化的外部来源主机；站内跳转为 `None`（`ReferrerHost`）。
    pub referrer_host: Option<String>,
    pub browser_os: BrowserOs,
    /// `phone` / `tablet` / `desktop`（`DeviceClassifier`）。
    pub device: Option<&'static str>,
    pub country: Option<String>,
    pub region: Option<String>,
    pub city: Option<String>,
    pub timezone: Option<String>,
    pub asn: Option<i64>,
    pub as_organization: Option<String>,
    pub colo: Option<String>,
    pub http_protocol: Option<String>,
    pub tls_version: Option<String>,
    pub user_agent: Option<String>,
    pub ip_hash: String,
    pub ip_prefix_hash: String,
    pub screen_width: Option<i32>,
    pub screen_height: Option<i32>,
    pub lang: Option<String>,
    pub duration_ms: Option<i64>,
    pub props: Option<Value>,
    /// 上报字段 `key`（去重键），见 `t_events::Model::dedupe_key`。
    pub dedupe_key: Option<String>,
    pub bot_score: i16,
    pub verdict: &'static str,
    pub bot_flags: i64,
    pub score_stage: &'static str,
}

impl EventRow {
    /// 从队列消息构造落库行。
    ///
    /// URL 解析失败（边缘只校验了 http(s) 前缀）时返回 `None`，调用方直接丢弃并确认消费：
    /// 这类消息重投多少次也不会变好，留着只会堆进死信队列。
    pub fn from_queued(event_id: String, queued: QueuedEvent, user_agents: &UserAgentReader) -> Option<Self> {
        let QueuedEvent { event, edge, score, .. } = queued;
        let page = PageUrl::parse(&event.url)?;
        let ts = DateTime::from_timestamp_millis(edge.received_at_ms)?;
        // 超出 i32 的屏幕尺寸只可能是伪造数据，落 NULL。
        let screen_width = event.screen_width.and_then(|w| i32::try_from(w).ok());
        let referrer_host = ReferrerHost::of(event.referrer.as_deref(), &page.hostname);
        let browser_os = user_agents.read(edge.user_agent.as_deref());
        let device = DeviceClassifier::classify(screen_width, edge.user_agent.as_deref()).map(|d| d.as_str());
        Some(Self {
            event_id,
            ts,
            site_id: event.site_id,
            event: event.event,
            visitor_id: event.visitor_id,
            session_id: event.session_id,
            user_id: event.user_id,
            url: event.url,
            page,
            referrer: event.referrer,
            referrer_host,
            browser_os,
            device,
            country: edge.country,
            region: edge.region,
            city: edge.city,
            timezone: edge.timezone,
            asn: edge.asn.map(i64::from),
            as_organization: edge.as_organization,
            colo: edge.colo,
            http_protocol: edge.http_protocol,
            tls_version: edge.tls_version,
            user_agent: edge.user_agent,
            ip_hash: edge.ip_hash,
            ip_prefix_hash: edge.ip_prefix_hash,
            screen_width,
            screen_height: event.screen_height.and_then(|h| i32::try_from(h).ok()),
            lang: event.lang,
            duration_ms: event.duration_ms.and_then(|d| i64::try_from(d).ok()),
            props: event.props.map(Value::Object),
            dedupe_key: event.key,
            bot_score: i16::from(score.bot_score),
            verdict: score.verdict.as_str(),
            bot_flags: i64::from(score.bot_flags.bits()),
            score_stage: score.score_stage.as_str(),
        })
    }
}
