import { PageLanguage } from '../src/core/locale/page-language';

/**
 * 应用的全部地址（纯数据，只依赖无依赖的 `PageLanguage` 规则；照 museify 的 `config/routes.ts`）。**路由本身在 `src/routes/` 的文件路由里**，这份清单只给
 * `worker.ts` 用：不是静态文件的请求，地址在清单里就回 SPA 外壳（200），不在就回外壳但状态码 404（客户端画 404 页）。
 *
 * 新加 / 改一条路由时两处一起改（`src/routes/` 与这里），地址逐字一致；`bun run routes:check`（在 `bun run lint` 里）机械核对。
 * `:siteId` 是一段参数。公开页（`/`）也列在这里：它是文件，Worker 本来就直出，列上是为了这份清单就是「全部地址」。
 */
const english: readonly string[] = [
  '/',
  '/docs/install-analytics-script',
  // 文档总览与四篇功能文档（2026-12-07，选词见 docs/seo/2026-12-07-docs-guides-serp.md）
  '/docs',
  '/docs/track-conversion-goals',
  '/docs/set-up-conversion-funnel',
  '/docs/track-logged-in-users',
  '/docs/traffic-sources-report',
  // 第六篇文档（2026-12-08，选词见 docs/seo/2026-12-07-en-home-longtail-serp.md §4.4、docs/seo/2026-12-07-zh-serp.md §8）
  '/docs/track-button-clicks',
  '/pricing',
  // 免费工具页（2026-12-07，选词见 docs/seo/2026-12-07-en-home-longtail-serp.md）
  '/utm-builder',
  // 另三张工具页（2026-12-07 同批，选词见 docs/seo/2026-12-07-tool-pages-serp.md）
  '/conversion-funnel-calculator',
  '/conversion-rate-calculator',
  '/crawler-user-agents',
  '/terms',
  '/privacy',
  '/login',
  '/oauth/callback',
  // 邮箱 + 密码登录（2026-12-05，设计稿 02k–02r）
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/sites',
  '/sites/:siteId',
  // 站点报表 11–14（2026-12-04 第 2 期）
  '/sites/:siteId/pages',
  '/sites/:siteId/sources',
  '/sites/:siteId/audience',
  '/sites/:siteId/quality',
  // 15 Goals（2026-12-05 第 3 期）
  '/sites/:siteId/goals',
  // 16 Funnels（2026-12-05 第 4 期）
  '/sites/:siteId/funnels',
  // 17 Retention（2026-12-05 第 5 期）
  '/sites/:siteId/retention',
  '/sites/:siteId/settings',
  '/billing',
];

/**
 * 别的语言的公开页（2026-12-07 i18n 第 2 期起 `/zh/…`）：由 `PageLanguage` 推出（每种已发布语言 × `PageLanguage.PUBLIC`），不手抄；
 * 应用页没有语言前缀。`routes:check` 核对 `src/routes/zh/*` 与这里一一对应。`page-language.ts` 是无依赖的纯规则文件，相对路径引。
 */
const translated: readonly string[] = PageLanguage.published()
  .filter((language) => language !== PageLanguage.DEFAULT)
  .flatMap((language) => PageLanguage.PUBLIC.map((path) => PageLanguage.pathIn(language, path)));

const routes: readonly string[] = [...english, ...translated];

export default routes;
