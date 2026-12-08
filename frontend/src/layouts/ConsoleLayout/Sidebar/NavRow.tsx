import type React from 'react';
import { Link } from '@/core/router';
import type { ReportSearchState } from '@/core/report/report-search';
import type { SitePagePath } from '@/core/site/site-pages';
import { Cx } from '@/core/ui/cx';

/** 两档行：一级（All sites，14px）与站点下的页（挂在树线上，13px）。 */
type NavRowLevel = 'top' | 'page';

/** NavRow 各档、各状态的类（KitV2 12 的尺寸照抄）。 */
export class NavRowLook {
  static readonly BOX: Readonly<Record<NavRowLevel, string>> = {
    top: 'flex items-center gap-2.5 rounded-input px-3 py-2.5 text-sm',
    page: 'block rounded-lg px-2.5 py-1.5 text-[13px] leading-[18px]',
  };
  /**
   * 左侧 3px 竖条：一级压在行自己的左边缘；页压在站点的树线上（树线在行左边 10px：父级 `pl-[9px]` + 1px 线，
   * 所以 -11px 让 3px 竖条正好骑在线上）——当前页属于哪个站点一眼可见。
   */
  static readonly BAR: Readonly<Record<NavRowLevel, string>> = {
    top: 'left-0 top-2.5 bottom-2.5 rounded-r-[2px]',
    page: '-left-[11px] top-1.5 bottom-1.5 rounded-[2px]',
  };
  /** 侧栏链接的「激活」判断：路径整段相等、不看查询串（见 `NavRow` 里的说明；站点行 `SiteTree` 也用它）。 */
  static readonly ACTIVE = { exact: true, includeSearch: false } as const;
  static readonly CURRENT = 'bg-nav-on font-semibold text-brand-soft';
  static readonly REST = 'font-medium text-body hover:bg-surface hover:text-ink';
}

/**
 * 侧栏的一行（设计稿 KitV2 12 · NavRow，2026-12-08 用户「然后优化一下 sidebar 的 二级 menu 问题」→「确认」）。
 *
 * 整个侧栏同一时刻只有一行是「当前」（`aria-current="page"`）：navOn 底 + brand-soft 600 字 + 左侧 3px brand-text 竖条，
 * 三样一起变，不只靠底色。其余行透明底、body 500 字，悬停一律 surface 底 + ink 字——一级与二级原来各写各的选中 / 悬停，
 * 正是用户说的「不一致」，所以合成一个原子。当前行悬停不变。
 *
 * 站点行本身（站点名 + 域名）不是 NavRow：它是当前页的父级，不是当前行（`SiteTree`）。
 *
 * @param to 目标路由（All sites 或站点下的一页）
 * @param params 站点页的 `$siteId`
 * @param search 报表页之间切换时带上的周期与筛选（W3）；04 与设置页不传
 * @param current 是不是当前页
 * @param level 一级 / 站点下的页
 */
export const NavRow: React.FC<{
  to: '/sites' | SitePagePath;
  params?: { siteId: string };
  search?: ReportSearchState;
  current: boolean;
  level: NavRowLevel;
  children: React.ReactNode;
}> = ({ to, params, search, current, level, children }) => (
  <Link
    to={to}
    params={params as never}
    search={search as never}
    // TanStack 的 Link 在「激活」时自己写 aria-current="page"，缺省是前缀匹配：在 /sites/x/pages 上 All sites（/sites）也算激活，
    // 侧栏就有两行「当前」。改成整段地址相等、不比查询串（报表带着周期与筛选），与 `current` 同一个判断。
    activeOptions={NavRowLook.ACTIVE}
    aria-current={current ? 'page' : undefined}
    className={Cx.join(
      'relative no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
      NavRowLook.BOX[level],
      current ? NavRowLook.CURRENT : NavRowLook.REST,
    )}
  >
    {current ? <span aria-hidden="true" className={Cx.join('absolute w-[3px] bg-brand-text', NavRowLook.BAR[level])} /> : null}
    {children}
  </Link>
);
