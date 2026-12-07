//! 浏览器里用的 uvmeter-core 薄绑定（wasm-bindgen）。
//!
//! 工具页 T4 `/crawler-user-agents` 的爬虫检查器（设计稿 `CrawlerCheckCard` / `ToolCrawlerAgents`，2026-12-07）要给出与
//! Uvmeter 线上完全相同的判定，所以直接调 core 的 [`CrawlerMatcher`] 与 [`CrawlerCatalog`]：名单只有一份
//! （用户 2026-12-07「绝不手抄第三份」）。这里只做三件事：组合两步判定、把 Rust 的字节区间换成 JS 的 UTF-16 下标、
//! 把 `&'static str` 拷成 JS 字符串。不写任何匹配规则。
//!
//! 导出的都是 `#[wasm_bindgen] impl` 里的静态方法（仓库禁自由函数，`rules/no-free-function.yml`；宏展开出来的导出函数
//! 不在源码里，`sg scan` 看不到，也不需要开口子）。字段名用 snake_case，与前后端接口的约定一致。

use std::ops::Range;

use uvmeter_core::classify::crawler::CrawlerMatcher;
use uvmeter_core::classify::crawler_catalog::{CrawlerCatalog, KnownCrawler};
use wasm_bindgen::prelude::wasm_bindgen;

/// 命中的那段字在输入里的位置，**UTF-16 下标**（JS `String.prototype.slice` 直接可用），左闭右开。
#[wasm_bindgen]
#[derive(Debug, Clone, Copy)]
///
/// 字段都是 `readonly`：结果只给 JS 读，不生成 setter（也省一点体积）。下同。
pub struct MatchedSpan {
    #[wasm_bindgen(readonly)]
    pub start: u32,
    #[wasm_bindgen(readonly)]
    pub end: u32,
}

/// 名录里的一个爬虫。`operator` 是 core 的原文，公开页要不要换说法由前端展示层决定（见 core `CrawlerCatalog::BUILTIN` 的说明）。
#[wasm_bindgen(getter_with_clone)]
#[derive(Debug, Clone)]
pub struct KnownCrawlerView {
    #[wasm_bindgen(readonly)]
    pub name: String,
    #[wasm_bindgen(readonly)]
    pub operator: String,
    /// core `CrawlerCategory::key()` 的写法（`search_engine` / `ai` / `seo_tool` / `link_preview` / `other`）。
    /// 给字符串而不是 wasm-bindgen 的枚举：JS 侧拿到的是数字下标，前端还得再对一张表；名录快照（JSON）里也是可读的字。
    #[wasm_bindgen(readonly)]
    pub category: String,
}

/// 名录全表的一行：多一列 `needle`（判定用的小写子串，页面「LOOK FOR」一列）。
#[wasm_bindgen(getter_with_clone)]
#[derive(Debug, Clone)]
pub struct CatalogEntry {
    #[wasm_bindgen(readonly)]
    pub needle: String,
    #[wasm_bindgen(readonly)]
    pub name: String,
    #[wasm_bindgen(readonly)]
    pub operator: String,
    /// 同 [`KnownCrawlerView::category`]。
    #[wasm_bindgen(readonly)]
    pub category: String,
}

/// 一次检查的结果。`is_crawler` 为假时 `matched` 与 `known` 都是 `undefined`。
#[wasm_bindgen(getter_with_clone)]
#[derive(Debug, Clone)]
pub struct CrawlerCheckResult {
    #[wasm_bindgen(readonly)]
    pub is_crawler: bool,
    /// 要高亮的那段：认得出名字时是名录的子串（「Matched “googlebot”」），否则是判定关键词（「bot」）。
    #[wasm_bindgen(readonly)]
    pub matched: Option<MatchedSpan>,
    #[wasm_bindgen(readonly)]
    pub known: Option<KnownCrawlerView>,
}

/// 导出给 JS 的入口（只有静态方法；JS 侧 `Crawlers.check(ua)` / `Crawlers.catalog()`）。
#[wasm_bindgen]
pub struct Crawlers;

#[wasm_bindgen]
impl Crawlers {
    /// 判定一条 User-Agent，与线上同一顺序：先 `CrawlerMatcher` 定「算不算爬虫」，算了才去名录认名字
    /// （源站看板也是只对已判为 crawler 的 UA 认名字，`modules/stats/breakdown.rs`）。
    ///
    /// 空串照 core 的规则不是爬虫。去掉粘贴时带的 `User-Agent:` 前缀属于检查器的输入整理，在前端做，这里收到什么判什么。
    pub fn check(user_agent: &str) -> CrawlerCheckResult {
        let matcher = CrawlerMatcher::default();
        let Some(keyword) = matcher.find(Some(user_agent)) else {
            return CrawlerCheckResult { is_crawler: false, matched: None, known: None };
        };
        let located = CrawlerCatalog::default().locate(Some(user_agent));
        let span = located.as_ref().map_or(keyword, |(_, span)| span.clone());
        CrawlerCheckResult {
            is_crawler: true,
            matched: Some(Self::utf16_span(user_agent, span)),
            known: located.map(|(crawler, _)| Self::view(crawler)),
        }
    }

    /// 名录全表，按判定顺序（第一个命中的算数），27 条。
    pub fn catalog() -> Vec<CatalogEntry> {
        CrawlerCatalog::default()
            .entries()
            .map(|(needle, crawler)| CatalogEntry {
                needle: needle.to_owned(),
                name: crawler.name.to_owned(),
                operator: crawler.operator.to_owned(),
                category: crawler.category.key().to_owned(),
            })
            .collect()
    }

    /// 「算不算爬虫」的关键词，按判定顺序（`CrawlerMatcher`）。页面列出这几个词，与名录一起进快照。
    pub fn needles() -> Vec<String> {
        CrawlerMatcher::default().needles().map(str::to_owned).collect()
    }

    fn view(crawler: KnownCrawler) -> KnownCrawlerView {
        KnownCrawlerView {
            name: crawler.name.to_owned(),
            operator: crawler.operator.to_owned(),
            category: crawler.category.key().to_owned(),
        }
    }

    /// core 给的是 UTF-8 字节区间，JS 字符串按 UTF-16 编址：UA 里只要有一个非 ASCII 字符（粘贴来的引号、全角空格），
    /// 直接拿字节偏移去 `slice` 就会高亮错位。区间两端落在字符边界上（core 只在 ASCII 关键词处切），可以安全切片。
    fn utf16_span(text: &str, bytes: Range<usize>) -> MatchedSpan {
        let start = text[..bytes.start].encode_utf16().count();
        let len = text[bytes].encode_utf16().count();
        // UA 不会长到 4G 个 UTF-16 单元；真超了也只影响高亮，饱和到 u32::MAX 而不是 panic
        let start = u32::try_from(start).unwrap_or(u32::MAX);
        MatchedSpan { start, end: start.saturating_add(u32::try_from(len).unwrap_or(u32::MAX)) }
    }
}
