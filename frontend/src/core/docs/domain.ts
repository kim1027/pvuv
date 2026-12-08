import type { MessageDescriptor } from 'react-intl';

/**
 * 公开文档的地址（2026-12-07 用户「加上一下内页，分别说明，每个功能点，如何使用」→ 按任务分 5 页 + 总览）。
 * 写成字面量联合：TanStack `Link` 的 `to` 要静态可知的地址，拼出来的字符串它认不出。
 * 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条），选词见 `docs/seo/2026-12-07-docs-guides-serp.md`。
 */
export type DocsPath =
  | '/docs'
  | '/docs/install-analytics-script'
  // 2026-12-08 第六篇（用户「把这些 seo 问题都优先解决」，设计稿 06c；选词见 `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.4）
  | '/docs/track-button-clicks'
  | '/docs/track-conversion-goals'
  | '/docs/set-up-conversion-funnel'
  | '/docs/track-logged-in-users'
  | '/docs/traffic-sources-report';

/**
 * 一个文档页在导航、总览卡片、文末「Related」里共用的几样文字。文字在语言包 `docs.catalog.*`（2026-12-07 i18n 第 1 期），
 * 这里只放 key：组件里 `intl.formatMessage(entry.nav)`。
 */
export interface DocsEntry {
  readonly path: DocsPath;
  /** 左侧「DOCS」导航与面包屑里的短名 */
  readonly nav: MessageDescriptor;
  /** 总览卡片的等宽小标题（设计稿 06h：SETUP / CONVERSIONS / PEOPLE / REPORTS） */
  readonly kicker: MessageDescriptor;
  /** 总览卡片与文末「Related」的说明（设计稿 06h 的原文） */
  readonly blurb: MessageDescriptor;
}

/** 文档页左侧「ON THIS PAGE」的一项：锚点 id（发布后不改）与目录里的字（语言包 key）。 */
export interface DocsTocItem {
  readonly id: string;
  readonly label: MessageDescriptor;
}

/** 一篇文档文章的 SEO 事实：title / H1 / description / 更新日期，`DocsArticleSeo` 据此出 `<head>` 与结构化数据。 */
export interface DocsArticleMeta {
  readonly path: DocsPath;
  /** `<title>`：主词靠前、带 ` — Uvmeter` 后缀、约 60 字符内（语言包 key，品牌名写 `{brand}`） */
  readonly title: MessageDescriptor;
  /** 唯一的 H1，也是 TechArticle 的 headline；带品牌（2026-12-07 用户「主搜索词没有带上我们自己的 uvmeter 品牌」） */
  readonly h1: MessageDescriptor;
  /** ≤ 160 字符 */
  readonly description: MessageDescriptor;
  /** 内容最后一次实质改动（ISO 日期）：页面「Updated」、dateModified、sitemap lastmod 三处一致 */
  readonly updated: string;
  /**
   * 首张操作截图（TechArticle 的 `image`，§4b）：截图目录 + 步骤名，地址由 `DocsArticleSeo` 按这一页的语言到清单里找
   * （2026-12-08 中文截图上线：原来存的是写死英文的地址，`/zh` 页的结构化数据会指向英文图）。文章没有截图时不填；清单里还没有那张图时不写 `image`。
   */
  readonly shot?: { readonly page: string; readonly step: string };
}
