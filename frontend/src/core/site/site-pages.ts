/** 站点下的一个页面在导航里的样子。 */
export interface SitePage {
  key: SitePageKey;
  /** 侧栏与面包屑里的名字，也是报表页的标题（W3：报表不在别处重复自己的名字）。 */
  label: string;
  /** 设计稿编号。 */
  num: string;
  group: 'ANALYTICS' | 'CONVERSIONS' | 'SITE';
  /** 报表标题下面那一行（「站点名 · purpose」）。 */
  purpose: string;
  to: SitePagePath;
  /** 走 W3 页头、认地址里的周期与筛选（11–15）；04 与设置页不认。 */
  report: boolean;
  /** W3 页头右边那个主按钮的字（设计稿 SITE_PAGES 的 `action`）；做什么由页面给。 */
  action?: string;
}

export type SitePageKey = 'overview' | 'pages' | 'sources' | 'audience' | 'quality' | 'goals' | 'funnels' | 'retention' | 'settings';

/** 路由路径（TanStack 的类型化 `to`）。 */
export type SitePagePath =
  | '/sites/$siteId'
  | '/sites/$siteId/pages'
  | '/sites/$siteId/sources'
  | '/sites/$siteId/audience'
  | '/sites/$siteId/quality'
  | '/sites/$siteId/goals'
  | '/sites/$siteId/funnels'
  | '/sites/$siteId/retention'
  | '/sites/$siteId/settings';

/**
 * 站点下的页面清单（设计稿 MainV2 的 `SITE_PAGES`：侧栏、面包屑、报表页头读同一份）。
 *
 * 2026-12-04 第 2 期：ANALYTICS 五页（04 Overview + 11–14）与 Settings & code。2026-12-05 第 3 期：CONVERSIONS 加 15 Goals，第 4 期加 16 Funnels，
 * 第 5 期加 17 Retention —— 没做的页面不进侧栏，不放点了是空页的入口。
 * 设计稿里 04 叫「Overview」（原来侧栏写「Dashboard」，04 现在是几个报表之一）。
 */
export class SitePages {
  static readonly ALL: readonly SitePage[] = [
    { key: 'overview', label: 'Overview', num: '04', group: 'ANALYTICS', purpose: '', to: '/sites/$siteId', report: false },
    {
      key: 'pages',
      label: 'Pages',
      num: '11',
      group: 'ANALYTICS',
      purpose: 'which pages people read, where they land and where they leave',
      to: '/sites/$siteId/pages',
      report: true,
    },
    {
      key: 'sources',
      label: 'Sources',
      num: '12',
      group: 'ANALYTICS',
      purpose: 'where human visitors come from, by channel, site and campaign',
      to: '/sites/$siteId/sources',
      report: true,
    },
    {
      key: 'audience',
      label: 'Audience',
      num: '13',
      group: 'ANALYTICS',
      purpose: 'where people are and what they read on',
      to: '/sites/$siteId/audience',
      report: true,
    },
    {
      key: 'quality',
      label: 'Traffic quality',
      num: '14',
      group: 'ANALYTICS',
      purpose: 'how much of the traffic is human, where the rest comes from and why it was caught',
      to: '/sites/$siteId/quality',
      report: true,
    },
    {
      key: 'goals',
      label: 'Goals',
      num: '15',
      group: 'CONVERSIONS',
      purpose: 'what counts as a conversion, how many humans convert, and which sources bring them',
      to: '/sites/$siteId/goals',
      report: true,
      action: '+ New goal',
    },
    {
      key: 'funnels',
      label: 'Funnels',
      num: '16',
      group: 'CONVERSIONS',
      purpose: 'the steps to a conversion and where people drop out',
      to: '/sites/$siteId/funnels',
      report: true,
      action: '+ New funnel',
    },
    {
      key: 'retention',
      label: 'Retention',
      num: '17',
      group: 'CONVERSIONS',
      purpose: 'whether people come back, and which sources bring the ones who do',
      to: '/sites/$siteId/retention',
      report: true,
    },
    { key: 'settings', label: 'Settings & code', num: '05', group: 'SITE', purpose: '', to: '/sites/$siteId/settings', report: false },
  ];

  static of(key: SitePageKey): SitePage {
    return SitePages.ALL.find((page) => page.key === key) ?? SitePages.ALL[0];
  }

  static group(group: SitePage['group']): SitePage[] {
    return SitePages.ALL.filter((page) => page.group === group);
  }

  /** 当前地址是站点下的哪一页（`/sites/abc/pages` → Pages）；站点首页与认不出的都算 Overview。 */
  static current(pathname: string): SitePage {
    const tail = pathname.replace(/\/+$/, '').split('/')[3];
    return SitePages.ALL.find((page) => page.key === tail) ?? SitePages.of('overview');
  }
}
