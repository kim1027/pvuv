use url::Url;

/// 来源 URL → 报表用的来源主机（`t_events.referrer_host`、设计稿 12.2 Referring sites）。
///
/// 规范化：小写、去掉开头的 `www.`；与本页主机相同（去 `www.` 后比较）时视为站内跳转，返回 `None`。
/// 只拿本页主机比，不查站点的域名白名单：消费端逐条处理时不必查库，同一站点多个域名之间的跳转会记成外部来源（少见，可接受）。
/// 非 http(s) 的来源（`android-app://com.google.android.gm/`）照样取主机，渠道规则里认得几个常见应用。
pub struct ReferrerHost;

impl ReferrerHost {
    const WWW: &'static str = "www.";

    /// `referrer` 为空、解析不出主机、或是站内跳转时返回 `None`。
    pub fn of(referrer: Option<&str>, page_hostname: &str) -> Option<String> {
        let raw = referrer?.trim();
        if raw.is_empty() {
            return None;
        }
        let url = Url::parse(raw).ok()?;
        let host = Self::normalize(url.host_str()?);
        if host.is_empty() || host == Self::normalize(page_hostname) {
            return None;
        }
        Some(host)
    }

    fn normalize(host: &str) -> String {
        let lowered = host.trim_end_matches('.').to_ascii_lowercase();
        match lowered.strip_prefix(Self::WWW) {
            Some(rest) => rest.to_owned(),
            None => lowered,
        }
    }
}
