use std::ops::Range;

/// 识别自报身份的爬虫 User-Agent。
///
/// 只做小写子串匹配，刻意不用正则：将来会支持导入外部爬虫目录，不可信的正则可能在
/// 每条事件上触发灾难性回溯（参考实现 §6.6 的同一约束）。
#[derive(Debug, Clone)]
pub struct CrawlerMatcher {
    needles: &'static [&'static str],
}

impl CrawlerMatcher {
    /// 内置关键词，均为小写。`bot`/`spider`/`crawl` 覆盖绝大多数规范命名的爬虫。
    ///
    /// `HeadlessChrome`、`python-requests`、`curl` 这类脚本 UA 刻意不放在这里：它们不是
    /// 「自报身份的爬虫」而是脚本流量，应当计入 bot，后续作为单独的服务端信号实现。
    const BUILTIN_NEEDLES: &'static [&'static str] = &[
        "bot", "spider", "crawl", "slurp", "facebookexternalhit", "mediapartners-google",
    ];

    /// UA 缺失不算爬虫：缺 UA 交给其他信号判断，避免把隐私浏览器误归类。
    ///
    /// 与 [`Self::find`] 同一条规则（就是「找得到命中位置」），边缘打分与工具页检查器不会各算各的。
    pub fn matches(&self, user_agent: Option<&str>) -> bool {
        self.find(user_agent).is_some()
    }

    /// 命中的位置：**按关键词顺序**取第一个出现在 UA 里的关键词，返回它第一次出现处的字节区间（在原 UA 上，不是小写后的）。
    ///
    /// 给工具页 T4 检查器高亮「命中的那段字」用（设计稿 `CrawlerCheckCard`，2026-12-07）。按关键词顺序而不是按最靠左，
    /// 是因为判定本来就是「列表里第一个命中的」，高亮的应当是判定所依据的那一个。
    /// 只做 ASCII 小写，字节偏移不变，所以小写串上的区间可以直接用在原串上；`None` 与 [`Self::matches`] 为假完全对应。
    ///
    /// 示例（文档测试，`cargo test -p uvmeter-core` 会跑；仓库禁自由函数，用例写在这里）：
    ///
    /// ```
    /// use uvmeter_core::classify::crawler::CrawlerMatcher;
    ///
    /// let m = CrawlerMatcher::default();
    /// let ua = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
    /// assert_eq!(m.find(Some(ua)).map(|r| &ua[r]), Some("bot")); // Googlebot 里的 bot，不是网址里那个
    /// assert!(m.matches(Some(ua)));
    /// // 大小写不敏感，区间落在原串上
    /// let slurp = "Mozilla/5.0 (compatible; Yahoo! Slurp)";
    /// assert_eq!(m.find(Some(slurp)).map(|r| &slurp[r]), Some("Slurp"));
    /// // 前面有非 ASCII 字符时仍是字节区间
    /// assert_eq!(m.find(Some("é Spider")), Some(3..9));
    /// // 浏览器、脚本浏览器、空串、没有 UA 都不是爬虫
    /// let chrome = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    /// assert_eq!(m.find(Some(chrome)), None);
    /// assert_eq!(m.find(Some("Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0.0.0")), None);
    /// assert_eq!(m.find(Some("")), None);
    /// assert_eq!(m.find(None), None);
    /// assert!(!m.matches(None));
    /// ```
    pub fn find(&self, user_agent: Option<&str>) -> Option<Range<usize>> {
        let lowered = user_agent?.to_ascii_lowercase();
        self.needles
            .iter()
            .find_map(|needle| lowered.find(needle).map(|start| start..start + needle.len()))
    }

    /// 判定用的关键词（小写），按判定顺序。工具页 T4「A CRAWLER IF THE USER AGENT CONTAINS」与问答里列出这几个词用
    /// （经 wasm 的名录快照，2026-12-07）：页面上的词与判定是同一份，不手抄。
    pub fn needles(&self) -> impl Iterator<Item = &'static str> + '_ {
        self.needles.iter().copied()
    }
}

impl Default for CrawlerMatcher {
    fn default() -> Self {
        Self {
            needles: Self::BUILTIN_NEEDLES,
        }
    }
}
