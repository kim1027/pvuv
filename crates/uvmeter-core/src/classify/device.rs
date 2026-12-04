use serde::{Deserialize, Serialize};

/// 设备类型（设计稿 13.2 Devices、16.3 按设备分组；`t_events.device`）。线上值是 [`Device::as_str`]。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Device {
    Phone,
    Tablet,
    Desktop,
}

impl Device {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Phone => "phone",
            Self::Tablet => "tablet",
            Self::Desktop => "desktop",
        }
    }
}

/// 按屏幕宽度（CSS 像素）分桶，没有宽度时退回 UA 里的移动端标记。
///
/// 先看宽度：它是 SDK 实测的，比 UA 可靠（iPadOS 默认报桌面版 Safari 的 UA）。阈值与常见的响应式断点一致。
/// 都没有时返回 `None`，报表里归到 Unknown，不猜成桌面。
pub struct DeviceClassifier;

impl DeviceClassifier {
    /// 小于它算手机（CSS 像素）。
    const PHONE_BELOW: i32 = 768;
    /// 小于它算平板。
    const TABLET_BELOW: i32 = 1024;

    pub fn classify(screen_width: Option<i32>, user_agent: Option<&str>) -> Option<Device> {
        if let Some(width) = screen_width.filter(|w| *w > 0) {
            return Some(match width {
                w if w < Self::PHONE_BELOW => Device::Phone,
                w if w < Self::TABLET_BELOW => Device::Tablet,
                _ => Device::Desktop,
            });
        }
        let ua = user_agent?;
        // 顺序要紧：Android 平板的 UA 不带 Mobile，iPad 的 UA 里也有 Mobile
        if ua.contains("iPad") || ua.contains("Tablet") {
            return Some(Device::Tablet);
        }
        if ua.contains("Mobi") {
            return Some(Device::Phone);
        }
        if ua.contains("Android") {
            return Some(Device::Tablet);
        }
        if ua.contains("Windows") || ua.contains("Macintosh") || ua.contains("X11") || ua.contains("CrOS") {
            return Some(Device::Desktop);
        }
        None
    }
}
