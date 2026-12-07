/* tslint:disable */
/* eslint-disable */

/**
 * 名录全表的一行：多一列 `needle`（判定用的小写子串，页面「LOOK FOR」一列）。
 */
export class CatalogEntry {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 同 [`KnownCrawlerView::category`]。
     */
    readonly category: string;
    readonly name: string;
    readonly needle: string;
    readonly operator: string;
}

/**
 * 一次检查的结果。`is_crawler` 为假时 `matched` 与 `known` 都是 `undefined`。
 */
export class CrawlerCheckResult {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly is_crawler: boolean;
    readonly known: KnownCrawlerView | undefined;
    /**
     * 要高亮的那段：认得出名字时是名录的子串（「Matched “googlebot”」），否则是判定关键词（「bot」）。
     */
    readonly matched: MatchedSpan | undefined;
}

/**
 * 导出给 JS 的入口（只有静态方法；JS 侧 `Crawlers.check(ua)` / `Crawlers.catalog()`）。
 */
export class Crawlers {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 名录全表，按判定顺序（第一个命中的算数），27 条。
     */
    static catalog(): CatalogEntry[];
    /**
     * 判定一条 User-Agent，与线上同一顺序：先 `CrawlerMatcher` 定「算不算爬虫」，算了才去名录认名字
     * （源站看板也是只对已判为 crawler 的 UA 认名字，`modules/stats/breakdown.rs`）。
     *
     * 空串照 core 的规则不是爬虫。去掉粘贴时带的 `User-Agent:` 前缀属于检查器的输入整理，在前端做，这里收到什么判什么。
     */
    static check(user_agent: string): CrawlerCheckResult;
    /**
     * 「算不算爬虫」的关键词，按判定顺序（`CrawlerMatcher`）。页面列出这几个词，与名录一起进快照。
     */
    static needles(): string[];
}

/**
 * 名录里的一个爬虫。`operator` 是 core 的原文，公开页要不要换说法由前端展示层决定（见 core `CrawlerCatalog::BUILTIN` 的说明）。
 */
export class KnownCrawlerView {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * core `CrawlerCategory::key()` 的写法（`search_engine` / `ai` / `seo_tool` / `link_preview` / `other`）。
     * 给字符串而不是 wasm-bindgen 的枚举：JS 侧拿到的是数字下标，前端还得再对一张表；名录快照（JSON）里也是可读的字。
     */
    readonly category: string;
    readonly name: string;
    readonly operator: string;
}

/**
 * 命中的那段字在输入里的位置，**UTF-16 下标**（JS `String.prototype.slice` 直接可用），左闭右开。
 *
 * 字段都是 `readonly`：结果只给 JS 读，不生成 setter（也省一点体积）。下同。
 */
export class MatchedSpan {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly end: number;
    readonly start: number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_catalogentry_free: (a: number, b: number) => void;
    readonly __wbg_crawlercheckresult_free: (a: number, b: number) => void;
    readonly __wbg_crawlers_free: (a: number, b: number) => void;
    readonly __wbg_get_catalogentry_category: (a: number) => [number, number];
    readonly __wbg_get_catalogentry_name: (a: number) => [number, number];
    readonly __wbg_get_catalogentry_needle: (a: number) => [number, number];
    readonly __wbg_get_catalogentry_operator: (a: number) => [number, number];
    readonly __wbg_get_crawlercheckresult_is_crawler: (a: number) => number;
    readonly __wbg_get_crawlercheckresult_known: (a: number) => number;
    readonly __wbg_get_crawlercheckresult_matched: (a: number) => number;
    readonly __wbg_get_knowncrawlerview_category: (a: number) => [number, number];
    readonly __wbg_get_knowncrawlerview_name: (a: number) => [number, number];
    readonly __wbg_get_knowncrawlerview_operator: (a: number) => [number, number];
    readonly __wbg_get_matchedspan_end: (a: number) => number;
    readonly __wbg_get_matchedspan_start: (a: number) => number;
    readonly __wbg_knowncrawlerview_free: (a: number, b: number) => void;
    readonly __wbg_matchedspan_free: (a: number, b: number) => void;
    readonly crawlers_catalog: () => [number, number];
    readonly crawlers_check: (a: number, b: number) => number;
    readonly crawlers_needles: () => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
