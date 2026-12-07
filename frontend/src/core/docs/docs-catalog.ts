import type { DocsEntry, DocsPath } from '@/core/docs/domain';

/**
 * 公开文档的目录：哪几页、什么顺序、导航里叫什么（2026-12-07，按任务分 5 页 + `/docs` 总览）。
 * 左侧「DOCS」导航、总览卡片、文末「Related」、页头页脚都从这里读，加一页只改这里（外加 `docs/standards/seo-geo.md` 的三处登记）。
 *
 * 放在 core 而不是某个 page：外壳（`layouts/DocsLayout`）、总览页、各文章页、页头页脚都要用，页面之间不互相引用。
 */
export class DocsCatalog {
  // 小标题与说明照设计稿 06h（`DocsHub.dc.html` 的 DOCS 清单，2026-12-07）逐字抄；改文案两边一起改
  static readonly HUB: DocsEntry = {
    path: '/docs',
    nav: 'Overview',
    kicker: 'DOCS',
    blurb: 'What you can measure in Uvmeter and where to start.',
  };

  static readonly INSTALL: DocsEntry = {
    path: '/docs/install-analytics-script',
    nav: 'Install guide',
    kicker: 'SETUP',
    blurb:
      'Add one script tag to your site, check that visits arrive, and send your first event. Also: single-page apps, keeping pages out, the honeypot link, your own domain and cookies.',
  };

  static readonly GOALS: DocsEntry = {
    path: '/docs/track-conversion-goals',
    nav: 'Goals & revenue',
    kicker: 'CONVERSIONS',
    blurb: 'Turn a page or an event into a goal, add revenue, and see which sources bring the people who convert. Conversions from bots are kept apart.',
  };

  static readonly FUNNELS: DocsEntry = {
    path: '/docs/set-up-conversion-funnel',
    nav: 'Funnels',
    kicker: 'CONVERSIONS',
    blurb: 'Line up 2 to 8 steps, in one visit or within 7 days, and see where people drop off on the way.',
  };

  static readonly USERS: DocsEntry = {
    path: '/docs/track-logged-in-users',
    nav: 'Signed-in users & retention',
    kicker: 'PEOPLE',
    blurb: 'Call identify() after sign-in and reset() after sign-out, then read weekly cohorts and who comes back.',
  };

  static readonly TRAFFIC: DocsEntry = {
    path: '/docs/traffic-sources-report',
    nav: 'Traffic sources & quality',
    kicker: 'REPORTS',
    blurb:
      'Channels, UTM campaigns, entry and exit pages, your audience, the clean / suspect / bot / crawler split, the last 30 minutes, and filters.',
  };

  /** 文章页的顺序（不含总览）：导航、总览卡片按这个排；安装是第一步。 */
  static readonly ARTICLES: readonly DocsEntry[] = [
    DocsCatalog.INSTALL,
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
