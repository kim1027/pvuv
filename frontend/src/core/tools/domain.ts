/**
 * 免费工具页（2026-12-07 用户「4 做，其他的按建议」：每个长尾词一张真能用的工具页，第一张是 `/utm-builder`）的类型。
 * 规则与行为在同目录的类里（`UtmLink`），这里只放形状。
 */

/** UTM 生成器里除了网址之外的五个参数（设计稿 T1 `UtmBuilderCard`）。前三个必填，后两个可选。 */
export type UtmTag = 'source' | 'medium' | 'campaign' | 'term' | 'content';

/** 生成器的一组输入：网址 + 五个参数，都是用户原样敲的字（未去空白）。 */
export interface UtmFields {
  readonly url: string;
  readonly source: string;
  readonly medium: string;
  readonly campaign: string;
  readonly term: string;
  readonly content: string;
}

/** 网址框的三种状态：空着 · 不是一个完整的 http(s) 网址（设计稿 T1a）· 可用。 */
export type UtmAddressState = 'empty' | 'invalid' | 'ok';

/**
 * 名录里的一个爬虫（工具页 T4，设计稿 `CrawlerCheckCard` / `ToolCrawlerAgents`，2026-12-07）。数据来自 `uvmeter-core` 的
 * `CrawlerCatalog`（经 wasm，`CrawlerCheck`），字段同 core。
 *
 * ⚠️ `operator` 是 core 原文：`Mediapartners-Google` 那条写的是 `Google AdSense`，公开页在 AdSense 上线前一律不提
 * （`docs/product.md`），展示层要显示成 `Google`（2026-12-07 用户定）；控制台照原文。
 */
export interface KnownCrawlerInfo {
  /** 爬虫自报的名字，按官方大小写，如 `Googlebot`。 */
  readonly name: string;
  readonly operator: string;
  /** AI 公司的训练 / 检索爬虫（只标官方写明的，标准见 core `KnownCrawler::ai`）。设计稿 T4a 的「You may never see this one」看它。 */
  readonly ai: boolean;
}

/** 名录全表的一行：多一列判定用的小写子串（页面「LOOK FOR」一列）。顺序即判定顺序。 */
export interface CrawlerCatalogRow extends KnownCrawlerInfo {
  readonly needle: string;
}

/** 命中的那段字在 `user_agent` 里的位置，UTF-16 下标（`String.prototype.slice` 直接可用），左闭右开。 */
export interface CrawlerMatchSpan {
  readonly start: number;
  readonly end: number;
}

/** 检查器对一段输入的判定（与 Uvmeter 线上同一套规则）。 */
export interface CrawlerCheckOutcome {
  /** 实际判定的那段字：去掉首尾空白与粘贴时带的 `User-Agent:` 前缀后的输入；`matched` 的下标就落在它上面。 */
  readonly user_agent: string;
  /** 是否去掉了 `User-Agent:` 前缀（设计稿 T4e 要给一行提示）。 */
  readonly header_removed: boolean;
  readonly is_crawler: boolean;
  /** 要高亮的那段：认得出名字时是名录的子串（「Matched “googlebot”」），否则是判定关键词（「bot」）；不是爬虫时为 `null`。 */
  readonly matched: CrawlerMatchSpan | null;
  /** 名录里的名字；不是爬虫、或是名录外的爬虫（看板上归「Other crawlers」）时为 `null`。 */
  readonly known: KnownCrawlerInfo | null;
}
