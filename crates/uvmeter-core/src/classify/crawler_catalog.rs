use std::ops::Range;

/// 一个叫得出名字的爬虫：展示名、运营方，以及是不是 AI 爬虫。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct KnownCrawler {
    /// 爬虫自报的名字（按它官方文档的大小写），例如 `Googlebot`。
    pub name: &'static str,
    /// 谁在跑它，例如 `Google Search`。控制台原样显示；公开页另有映射（见 [`CrawlerCatalog::BUILTIN`] 上的说明）。
    pub operator: &'static str,
    /// AI 公司为训练模型或给 AI 答案检索网页而跑的爬虫（工具页 T4 的「AI 爬虫」提示用，设计稿 `CrawlerCheckCard` T4a，2026-12-07）。
    ///
    /// 只标运营方**官方文档写明**用于 AI 训练 / AI 检索的（2026-12-07 核对）；拿不准的不标，宁可少标：
    /// 标了的会在公开页上被说成「多半不跑脚本、你可能看不到它」。
    pub ai: bool,
}

impl KnownCrawler {
    /// 普通爬虫（搜索引擎、SEO 工具、链接预览）。
    const fn new(name: &'static str, operator: &'static str) -> Self {
        Self { name, operator, ai: false }
    }

    /// AI 爬虫，标准见 [`Self::ai`] 字段。
    const fn new_ai(name: &'static str, operator: &'static str) -> Self {
        Self { name, operator, ai: true }
    }
}

/// 爬虫名录：把已判为 crawler 的 User-Agent 归到一个具体的名字上，供看板「Crawlers by name」与工具页 T4 展示。
///
/// 与 [`crate::classify::crawler::CrawlerMatcher`] 分开：那边决定「算不算爬虫」（影响判定与计数，改它要谨慎），
/// 这里只决定「叫什么名字」（纯展示，名单随时可以加）。两者变化的原因不同，所以不合并；
/// 名录里认不出的爬虫照样是 crawler，只是在看板上归入「其他爬虫」。
///
/// 与 `CrawlerMatcher` 同一约束：只做小写子串匹配，不用正则。
/// 这份名录是唯一的一份：源站看板直接用，公开工具页经 `crates/uvmeter-wasm` 编成 wasm 用（2026-12-07 用户定「只有一份名单」）。
#[derive(Debug, Clone)]
pub struct CrawlerCatalog {
    entries: &'static [(&'static str, KnownCrawler)],
}

impl CrawlerCatalog {
    /// 内置名录：(小写子串, 名字)。**按顺序取第一个命中**，所以更具体的写在前面
    /// （例如 `adsbot-google` 要在任何以 `google` 结尾的条目之前）。
    /// 名字只收各家公开文档里写明的 UA 标记；不在这里的照样计为 crawler。
    ///
    /// ⚠️ `Mediapartners-Google` 的运营方写的是 `Google AdSense`，控制台照此显示；公开页在 AdSense 功能上线前一律不提 AdSense
    /// （`docs/product.md`），所以工具页在**展示层**把它显示成 `Google`（2026-12-07 用户定），这里不改。
    ///
    /// AI 标记（2026-12-07 核对各家官方说明）：GPTBot / OAI-SearchBot（OpenAI：训练 / ChatGPT 搜索）、ClaudeBot（Anthropic：训练）、
    /// PerplexityBot（Perplexity：AI 搜索索引）、Amazonbot（Amazon 官方页写明 “may be used to train Amazon AI models”）。
    /// 下面「AI」一节里**不标**的：Bytespider（ByteDance 没有官方说明，「用于训练」只见于第三方报道）、
    /// CCBot（Common Crawl 是非营利的公开语料库，官方页没说 AI；语料被拿去训练不等于它是 AI 公司的爬虫）。
    const BUILTIN: &'static [(&'static str, KnownCrawler)] = &[
        // 搜索引擎
        ("adsbot-google", KnownCrawler::new("AdsBot-Google", "Google Ads")),
        ("mediapartners-google", KnownCrawler::new("Mediapartners-Google", "Google AdSense")),
        ("googlebot", KnownCrawler::new("Googlebot", "Google Search")),
        ("bingbot", KnownCrawler::new("Bingbot", "Microsoft Bing")),
        ("yandexbot", KnownCrawler::new("YandexBot", "Yandex")),
        ("baiduspider", KnownCrawler::new("Baiduspider", "Baidu")),
        ("duckduckbot", KnownCrawler::new("DuckDuckBot", "DuckDuckGo")),
        ("applebot", KnownCrawler::new("Applebot", "Apple")),
        ("petalbot", KnownCrawler::new("PetalBot", "Huawei Petal Search")),
        ("slurp", KnownCrawler::new("Slurp", "Yahoo")),
        // AI（标准见上；Bytespider、CCBot 放在这一节但不标 ai）
        ("oai-searchbot", KnownCrawler::new_ai("OAI-SearchBot", "OpenAI")),
        ("gptbot", KnownCrawler::new_ai("GPTBot", "OpenAI")),
        ("claudebot", KnownCrawler::new_ai("ClaudeBot", "Anthropic")),
        ("perplexitybot", KnownCrawler::new_ai("PerplexityBot", "Perplexity")),
        ("bytespider", KnownCrawler::new("Bytespider", "ByteDance")),
        ("amazonbot", KnownCrawler::new_ai("Amazonbot", "Amazon")),
        ("ccbot", KnownCrawler::new("CCBot", "Common Crawl")),
        // SEO 工具
        ("ahrefsbot", KnownCrawler::new("AhrefsBot", "Ahrefs")),
        ("semrushbot", KnownCrawler::new("SemrushBot", "Semrush")),
        ("mj12bot", KnownCrawler::new("MJ12bot", "Majestic")),
        ("dotbot", KnownCrawler::new("DotBot", "Moz")),
        // 社交 / 聊天的链接预览
        ("facebookexternalhit", KnownCrawler::new("facebookexternalhit", "Meta link previews")),
        ("twitterbot", KnownCrawler::new("Twitterbot", "X link previews")),
        ("linkedinbot", KnownCrawler::new("LinkedInBot", "LinkedIn link previews")),
        ("slackbot", KnownCrawler::new("Slackbot", "Slack link previews")),
        ("discordbot", KnownCrawler::new("Discordbot", "Discord link previews")),
        ("telegrambot", KnownCrawler::new("TelegramBot", "Telegram link previews")),
    ];

    /// 认出 UA 是哪个爬虫；认不出（或没有 UA）返回 `None`。
    pub fn identify(&self, user_agent: Option<&str>) -> Option<KnownCrawler> {
        self.locate(user_agent).map(|(crawler, _)| crawler)
    }

    /// 同 [`Self::identify`]，另给出命中子串在原 UA 上的字节区间（工具页 T4 高亮「Matched “googlebot”」用）。
    /// 只做 ASCII 小写，字节偏移不变，小写串上的区间可以直接用在原串上。
    ///
    /// 示例（文档测试，`cargo test -p uvmeter-core` 会跑；仓库禁自由函数，用例写在这里）：
    ///
    /// ```
    /// use uvmeter_core::classify::crawler_catalog::CrawlerCatalog;
    ///
    /// let catalog = CrawlerCatalog::default();
    /// let ua = "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot";
    /// let (gpt, at) = catalog.locate(Some(ua)).unwrap();
    /// assert_eq!((gpt.name, gpt.operator, gpt.ai), ("GPTBot", "OpenAI", true));
    /// assert_eq!(&ua[at], "GPTBot");
    /// // 先列的更具体的条目优先：AdsBot-Google 不会被认成别的
    /// let ads = catalog.identify(Some("AdsBot-Google (+http://www.google.com/adsbot.html)")).unwrap();
    /// assert_eq!((ads.name, ads.ai), ("AdsBot-Google", false));
    /// let google = catalog.identify(Some("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).unwrap();
    /// assert!(!google.ai);
    /// // 不标 ai 的两个（理由见 BUILTIN 上的说明）
    /// assert!(!catalog.identify(Some("CCBot/2.0 (https://commoncrawl.org/faq/)")).unwrap().ai);
    /// assert!(!catalog.identify(Some("Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)")).unwrap().ai);
    /// // 名录外的爬虫、浏览器、没有 UA
    /// assert_eq!(catalog.locate(Some("Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)")), None);
    /// assert_eq!(catalog.locate(None), None);
    /// // 全表 27 条，标 ai 的 5 条
    /// assert_eq!(catalog.entries().count(), 27);
    /// assert_eq!(catalog.entries().filter(|(_, c)| c.ai).count(), 5);
    /// ```
    pub fn locate(&self, user_agent: Option<&str>) -> Option<(KnownCrawler, Range<usize>)> {
        let lowered = user_agent?.to_ascii_lowercase();
        self.entries.iter().find_map(|(needle, crawler)| {
            lowered.find(needle).map(|start| (*crawler, start..start + needle.len()))
        })
    }

    /// 全表，按判定顺序：(小写子串, 名字)。工具页 T4 的名录表格（「LOOK FOR」一列就是子串）用。
    pub fn entries(&self) -> impl Iterator<Item = (&'static str, KnownCrawler)> + '_ {
        self.entries.iter().copied()
    }
}

impl Default for CrawlerCatalog {
    fn default() -> Self {
        Self {
            entries: Self::BUILTIN,
        }
    }
}
