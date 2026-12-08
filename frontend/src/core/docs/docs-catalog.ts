import type { DocsEntry, DocsPath } from '@/core/docs/domain';

/**
 * 公开文档的目录：哪几页、什么顺序、导航里叫什么（2026-12-07，按任务分 5 页 + `/docs` 总览；2026-12-08 加第六篇「按钮点击与表单」）。
 * 左侧「DOCS」导航、总览卡片、文末「Related」、页头页脚都从这里读，加一页只改这里（外加 `docs/standards/seo-geo.md` 的三处登记）。
 *
 * 放在 core 而不是某个 page：外壳（`layouts/DocsLayout`）、总览页、各文章页、页头页脚都要用，页面之间不互相引用。
 */
export class DocsCatalog {
  // 小标题与说明照设计稿 06h（`DocsHub.dc.html` 的 DOCS 清单，2026-12-07）逐字抄进语言包 `docs.catalog.*`；改文案两边一起改
  static readonly HUB: DocsEntry = {
    path: '/docs',
    nav: { id: 'docs.catalog.hub.nav' },
    kicker: { id: 'docs.catalog.hub.kicker' },
    blurb: { id: 'docs.catalog.hub.blurb' },
  };

  static readonly INSTALL: DocsEntry = {
    path: '/docs/install-analytics-script',
    nav: { id: 'docs.catalog.install.nav' },
    kicker: { id: 'docs.catalog.install.kicker' },
    blurb: { id: 'docs.catalog.install.blurb' },
  };

  /** 2026-12-08 第六篇（设计稿 06c `DocsButtonClicks`，Notes OPEN 32：小标题 EVENTS、排在安装指南之后——装好脚本下一步就是发事件）。 */
  static readonly CLICKS: DocsEntry = {
    path: '/docs/track-button-clicks',
    nav: { id: 'docs.catalog.clicks.nav' },
    kicker: { id: 'docs.catalog.clicks.kicker' },
    blurb: { id: 'docs.catalog.clicks.blurb' },
  };

  static readonly GOALS: DocsEntry = {
    path: '/docs/track-conversion-goals',
    nav: { id: 'docs.catalog.goals.nav' },
    kicker: { id: 'docs.catalog.goals.kicker' },
    blurb: { id: 'docs.catalog.goals.blurb' },
  };

  static readonly FUNNELS: DocsEntry = {
    path: '/docs/set-up-conversion-funnel',
    nav: { id: 'docs.catalog.funnels.nav' },
    kicker: { id: 'docs.catalog.funnels.kicker' },
    blurb: { id: 'docs.catalog.funnels.blurb' },
  };

  static readonly USERS: DocsEntry = {
    path: '/docs/track-logged-in-users',
    nav: { id: 'docs.catalog.users.nav' },
    kicker: { id: 'docs.catalog.users.kicker' },
    blurb: { id: 'docs.catalog.users.blurb' },
  };

  static readonly TRAFFIC: DocsEntry = {
    path: '/docs/traffic-sources-report',
    nav: { id: 'docs.catalog.traffic.nav' },
    kicker: { id: 'docs.catalog.traffic.kicker' },
    blurb: { id: 'docs.catalog.traffic.blurb' },
  };

  /** 文章页的顺序（不含总览）：导航、总览卡片按这个排；安装是第一步。 */
  static readonly ARTICLES: readonly DocsEntry[] = [
    DocsCatalog.INSTALL,
    DocsCatalog.CLICKS,
    DocsCatalog.GOALS,
    DocsCatalog.FUNNELS,
    DocsCatalog.USERS,
    DocsCatalog.TRAFFIC,
  ];

  /** 左侧导航：总览在最前。 */
  static readonly NAV: readonly DocsEntry[] = [DocsCatalog.HUB, ...DocsCatalog.ARTICLES];

  /**
   * 文末「Related」：每页链两三个最相关的（目标 ↔ 漏斗：漏斗的步骤与目标同一套规则；登录用户 ↔ 目标：留存与转化常一起看）。
   * 写成表而不是「前一页 / 后一页」：相关性不是线性的。
   */
  private static readonly RELATED: Readonly<Record<DocsPath, readonly DocsEntry[]>> = {
    '/docs': [DocsCatalog.INSTALL, DocsCatalog.GOALS],
    // 安装指南链三篇（设计稿 06 的 RELATED 行）：搬走的两节各有去处，再加读报表
    '/docs/install-analytics-script': [DocsCatalog.GOALS, DocsCatalog.USERS, DocsCatalog.TRAFFIC],
    // 设计稿 06c 的 RELATED：API 参考（安装指南）· 事件发出去之后做成目标 · 出站链接点击在来源报表里读
    '/docs/track-button-clicks': [DocsCatalog.INSTALL, DocsCatalog.GOALS, DocsCatalog.TRAFFIC],
    '/docs/track-conversion-goals': [DocsCatalog.FUNNELS, DocsCatalog.USERS],
    '/docs/set-up-conversion-funnel': [DocsCatalog.GOALS, DocsCatalog.TRAFFIC],
    '/docs/track-logged-in-users': [DocsCatalog.GOALS, DocsCatalog.INSTALL],
    '/docs/traffic-sources-report': [DocsCatalog.INSTALL, DocsCatalog.GOALS],
  };

  /**
   * @param path 当前页
   * @returns 文末「Related」要链的页
   */
  static relatedTo(path: DocsPath): readonly DocsEntry[] {
    return DocsCatalog.RELATED[path];
  }
}
