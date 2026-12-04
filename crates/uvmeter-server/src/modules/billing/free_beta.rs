use chrono::{DateTime, Datelike, NaiveDate, Utc};

use crate::config::BillingConfig;

/// 免费内测：开关 + 可选的结束日。全站只在这里判断「此刻是不是内测」，结账、订阅概览、`/auth/me` 都问它
/// （原来各持一个 bool；有了结束日之后判断依赖时钟，分开持有就可能两处说法不一）。
///
/// 结束内测的两种做法（2026-12-04 产品负责人「提前一个月告诉用户，结束后回落到 Free」「1 不发邮件 2 不给缓冲」）：
/// - **按日期结束（正常做法）**：开关保持打开，设 `UVMETER_BILLING__FREE_BETA_ENDS` 为至少一个月后某月 1 日。
///   从设下的那一刻起是通知期（定价页、控制台写出日期，设计稿 07f / 10k），到那天 UTC 零点自动结束、账号按真实套餐（多数是 Free）算，
///   不用当天重新部署；结束后控制台给一次「内测已结束」的说明（10l）。
/// - **立即结束**：开关设 `false`。没有通知期、也不出 10l 说明 —— 只用于联调付费流程或紧急情况。
#[derive(Debug, Clone, Copy)]
pub struct FreeBeta {
    enabled: bool,
    ends_on: Option<NaiveDate>,
}

impl FreeBeta {
    pub fn new(config: &BillingConfig) -> Self {
        // 设计稿定的是「某月 1 日」：回到 Free 的第一个月是整月，用量从 0 算起。不是 1 日也照样生效（不因一个日期拒绝启动），只提醒。
        if let Some(day) = config.free_beta_ends.filter(|day| day.day() != 1) {
            tracing::warn!(%day, "UVMETER_BILLING__FREE_BETA_ENDS is not the 1st of a month; the first Free month will be partial");
        }
        Self {
            enabled: config.free_beta,
            ends_on: config.free_beta_ends,
        }
    }

    /// 此刻是否免费内测：开关打开，且还没到结束日（UTC 零点）。
    pub fn is_on(&self) -> bool {
        let now = Utc::now();
        self.enabled && self.ends_at().is_none_or(|ends_at| now < ends_at)
    }

    /// 内测结束的时刻：开关打开且设了结束日时给出（过没过都给）。前端据此区分三种状态：
    /// `free_beta` 为真且有它 = 通知期；为假且有它 = 已按日期结束；没有它 = 不限期内测或正常收费。
    /// 开关关掉时一律不给：那是「立即结束」，没有日期可说。
    pub fn ends_at(&self) -> Option<DateTime<Utc>> {
        self.ends_on
            .filter(|_| self.enabled)
            .and_then(|day| day.and_hms_opt(0, 0, 0))
            .map(|midnight| midnight.and_utc())
    }
}
