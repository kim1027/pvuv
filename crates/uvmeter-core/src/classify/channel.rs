use serde::{Deserialize, Serialize};

/// 一次访问从哪类渠道来（设计稿 12.1 Channels，系统设计 `docs/design/2026-12-04-site-reports.md` §5）。
///
/// 线上（接口、`t_visits.channel`）存的是 [`Channel::as_str`] 的值，首字母大写、与界面显示一致，改名就是契约变更。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Channel {
    Paid,
    Email,
    Social,
    Search,
    Referral,
    Direct,
}

impl Channel {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Paid => "Paid",
            Self::Email => "Email",
            Self::Social => "Social",
            Self::Search => "Search",
            Self::Referral => "Referral",
            Self::Direct => "Direct",
        }
    }
}

/// 判渠道要用的、一次访问**第一条事件**上的事实。
#[derive(Debug, Clone, Copy, Default)]
pub struct ChannelInput<'a> {
    /// 已规范化的来源主机（小写、去 `www.`、站内跳转为 `None`），见 [`crate::page::referrer_host::ReferrerHost`]。
    pub referrer_host: Option<&'a str>,
    pub utm_source: Option<&'a str>,
    pub utm_medium: Option<&'a str>,
    /// `PageUrl` 认出的点击 ID 参数名（`gclid` …）。
    pub click_id_type: Option<&'a str>,
}

/// 渠道规则：按 Paid → Email → Social → Search → Referral → Direct 的优先级取第一个命中的。
///
/// 放在 core（边缘与源站共用一份），理由同打分引擎：规则只写一次。站点表是静态数据，与 `CrawlerCatalog` 同样的组织方式；
/// 只做小写比较与后缀匹配，不用正则（core 要编进 wasm，体积敏感）。
///
/// 与系统设计初稿的差异：**`fbclid` 单独不算 Paid**。Facebook 给所有外链（包括自然分享）都加 fbclid，只看它会把大量自然流量
/// 记成广告；`gclid` / `msclkid` / `ttclid` 只出现在广告点击上，可以直接算。带 fbclid 的访问由 `utm_medium`（投放时通常会带）
/// 或来源主机（facebook → Social）决定。`ref` 参数是通用的推荐码，也不算。
#[derive(Debug, Clone, Default)]
pub struct ChannelClassifier;

impl ChannelClassifier {
    /// 只在广告点击上出现的点击 ID。
    const PAID_CLICK_IDS: &'static [&'static str] = &["gclid", "msclkid", "ttclid"];
    const PAID_MEDIUMS: &'static [&'static str] = &[
        "cpc", "ppc", "paid", "paidsearch", "paid_search", "paid-search", "paidsocial", "paid_social", "paid-social", "display",
        "cpm", "banner", "retargeting", "affiliate",
    ];
    const EMAIL_MEDIUMS: &'static [&'static str] = &["email", "e-mail", "e_mail", "newsletter"];
    const SOCIAL_MEDIUMS: &'static [&'static str] = &["social", "social-network", "social_network", "social-media", "social_media", "sm"];
    const SEARCH_MEDIUMS: &'static [&'static str] = &["organic"];

    /// 网页邮箱与邮件客户端（含 Android 应用来源 `android-app://com.google.android.gm`）。后缀匹配。
    const EMAIL_HOSTS: &'static [&'static str] = &[
        "mail.google.com", "com.google.android.gm", "outlook.live.com", "outlook.office.com", "outlook.office365.com",
        "mail.yahoo.com", "mail.proton.me", "mail.aol.com", "mail.qq.com", "mail.163.com", "mail.yandex.ru", "fastmail.com",
    ];
    /// 社交站点：后缀匹配（`l.facebook.com` 命中 `facebook.com`）。
    const SOCIAL_HOSTS: &'static [&'static str] = &[
        "facebook.com", "fb.com", "messenger.com", "instagram.com", "threads.net", "t.co", "x.com", "twitter.com", "reddit.com",
        "linkedin.com", "lnkd.in", "youtube.com", "youtu.be", "tiktok.com", "bsky.app", "mastodon.social", "tumblr.com",
        "quora.com", "discord.com", "t.me", "whatsapp.com", "weibo.com", "vk.com", "snapchat.com", "medium.com",
        "news.ycombinator.com", "com.reddit.frontpage", "com.linkedin.android",
    ];
    /// 带国别顶级域的品牌（`pinterest.co.uk`、`pinterest.de`）：主机里有这个标签、且它前面最多一个 `www` / `m` / `l`。
    const SOCIAL_BRANDS: &'static [&'static str] = &["pinterest", "facebook"];
    /// 搜索引擎：后缀匹配。
    const SEARCH_HOSTS: &'static [&'static str] = &[
        "bing.com", "duckduckgo.com", "search.yahoo.com", "search.brave.com", "ecosia.org", "baidu.com", "naver.com", "so.com",
        "sogou.com", "seznam.cz", "startpage.com", "qwant.com", "perplexity.ai", "kagi.com", "com.google.android.googlequicksearchbox",
    ];
    /// 带国别顶级域的搜索品牌（`google.co.uk`、`yandex.ru`）。规则同 [`Self::SOCIAL_BRANDS`]，所以 `docs.google.com`、
    /// `mail.google.com` 不算搜索（后者在邮箱表里先命中）。
    const SEARCH_BRANDS: &'static [&'static str] = &["google", "yandex", "yahoo"];
    /// 品牌标签前允许的子域。
    const BRAND_PREFIXES: &'static [&'static str] = &["www", "m", "l", "lm"];
    /// `utm_source` 直接写平台名时（`utm_source=facebook`）也认。
    const SOCIAL_SOURCES: &'static [&'static str] = &[
        "facebook", "fb", "instagram", "ig", "twitter", "x", "linkedin", "pinterest", "reddit", "youtube", "tiktok", "threads",
        "bluesky", "mastodon",
    ];

    pub fn classify(&self, input: &ChannelInput<'_>) -> Channel {
        let medium = input.utm_medium.map(str::to_ascii_lowercase);
        let source = input.utm_source.map(str::to_ascii_lowercase);
        let medium_in = |list: &[&str]| medium.as_deref().is_some_and(|m| list.contains(&m));
        let host = input.referrer_host;

        if input.click_id_type.is_some_and(|id| Self::PAID_CLICK_IDS.contains(&id)) || medium_in(Self::PAID_MEDIUMS) {
            return Channel::Paid;
        }
        if medium_in(Self::EMAIL_MEDIUMS)
            || source.as_deref().is_some_and(|s| s.contains("newsletter"))
            || host.is_some_and(|h| Self::has_suffix(h, Self::EMAIL_HOSTS))
        {
            return Channel::Email;
        }
        if medium_in(Self::SOCIAL_MEDIUMS)
            || source.as_deref().is_some_and(|s| Self::SOCIAL_SOURCES.contains(&s))
            || host.is_some_and(|h| Self::has_suffix(h, Self::SOCIAL_HOSTS) || Self::is_brand(h, Self::SOCIAL_BRANDS))
        {
            return Channel::Social;
        }
        if medium_in(Self::SEARCH_MEDIUMS) || host.is_some_and(|h| Self::has_suffix(h, Self::SEARCH_HOSTS) || Self::is_brand(h, Self::SEARCH_BRANDS)) {
            return Channel::Search;
        }
        // 有外部来源、或带了 UTM 却不属于以上的，都算 Referral（设计稿 12.1 页脚的说法）
        if host.is_some() || source.is_some() || medium.is_some() {
            return Channel::Referral;
        }
        Channel::Direct
    }

    /// `host` 等于表中某项，或是它的子域。
    fn has_suffix(host: &str, list: &[&str]) -> bool {
        list.iter().any(|domain| {
            host == *domain || host.strip_suffix(domain).is_some_and(|rest| rest.ends_with('.'))
        })
    }

    /// 主机里某个非末尾的标签是品牌名，且它前面没有标签或只有一个允许的前缀（`www.google.co.uk` 是，`docs.google.com` 不是）。
    fn is_brand(host: &str, brands: &[&str]) -> bool {
        let labels: Vec<&str> = host.split('.').collect();
        let Some(last) = labels.len().checked_sub(1) else {
            return false;
        };
        labels[..last].iter().enumerate().any(|(i, label)| {
            brands.contains(label) && (i == 0 || (i == 1 && Self::BRAND_PREFIXES.contains(&labels[0])))
        })
    }
}
