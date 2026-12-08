import type { ContentLanguage } from '../../src/core/locale/domain';
import { PageLanguage } from '../../src/core/locale/page-language';
import type { PrerenderRoute } from './domain';

/**
 * 公开、可收录的路由清单（照 museify 的 `PrerenderRoutes`）：`vite build` 预渲染哪几页、sitemap / `llms.txt` / `.md` 写哪几页，
 * 都只从这里读。
 *
 * ## 加一页
 *
 * 1. `src/routes/` 加路由文件（**不写** `ssr: false`：那是应用页的标记），`head()` 用 `PublicHead.of({ path, title, description })`；
 * 2. 往 {@link ALL} 加一条，`config/routes.ts` 也加上；
 * 3. 那一页恰好一个 `<h1>`，至少有一个别的公开页链到它（页头 / 页脚 / 相关页）—— 否则构建检查失败。
 *
 * 1、2 两处漏了 `bun run routes:check`（在 `bun run lint` 里）会报。要登录的页面、登录页、404 **不进这里**（它们是 `noindex` 的 SPA 外壳）。
 *
 * ⚠️ 本文件被 `vite.config.ts` 直接引用：不 import `@/…`（Vite 打包配置文件时不认 tsconfig 的 paths），路径写字面量。
 */
export class PrerenderRoutes {
  /**
   * lastmod 只写真知道哪天变的：定价是 2026-12-03 写成的，安装指南 2026-12-05 加了「Goals & revenue」一节、2026-12-07 把它与
   * 「Signed-in users」搬去新的文档页（同日加 `/docs` 总览与四篇功能文档，各页 `seo.ts` 的 updated 与这里一致），
   * 条款与隐私 2026-12-05 把发信服务商从 Resend 换成 Cloudflare、2026-12-06 补上邮箱 + 密码登录与 Turnstile
   * （各页 `seo.ts` / 各文件的 `updated`，改文时一起改），条款 2026-12-07 又改了一次（去掉广告防护的两句、Eligibility 补上邮箱 + 密码）；
   * 工具页 `/utm-builder` 2026-12-07 上线，同日另三张（漏斗计算器、转化率计算器、爬虫 UA）同批上线；首页文案常随版本小改，不写。
   * 2026-12-08 补长尾词（设计稿 `SeoCopyReview`）：改了文的安装指南、目标、漏斗、来源报表四篇，UTM / 转化率 / 爬虫三张工具页，
   * 加了第六篇的总览，lastmod 都到这天；中文定价页的首段也改了，但定价英文没动、两种语言共用一条，不为它改日期。
   */
  private static readonly ENGLISH: readonly PrerenderRoute[] = [
    { path: '/', h1: 'required' },
    { path: '/docs', h1: 'required', lastmod: '2026-12-08' },
    { path: '/docs/install-analytics-script', h1: 'required', lastmod: '2026-12-08' },
    // 第六篇文档（2026-12-08，设计稿 06c）：排在安装指南之后，与文档目录同序
    { path: '/docs/track-button-clicks', h1: 'required', lastmod: '2026-12-08' },
    { path: '/docs/track-conversion-goals', h1: 'required', lastmod: '2026-12-08' },
    { path: '/docs/set-up-conversion-funnel', h1: 'required', lastmod: '2026-12-08' },
    { path: '/docs/track-logged-in-users', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/traffic-sources-report', h1: 'required', lastmod: '2026-12-08' },
    { path: '/pricing', h1: 'required', lastmod: '2026-12-03' },
    // 免费工具页（2026-12-07 起，设计稿 T1）
    { path: '/utm-builder', h1: 'required', lastmod: '2026-12-08' },
    // 另三张工具页（2026-12-07 同批，设计稿 T2–T4）
    { path: '/conversion-funnel-calculator', h1: 'required', lastmod: '2026-12-07' },
    { path: '/conversion-rate-calculator', h1: 'required', lastmod: '2026-12-08' },
    { path: '/crawler-user-agents', h1: 'required', lastmod: '2026-12-08' },
    { path: '/terms', h1: 'required', lastmod: '2026-12-07' },
    { path: '/privacy', h1: 'required', lastmod: '2026-12-06' },
  ];

  /**
   * 各语言译本第一次上线的日子（sitemap 的 lastmod 不早于它：译本是那天才有的内容）。中文公开页 2026-12-07 第 2 期。
   * 英文页之后改了文、译本跟着改时，英文那条的 lastmod 更晚，取两者里晚的那个（{@link translated}）。
   */
  private static readonly TRANSLATED_ON: Readonly<Partial<Record<ContentLanguage, string>>> = { zh: '2026-12-07' };

  /**
   * 全部要收录的页，顺序就是 sitemap / `llms-full.txt` 的顺序：英文一组（{@link ENGLISH}），然后每种**已发布**的别的语言一组
   * （照英文那份加前缀，`PageLanguage.published`；2026-12-07 i18n 第 2 期起有中文）。排在英文之后：加一种语言不打乱英文页的顺序
   * （英文的 sitemap 与 `llms.txt` 只在末尾多出中文，照 meme 的 `PrerenderRoutes`）。
   * `PageLanguage.PUBLIC` 与 {@link ENGLISH} 由 `routes:check` 核对一致；`src/routes/zh/*` 同样由它核对。
   */
  static readonly ALL: readonly PrerenderRoute[] = [
    ...PrerenderRoutes.ENGLISH,
    ...PageLanguage.published()
      .filter((language) => language !== PageLanguage.DEFAULT)
      .flatMap((language) => PrerenderRoutes.ENGLISH.map((route) => PrerenderRoutes.translated(route, language))),
  ];

  /** 英文的一条在某种语言下的那条：地址加前缀；lastmod 取英文那条与译本上线日里晚的（首页英文就不写，译本也不写）。 */
  private static translated(route: PrerenderRoute, language: ContentLanguage): PrerenderRoute {
    const since = PrerenderRoutes.TRANSLATED_ON[language];
    const lastmod = route.lastmod && since && since > route.lastmod ? since : route.lastmod;
    return { ...route, path: PageLanguage.pathIn(language, route.path), ...(lastmod ? { lastmod } : {}) };
  }

  /** 给 `vite.config.ts` 的 `pages`。 */
  static paths(): string[] {
    return PrerenderRoutes.ALL.map((route) => route.path);
  }
}
