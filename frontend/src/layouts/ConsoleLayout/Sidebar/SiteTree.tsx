import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Link } from '@/core/router';
import type { ReportSearchState } from '@/core/report/report-search';
import { type SitePage, SitePages } from '@/core/site/site-pages';
import { Cx } from '@/core/ui/cx';
import { NavRow, NavRowLook } from '@/layouts/ConsoleLayout/Sidebar/NavRow';
import type { Site } from '@/repositories/sites/schema';

/** 树里的分组：ANALYTICS / CONVERSIONS 有小标题，SITE（Settings & code）在一条分隔线下面、没有标题。 */
class SiteTreeGroups {
  static readonly HEADED = [
    { group: 'ANALYTICS', head: 'console.sidebar.analytics' },
    { group: 'CONVERSIONS', head: 'console.sidebar.conversions' },
  ] as const;
}

/**
 * YOUR SITES 里的一个站点（设计稿 W0 SidebarV2 + KitV2 12「Tree」，2026-12-08 用户「确认」）。
 *
 * 站点行：名字 14 + 域名 12 muted。打开的站点是当前页的**父级**、不是当前行：ink 600、没有底色，名字最多两行再省略（其余一行）；
 * 都带 title 显示全名与全部域名。打开时下面挂一条 1px 树线，分组标题与各页都挂在线右边、同一缩进——站点 → 页只有一级缩进。
 * 原来是「卡片 + pl-3 + 每项 px-3」三层缩进叠在一起，站点名与二级菜单的归属看不清（用户说的「层级和缩进乱」）。
 *
 * 分组标题：英文 mono 大写 11 / 0.1em（与 YOUR SITES 同号）；中文由 `tailwind.css` 的 `:lang(zh)` 规则换成正文字体 12 / 600、字距 0（KitV2 07）。
 *
 * @param site 站点
 * @param open 是不是当前打开的站点（展开它的页）
 * @param currentPage 当前是站点下的哪一页（只在 open 时有意义）
 * @param search 报表页之间切换时带上的周期与筛选（W3：筛选属于站点、跨报表保留）
 */
export const SiteTree: React.FC<{ site: Site; open: boolean; currentPage: SitePage; search: ReportSearchState }> = ({
  site,
  open,
  currentPage,
  search,
}) => {
  const domains = site.allowed_domains;
  const domain = domains.length > 1 ? `${domains[0]} +${domains.length - 1}` : domains[0];
  return (
    <div className="flex flex-col">
      <Link
        to="/sites/$siteId"
        params={{ siteId: site.site_id }}
        // 站点行指向 Overview：只在 Overview 上算激活（TanStack 缺省前缀匹配会让它在每个子页都带 aria-current）。
        // 在 Overview 上它与 Overview 那一行同指当前页，两者都带 aria-current 是对的；视觉上的「当前行」只有 NavRow 那一行
        activeOptions={NavRowLook.ACTIVE}
        title={`${site.name} · ${domains.join(', ')}`}
        className={Cx.join(
          'flex w-full flex-col items-start gap-0.5 rounded-input px-3 py-2 no-underline hover:bg-surface hover:text-ink',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
          open ? 'text-ink' : 'text-body',
        )}
      >
        <span
          className={Cx.join(
            'max-w-full text-sm leading-[1.3]',
            open ? 'line-clamp-2 font-semibold [overflow-wrap:anywhere]' : 'truncate font-medium',
          )}
        >
          {site.name}
        </span>
        <span className="max-w-full truncate text-xs text-muted">{domain}</span>
      </Link>
      {open ? (
        <div className="mt-0.5 mb-2 ml-[19px] flex flex-col gap-px border-l border-line pl-[9px]">
          {SiteTreeGroups.HEADED.map(({ group, head }, index) => (
            <div key={group} className="flex flex-col gap-px">
              <span
                className={Cx.join(
                  'px-2.5 pb-1 font-mono text-[11px] tracking-[0.1em] text-muted',
                  index === 0 ? 'pt-1.5' : 'pt-3',
                )}
              >
                <FormattedMessage id={head} />
              </span>
              {SitePages.group(group).map((page) => (
                <SitePageRow key={page.key} page={page} siteId={site.site_id} current={page.key === currentPage.key} search={search} />
              ))}
            </div>
          ))}
          <span aria-hidden="true" className="mt-1.5 mr-2.5 mb-[5px] h-px bg-line" />
          <SitePageRow page={SitePages.of('settings')} siteId={site.site_id} current={currentPage.key === 'settings'} search={search} />
        </div>
      ) : null}
    </div>
  );
};

/**
 * 站点下的一页。报表页（11–17）带上周期与筛选；04 与设置页不带（它们不认这些参数，带了地址也是噪音）。
 */
const SitePageRow: React.FC<{ page: SitePage; siteId: string; current: boolean; search: ReportSearchState }> = ({
  page,
  siteId,
  current,
  search,
}) => (
  <NavRow to={page.to} params={{ siteId }} search={page.report ? search : undefined} current={current} level="page">
    <FormattedMessage {...page.label} />
  </NavRow>
);
