/**
 * SEO 脚本（`bun run seo:*`）的词汇表。类型与实现分文件（同 `scripts/prerender/domain.ts`）。
 * 检查结果沿用构建检查的 `CheckIssue`（`scripts/prerender/domain.ts`）：线上巡检与构建检查报的是同一种东西。
 */

/**
 * 选词计划里「这个词应当出现在哪」的位置，取值是有限的这六个（选词核对 `KeywordCheck` 逐个去对应的那段文字里找）：
 *
 * - `title`：`<title>`；`h1`：全部 `<h1>`；`description`：meta description；
 * - `h2h3`：全部 `<h2>` / `<h3>`（H2 按人会怎么问来写，长尾词落在这里）；
 * - `firstParagraph`：`<main>` 里第一个非空 `<p>`（GEO「首段直接回答」，AI 摘取与精选摘要摘的那一段）；
 * - `body`：`<main>` 的全部文字（页头页脚是全站外壳，不算这一页说过）。
 */
export type KeywordZone = 'title' | 'h1' | 'description' | 'h2h3' | 'firstParagraph' | 'body';

/** 一个词与它至少要出现的位置（每个位置都要命中；至少一个位置，空表在类型上就写不出来）。 */
export interface PlannedKeyword {
  /** 英文页按小写、连字符当空格比；中文页按原样子串比（`KeywordCheck`）。 */
  readonly term: string;
  readonly zones: readonly [KeywordZone, ...KeywordZone[]];
}

/** 一张公开页的选词（`docs/standards/seo-geo.md`「现在的公开页」那张表的机器版，见 `keyword-plan.ts`）。 */
export interface PageKeywordPlan {
  /** 站内路径，与 `PrerenderRoutes.ALL` 逐字一致（中文页带 `/zh`）。 */
  readonly path: string;
  /** 没有主词的页（品牌导航、法律文件）写空表：表示「看过了、不打词」，与「忘了登记」区分开。 */
  readonly keywords: readonly PlannedKeyword[];
}

/** 本站公开页用到的 JSON-LD 类型（`core/site/structured-data.ts` 写出的那几种；表外的类型写进计划会编译不过）。 */
export type SchemaType =
  | 'SoftwareApplication'
  | 'WebApplication'
  | 'FAQPage'
  | 'TechArticle'
  | 'CollectionPage'
  | 'ItemList'
  | 'Offer'
  | 'BreadcrumbList';

/** 一页 HTML 按 {@link KeywordZone} 切好的文字（实体已解码、空白已合并），选词核对与长度检查都读它。 */
export type PageZones = Readonly<Record<KeywordZone, string>>;

/** 标题 / 描述长度的建议范围（字符数，含 ` — Uvmeter` 后缀）。不写 `max` 的表示上限由别处管（见 `LiveCheck.LENGTHS`）。 */
export interface LengthRange {
  readonly min: number;
  readonly max?: number;
}

/** 一次 GET 的结果（`seo:live` 不跟随跳转：跳转本身就是要查的东西）。 */
export interface LiveResponse {
  /** 网络错误时是 0。 */
  readonly status: number;
  /** 只有 200 才读正文，其余为空。 */
  readonly body: string;
  readonly headers: Headers;
  /** 网络错误的说明；正常时为空。 */
  readonly error: string;
}
