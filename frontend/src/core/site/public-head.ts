import type { ContentLanguage } from '@/core/locale/domain';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { SiteUrl } from '@/core/site/site-url';

/** 一个公开页 `<head>` 里各页不同的那几项。 */
export interface PublicHeadInput {
  /** 站内路径，与 `scripts/prerender/routes.ts` 里登记的逐字一致。 */
  readonly path: string;
  readonly title: string;
  /** meta description；构建检查超过 160 字符会警告（搜索结果大约截在那里）。 */
  readonly description: string;
  /** 结构化数据（JSON-LD），每项一个 `<script type="application/ld+json">`。 */
  readonly jsonLd?: readonly object[];
}

/**
 * 公开页（预渲染、可收录）`<head>` 的统一写法，路由的 `head()` 调它。构建后一步（`scripts/prerender/snapshot-check.ts`）逐页核对的
 * 正是这里写出的东西，所以新公开页一律走这里，不各自手写：
 *
 * - canonical 与 og:url = `SiteUrl.canonical(path)`（正式站绝对地址，预览站上也指向正式站）；
 * - `robots: index, follow` 写在 HTML 里；预览域名由 Worker 整站加 `X-Robots-Tag: noindex`（响应头更严，搜索引擎取严的那个）；
 * - `<link rel="alternate" type="text/markdown">` 指向这一页的 `.md`（GEO，构建后一步写出那份文件）；
 * - **各语言版本**（2026-12-07 i18n 第 2 期，系统设计 §2 / §4）：按地址推出这一页在各已发布语言下的地址（`PageLanguage.alternates`），
 *   每种语言一组 hreflang（中文 `zh-CN` + `zh`，与 sitemap 同一份 `PageLanguage.hreflangs`）、自指也写、`x-default` 指英文；`og:locale` 是这一页的语言，
 *   其余语言写 `og:locale:alternate`。按地址算、不按 `IntlProvider`：`head()` 里读不到它（§2）。这几项都**追加在原有各项之后**，
 *   英文页与改前相比只多这几行。
 */
export class PublicHead {
  /**
   * @param input 这一页的地址、标题、描述与结构化数据（`path` 是这一页自己的地址，中文页带 `/zh`）
   * @returns TanStack 路由 `head()` 要的对象
   */
  static of(input: PublicHeadInput) {
    const url = SiteUrl.canonical(input.path);
    const language = PageLanguage.ofPath(input.path);
    const alternates = PageLanguage.alternates(input.path);
    return {
      meta: [
        { title: input.title },
        { name: 'description', content: input.description },
        { name: 'robots', content: 'index, follow' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: SiteConfig.NAME },
        { property: 'og:title', content: input.title },
        { property: 'og:description', content: input.description },
        { property: 'og:url', content: url },
        { name: 'twitter:card', content: 'summary' },
        ...PublicHead.ogLocales(language, alternates),
      ],
      links: [
        { rel: 'canonical', href: url },
        { rel: 'alternate', type: 'text/markdown', href: SiteUrl.markdown(input.path) },
        ...PageLanguage.hreflangs(input.path).map(({ hreflang, path }) => ({
          rel: 'alternate',
          hrefLang: hreflang,
          href: SiteUrl.canonical(path),
        })),
      ],
      scripts: (input.jsonLd ?? []).map((data) => ({ type: 'application/ld+json', children: JSON.stringify(data) })),
    };
  }

  /** `og:locale`（这一页的语言）与 `og:locale:alternate`（其余已发布语言）。只有一种语言时同样不写。 */
  private static ogLocales(language: ContentLanguage, alternates: ReturnType<typeof PageLanguage.alternates>) {
    if (alternates.length < 2) return [];
    return [
      { property: 'og:locale', content: LocaleTags.og(language) },
      ...alternates
        .filter((one) => one.language !== language)
        .map((one) => ({ property: 'og:locale:alternate', content: LocaleTags.og(one.language) })),
    ];
  }
}
