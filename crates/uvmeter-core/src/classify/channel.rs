use serde::{Deserialize, Serialize};

/// 一次访问从哪类渠道来（设计稿 12.1 Channels，系统设计 `docs/design/2026-12-04-site-reports.md` §5）。
///
/// 线上（接口、`t_visits.channel`）存的是 [`Channel::as_str`] 的值，首字母大写、与界面显示一致，改名就是契约变更。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Channel {
    Paid,
    Email,
    Social,
    /// 点了 AI 助手（ChatGPT、Perplexity、Gemini …）回答里的链接来的（2026-12-07 用户「4 做」，系统设计 §18）。线上值 `"AI"`。
    Ai,
    Search,
    Referral,
    Direct,
}

impl Channel {
    /// const：源站报表把渠道名当常量用（`ReportRepository::SEARCH`），同 `Verdict::as_str`。
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Paid => "Paid",
            Self::Email => "Email",
            Self::Social => "Social",
            Self::Ai => "AI",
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

/// 渠道规则：按 Paid → Email → Social → AI → Search → Referral → Direct 的优先级取第一个命中的。
///
/// 放在 core（边缘与源站共用一份），理由同打分引擎：规则只写一次。站点表是静态数据，与 `CrawlerCatalog` 同样的组织方式；
/// 只做小写比较与后缀匹配，不用正则（core 要编进 wasm，体积敏感）。源站的 UTM 工具页（`GET /api/tools/channel`）也调这里，
/// 工具页说「会归到哪个渠道」与报表实际归的永远是同一份规则。
///
/// 与系统设计初稿的差异：**`fbclid` 单独不算 Paid**。Facebook 给所有外链（包括自然分享）都加 fbclid，只看它会把大量自然流量
/// 记成广告；`gclid` / `msclkid` / `ttclid` 只出现在广告点击上，可以直接算。带 fbclid 的访问由 `utm_medium`（投放时通常会带）
/// 或来源主机（facebook → Social）决定。`ref` 参数是通用的推荐码，也不算。
///
/// **AI 渠道**（2026-12-07 用户「4 做」，`docs/design/2026-12-04-site-reports.md` §18）：
/// - 排在 Paid / Email / Social 之后：AI 广告带 `utm_medium=cpc` 仍算 Paid，`utm_medium=email` 仍算 Email；
///   排在 Search 之前：`perplexity.ai` 原在搜索表，挪进 AI 表；`gemini.google.com` 本来也不会被 google 品牌规则认成搜索。
/// - 认法两条：来源主机后缀匹配 [`Self::AI_HOSTS`]；或 `utm_source`（小写）正好等于表里某个域名——ChatGPT 给外链加
///   `utm_source=chatgpt.com`，浏览器 / 应用内置浏览器去掉 referrer 时只剩这一条线索。
/// - 认不出的：AI 爬虫抓页面不执行脚本，本来就不进报表；被去掉 referrer 又没带 UTM 的点击仍是 Direct。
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
    /// 写明是引荐的 medium。判渠道时不用单独查它（带了 UTM 又不属于前面几类的本来就落 Referral），
    /// 只为 [`Self::medium_known`]：UTM 工具页「合作方链接」一例用 `utm_medium=referral`，不该被提示成「不认识」（2026-12-07）。
    const REFERRAL_MEDIUMS: &'static [&'static str] = &["referral"];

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
        "sogou.com", "seznam.cz", "startpage.com", "qwant.com", "kagi.com", "com.google.android.googlequicksearchbox",
    ];
    /// AI 助手（2026-12-07，§18）：后缀匹配，也拿来比 `utm_source`。只放核对过网页版真实地址的：
    /// `chat.openai.com` 是 ChatGPT 的旧地址（仍有旧链接与书签，不放整个 `openai.com`，那里是官网与开发者文档）；
    /// `com.openai.chatgpt` 是 ChatGPT 安卓应用的 `android-app://` 来源；`kimi.moonshot.cn` 是 Kimi 改到 `kimi.com` 之前的地址。
    /// §18 列过的 `phind.com` 不放：Phind 已于 2026-01 停服，没有新的外链。
    const AI_HOSTS: &'static [&'static str] = &[
        "chatgpt.com", "chat.openai.com", "com.openai.chatgpt", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com",
        "claude.ai", "chat.deepseek.com", "chat.mistral.ai", "grok.com", "meta.ai", "you.com", "poe.com", "kimi.com",
        "kimi.moonshot.cn", "doubao.com",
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
    /// 认识的全部 `utm_medium`（各渠道的 medium 表），给 [`Self::medium_known`] / [`Self::closest_medium`] 用；
    /// 顺序即判定顺序，几个候选一样近时取靠前的。
    const MEDIUM_TABLES: &'static [&'static [&'static str]] =
        &[Self::PAID_MEDIUMS, Self::EMAIL_MEDIUMS, Self::SOCIAL_MEDIUMS, Self::SEARCH_MEDIUMS, Self::REFERRAL_MEDIUMS];
    /// 「你是不是想写 …」最多容忍的编辑距离（工具页接口契约，2026-12-07）。
    const MAX_SUGGEST_DISTANCE: usize = 2;

    /// 示例（文档测试，`cargo test -p uvmeter-core` 会跑；仓库禁自由函数，单元测试函数也不例外，所以用例写在这里）：
    ///
    /// ```
    /// use uvmeter_core::classify::channel::{Channel, ChannelClassifier, ChannelInput};
    ///
    /// let c = ChannelClassifier;
    /// let from = |host| ChannelInput { referrer_host: Some(host), ..ChannelInput::default() };
    /// assert_eq!(c.classify(&from("chatgpt.com")), Channel::Ai);
    /// assert_eq!(c.classify(&from("perplexity.ai")), Channel::Ai);
    /// assert_eq!(c.classify(&from("gemini.google.com")), Channel::Ai);
    /// assert_eq!(c.classify(&from("google.co.uk")), Channel::Search);
    /// assert_eq!(c.classify(&from("t.co")), Channel::Social);
    /// assert_eq!(c.classify(&from("example.org")), Channel::Referral);
    /// // 没有 referrer、只带 ChatGPT 自己加的 utm_source
    /// let utm = ChannelInput { utm_source: Some("ChatGPT.com"), ..ChannelInput::default() };
    /// assert_eq!(c.classify(&utm), Channel::Ai);
    /// // AI 助手里的广告仍算 Paid
    /// let ad = ChannelInput { referrer_host: Some("chatgpt.com"), utm_medium: Some("cpc"), ..ChannelInput::default() };
    /// assert_eq!(c.classify(&ad), Channel::Paid);
    /// let gclid = ChannelInput { click_id_type: Some("gclid"), ..ChannelInput::default() };
    /// assert_eq!(c.classify(&gclid), Channel::Paid);
    /// assert_eq!(c.classify(&ChannelInput::default()), Channel::Direct);
    /// ```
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
        if host.is_some_and(|h| Self::has_suffix(h, Self::AI_HOSTS)) || source.as_deref().is_some_and(|s| Self::AI_HOSTS.contains(&s)) {
            return Channel::Ai;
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

    /// `utm_medium` 是否在某张渠道的 medium 表里（不分大小写）。不认识的 medium 照样能判（多半落 Referral），
    /// 这里只给 UTM 工具页提示「这个 medium 报表不认识」用。
    ///
    /// ```
    /// use uvmeter_core::classify::channel::ChannelClassifier;
    ///
    /// assert!(ChannelClassifier.medium_known("Email"));
    /// assert!(!ChannelClassifier.medium_known("emial"));
    /// assert!(ChannelClassifier.medium_known("referral"));
    /// ```
    pub fn medium_known(&self, medium: &str) -> bool {
        let medium = medium.to_ascii_lowercase();
        Self::MEDIUM_TABLES.iter().any(|table| table.contains(&medium.as_str()))
    }

    /// 不认识的 `utm_medium` 最像哪个认识的（编辑距离 ≤ 2，一样近取判定顺序靠前的）；认识的、或都不像的返回 `None`。
    ///
    /// 距离上限还按候选长度减半：否则 `x`、`ab` 这种短词离 `sm`、`cpc` 都在 2 以内，会给出莫名其妙的建议。
    ///
    /// ```
    /// use uvmeter_core::classify::channel::ChannelClassifier;
    ///
    /// assert_eq!(ChannelClassifier.closest_medium("emial"), Some("email"));
    /// assert_eq!(ChannelClassifier.closest_medium("Socail"), Some("social"));
    /// assert_eq!(ChannelClassifier.closest_medium("email"), None);
    /// assert_eq!(ChannelClassifier.closest_medium("x"), None);
    /// assert_eq!(ChannelClassifier.closest_medium("podcast"), None);
    /// ```
    pub fn closest_medium(&self, medium: &str) -> Option<&'static str> {
        if self.medium_known(medium) {
            return None;
        }
        let medium: Vec<char> = medium.to_ascii_lowercase().chars().collect();
        Self::MEDIUM_TABLES
            .iter()
            .flat_map(|table| table.iter().copied())
            .filter_map(|candidate| {
                let limit = Self::MAX_SUGGEST_DISTANCE.min(candidate.len() / 2);
                Self::edit_distance_within(&medium, candidate, limit).map(|distance| (distance, candidate))
            })
            .min_by_key(|(distance, _)| *distance)
            .map(|(_, candidate)| candidate)
    }

    /// Levenshtein 距离，超过 `limit` 时返回 `None`。长度差已超过上限的直接跳过：`url` 限 2048 字节，
    /// 但 medium 可以很长，没必要逐个候选跑满整张表。
    fn edit_distance_within(a: &[char], b: &str, limit: usize) -> Option<usize> {
        let b: Vec<char> = b.chars().collect();
        if a.len().abs_diff(b.len()) > limit {
            return None;
        }
        let mut prev: Vec<usize> = (0..=b.len()).collect();
        for (i, ca) in a.iter().enumerate() {
            let mut row = Vec::with_capacity(b.len() + 1);
            row.push(i + 1);
            for (j, cb) in b.iter().enumerate() {
                let substitute = prev[j] + usize::from(ca != cb);
                row.push(substitute.min(prev[j + 1] + 1).min(row[j] + 1));
            }
            prev = row;
        }
        prev.last().copied().filter(|distance| *distance <= limit)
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
