use uvmeter_core::classify::channel::{ChannelClassifier, ChannelInput};
use uvmeter_core::page::page_url::PageUrl;

use crate::modules::tool::domain::ChannelCheck;
use crate::modules::tool::error::ToolError;

/// 公开工具的计算。不读库、不落库，接口不要登录，所以只做有上限的纯计算。
#[derive(Debug, Clone, Default)]
pub struct ToolService {
    channels: ChannelClassifier,
}

impl ToolService {
    /// `url` 的字节上限。公开接口防滥用：比常见浏览器地址栏与 CDN 的 URL 上限都宽，正常的 UTM 链接远到不了。
    const MAX_URL_BYTES: usize = 2048;

    pub fn new() -> Self {
        Self::default()
    }

    /// 这条落地页链接被点开时，报表会把这次访问归到哪个渠道。
    ///
    /// 照消费端的做法：`PageUrl` 解析 UTM 与点击 ID → `ChannelClassifier`。`referrer_host` 恒为 `None`：
    /// 工具只看链接本身；真实访问还可能因来源主机落到更靠前的渠道（如不带 medium 的链接从 Gmail 点开算 Email）。
    pub fn check_channel(&self, url: &str) -> Result<ChannelCheck, ToolError> {
        if url.len() > Self::MAX_URL_BYTES {
            return Err(ToolError::UrlInvalid);
        }
        let page = PageUrl::parse(url.trim()).ok_or(ToolError::UrlInvalid)?;
        let medium = page.utm_medium.as_deref();
        let channel = self.channels.classify(&ChannelInput {
            referrer_host: None,
            utm_source: page.utm_source.as_deref(),
            utm_medium: medium,
            click_id_type: page.click_id_type.as_deref(),
        });
        Ok(ChannelCheck {
            channel: channel.as_str(),
            medium_known: medium.is_none_or(|m| self.channels.medium_known(m)),
            medium_suggestion: medium.and_then(|m| self.channels.closest_medium(m)),
        })
    }
}
