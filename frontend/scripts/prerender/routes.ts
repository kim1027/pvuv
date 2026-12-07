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
   */
  static readonly ALL: readonly PrerenderRoute[] = [
    { path: '/', h1: 'required' },
    { path: '/docs', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/install-analytics-script', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/track-conversion-goals', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/set-up-conversion-funnel', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/track-logged-in-users', h1: 'required', lastmod: '2026-12-07' },
    { path: '/docs/traffic-sources-report', h1: 'required', lastmod: '2026-12-07' },
    { path: '/pricing', h1: 'required', lastmod: '2026-12-03' },
    // 免费工具页（2026-12-07 起，设计稿 T1）
    { path: '/utm-builder', h1: 'required', lastmod: '2026-12-07' },
    // 另三张工具页（2026-12-07 同批，设计稿 T2–T4）
    { path: '/conversion-funnel-calculator', h1: 'required', lastmod: '2026-12-07' },
    { path: '/conversion-rate-calculator', h1: 'required', lastmod: '2026-12-07' },
    { path: '/crawler-user-agents', h1: 'required', lastmod: '2026-12-07' },
    { path: '/terms', h1: 'required', lastmod: '2026-12-07' },
    { path: '/privacy', h1: 'required', lastmod: '2026-12-06' },
  ];

  /** 给 `vite.config.ts` 的 `pages`。 */
  static paths(): string[] {
    return PrerenderRoutes.ALL.map((route) => route.path);
  }
}
