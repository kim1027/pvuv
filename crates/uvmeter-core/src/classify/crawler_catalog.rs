use std::ops::Range;

use CrawlerCategory::{Ai, LinkPreview, SearchEngine, SeoTool};

/// 名录里的爬虫按「谁为什么来」分的类（工具页 T4 名录表的分组与检查器的「AI 爬虫」提示用，设计稿 `ToolCrawlerAgents` /
/// `CrawlerCheckCard`，2026-12-07）。
///
/// 2026-12-07 用户定「AI 爬虫 7 个都算」，把原来的 `ai: bool` 换成这个枚举：原来只标运营方官方文档写明用于 AI 的 5 个，
/// Bytespider、CCBot 放在 AI 一节却不标；现在按设计稿的分组，二者都归 [`Self::Ai`]。
/// 分类只影响展示（分组、提示），不影响判定与计数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CrawlerCategory {
    /// 搜索引擎（含 Google 的广告检查爬虫）：很多会渲染页面，所以能跑统计脚本、能在看板上被叫出名字。
    SearchEngine,
    /// AI 公司为训练模型或给 AI 答案检索网页而跑的爬虫：多数**不执行 JavaScript**，所以多半不会出现在 Uvmeter 里
    /// （公开页上会这么说，检查器给出「You may never see this one」）。
    Ai,
    /// SEO 工具：为外链与排名数据全网爬取。
    SeoTool,
    /// 社交 / 聊天应用在有人分享链接时抓页面生成预览。
    LinkPreview,
    /// 以上都不是。现有 27 条里没有用到；名录以后加进来的、归不进上面四类的放这里，公开页的表格多出一组。
    Other,
}

impl CrawlerCategory {
    /// 线上（wasm 导出、前端类型）的写法：snake_case，与前后端接口的字段值约定一致。前端 `CrawlerCategory` 的取值与这里逐字一致。
    pub const fn key(self) -> &'static str {
        match self {
            Self::SearchEngine => "search_engine",
            Self::Ai => "ai",
            Self::SeoTool => "seo_tool",
            Self::LinkPreview => "link_preview",
            Self::Other => "other",
        }
    }
}

/// 一个叫得出名字的爬虫：展示名、运营方、类别。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct KnownCrawler {
    /// 爬虫自报的名字（按它官方文档的大小写），例如 `Googlebot`。
    pub name: &'static str,
    /// 谁在跑它，例如 `Google Search`。控制台原样显示；公开页另有映射（见 [`CrawlerCatalog::BUILTIN`] 上的说明）。
    pub operator: &'static str,
    pub category: CrawlerCategory,
}

impl KnownCrawler {
    const fn new(name: &'static str, operator: &'static str, category: CrawlerCategory) -> Self {
        Self { name, operator, category }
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
    /// 类别（[`CrawlerCategory`]）照设计稿 T4 名录的分组逐条归类（2026-12-07）。AI 一组 7 个：GPTBot / OAI-SearchBot（OpenAI：训练 /
    /// ChatGPT 搜索）、ClaudeBot（Anthropic）、PerplexityBot（AI 搜索索引）、Amazonbot（Amazon 官方页写明 “may be used to train
    /// Amazon AI models”）、Bytespider（ByteDance，「用于训练」见于第三方报道）、CCBot（Common Crawl 的公开语料，常被拿去训练模型）——
    /// 后两个原来因官方没写明而不标 AI，2026-12-07 用户定「7 个都算」。
    const BUILTIN: &'static [(&'static str, KnownCrawler)] = &[
        // 搜索引擎
        ("adsbot-google", KnownCrawler::new("AdsBot-Google", "Google Ads", SearchEngine)),
        ("mediapartners-google", KnownCrawler::new("Mediapartners-Google", "Google AdSense", SearchEngine)),
        ("googlebot", KnownCrawler::new("Googlebot", "Google Search", SearchEngine)),
        ("bingbot", KnownCrawler::new("Bingbot", "Microsoft Bing", SearchEngine)),
        ("yandexbot", KnownCrawler::new("YandexBot", "Yandex", SearchEngine)),
        ("baiduspider", KnownCrawler::new("Baiduspider", "Baidu", SearchEngine)),
        ("duckduckbot", KnownCrawler::new("DuckDuckBot", "DuckDuckGo", SearchEngine)),
        ("applebot", KnownCrawler::new("Applebot", "Apple", SearchEngine)),
        ("petalbot", KnownCrawler::new("PetalBot", "Huawei Petal Search", SearchEngine)),
        ("slurp", KnownCrawler::new("Slurp", "Yahoo", SearchEngine)),
        // AI（7 个，见上）
        ("oai-searchbot", KnownCrawler::new("OAI-SearchBot", "OpenAI", Ai)),
        ("gptbot", KnownCrawler::new("GPTBot", "OpenAI", Ai)),
        ("claudebot", KnownCrawler::new("ClaudeBot", "Anthropic", Ai)),
        ("perplexitybot", KnownCrawler::new("PerplexityBot", "Perplexity", Ai)),
        ("bytespider", KnownCrawler::new("Bytespider", "ByteDance", Ai)),
        ("amazonbot", KnownCrawler::new("Amazonbot", "Amazon", Ai)),
        ("ccbot", KnownCrawler::new("CCBot", "Common Crawl", Ai)),
        // SEO 工具
        ("ahrefsbot", KnownCrawler::new("AhrefsBot", "Ahrefs", SeoTool)),
        ("semrushbot", KnownCrawler::new("SemrushBot", "Semrush", SeoTool)),
        ("mj12bot", KnownCrawler::new("MJ12bot", "Majestic", SeoTool)),
        ("dotbot", KnownCrawler::new("DotBot", "Moz", SeoTool)),
        // 社交 / 聊天的链接预览
        ("facebookexternalhit", KnownCrawler::new("facebookexternalhit", "Meta link previews", LinkPreview)),
        ("twitterbot", KnownCrawler::new("Twitterbot", "X link previews", LinkPreview)),
        ("linkedinbot", KnownCrawler::new("LinkedInBot", "LinkedIn link previews", LinkPreview)),
        ("slackbot", KnownCrawler::new("Slackbot", "Slack link previews", LinkPreview)),
        ("discordbot", KnownCrawler::new("Discordbot", "Discord link previews", LinkPreview)),
        ("telegrambot", KnownCrawler::new("TelegramBot", "Telegram link previews", LinkPreview)),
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
    /// use uvmeter_core::classify::crawler_catalog::{CrawlerCatalog, CrawlerCategory};
    ///
    /// let catalog = CrawlerCatalog::default();
    /// let ua = "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot";
    /// let (gpt, at) = catalog.locate(Some(ua)).unwrap();
    /// assert_eq!((gpt.name, gpt.operator, gpt.category), ("GPTBot", "OpenAI", CrawlerCategory::Ai));
    /// assert_eq!(&ua[at], "GPTBot");
    /// // 先列的更具体的条目优先：AdsBot-Google 不会被认成别的
    /// let ads = catalog.identify(Some("AdsBot-Google (+http://www.google.com/adsbot.html)")).unwrap();
    /// assert_eq!((ads.name, ads.category), ("AdsBot-Google", CrawlerCategory::SearchEngine));
    /// let google = catalog.identify(Some("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).unwrap();
    /// assert_eq!(google.category.key(), "search_engine");
    /// // 2026-12-07 起这两个也算 AI
    /// assert_eq!(catalog.identify(Some("CCBot/2.0 (https://commoncrawl.org/faq/)")).unwrap().category, CrawlerCategory::Ai);
    /// let bytespider = catalog.identify(Some("Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)")).unwrap();
    /// assert_eq!(bytespider.category, CrawlerCategory::Ai);
    /// // 名录外的爬虫、浏览器、没有 UA
    /// assert_eq!(catalog.locate(Some("Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)")), None);
    /// assert_eq!(catalog.locate(None), None);
    /// // 全表 27 条：搜索引擎 10 · AI 7 · SEO 工具 4 · 链接预览 6 · 其它 0
    /// let count = |category| catalog.entries().filter(|(_, c)| c.category == category).count();
    /// assert_eq!(catalog.entries().count(), 27);
    /// assert_eq!(
    ///     [CrawlerCategory::SearchEngine, CrawlerCategory::Ai, CrawlerCategory::SeoTool, CrawlerCategory::LinkPreview, CrawlerCategory::Other]
    ///         .map(count),
    ///     [10, 7, 4, 6, 0]
    /// );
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
