import type { MessageDescriptor } from 'react-intl';

/**
 * 站点下的一个页面在导航里的样子。文字在语言包 `console.sitePage.<key>.*`（2026-12-07 i18n 第 1 期），这里只放 key：
 * 组件里 `intl.formatMessage(page.label)`。
 */
export interface SitePage {
  key: SitePageKey;
  /** 侧栏与面包屑里的名字，也是报表页的标题（W3：报表不在别处重复自己的名字）。 */
  label: MessageDescriptor;
  /** 设计稿编号。 */
  num: string;
  group: 'ANALYTICS' | 'CONVERSIONS' | 'SITE';
  /** 报表标题下面那一行（「站点名 · purpose」）；04 与设置页没有。 */
  purpose?: MessageDescriptor;
  to: SitePagePath;
  /** 走 W3 页头、认地址里的周期与筛选（11–15）；04 与设置页不认。 */
  report: boolean;
  /** W3 页头右边那个主按钮的字（设计稿 SITE_PAGES 的 `action`）；做什么由页面给。 */
  action?: MessageDescriptor;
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
    { key: 'overview', label: { id: 'console.sitePage.overview' }, num: '04', group: 'ANALYTICS', to: '/sites/$siteId', report: false },
    {
      key: 'pages',
      label: { id: 'console.sitePage.pages' },
      num: '11',
      group: 'ANALYTICS',
      purpose: { id: 'console.sitePage.pages.purpose' },
      to: '/sites/$siteId/pages',
      report: true,
    },
    {
      key: 'sources',
      label: { id: 'console.sitePage.sources' },
      num: '12',
      group: 'ANALYTICS',
      purpose: { id: 'console.sitePage.sources.purpose' },
      to: '/sites/$siteId/sources',
      report: true,
    },
    {
      key: 'audience',
      label: { id: 'console.sitePage.audience' },
      num: '13',
      group: 'ANALYTICS',
      purpose: { id: 'console.sitePage.audience.purpose' },
      to: '/sites/$siteId/audience',
      report: true,
    },
    {
      key: 'quality',
      label: { id: 'console.sitePage.quality' },
      num: '14',
      group: 'ANALYTICS',
      purpose: { id: 'console.sitePage.quality.purpose' },
      to: '/sites/$siteId/quality',
      report: true,
    },
    {
      key: 'goals',
      label: { id: 'console.sitePage.goals' },
      num: '15',
      group: 'CONVERSIONS',
      purpose: { id: 'console.sitePage.goals.purpose' },
      to: '/sites/$siteId/goals',
      report: true,
      action: { id: 'console.sitePage.goals.action' },
    },
    {
      key: 'funnels',
      label: { id: 'console.sitePage.funnels' },
      num: '16',
      group: 'CONVERSIONS',
      purpose: { id: 'console.sitePage.funnels.purpose' },
      to: '/sites/$siteId/funnels',
      report: true,
      action: { id: 'console.sitePage.funnels.action' },
    },
    {
      key: 'retention',
      label: { id: 'console.sitePage.retention' },
      num: '17',
      group: 'CONVERSIONS',
      purpose: { id: 'console.sitePage.retention.purpose' },
      to: '/sites/$siteId/retention',
      report: true,
    },
    { key: 'settings', label: { id: 'console.sitePage.settings' }, num: '05', group: 'SITE', to: '/sites/$siteId/settings', report: false },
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
