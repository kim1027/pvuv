import type { Site } from '@/repositories/sites/schema';

/**
 * 侧栏「YOUR SITES」里列哪些站点、按什么顺序（设计稿 W0 SidebarV2，2026-12-08 用户「确认」Notes OPEN 24 / 25 按建议）。
 *
 * - 排序（OPEN 24 → A）：当前站点排第一并展开，其余保持接口给的顺序。报表菜单因此永远在 All sites 正下方，
 *   切报表是侧栏里最频繁的动作，位置不变最省眼。只是侧栏的视图顺序：列表页（03）与 store 里的顺序不动。
 * - 筛选（OPEN 25）：站点 ≥ {@link SiteNavList.FIND_FROM} 个才给筛选框（少于它一屏看得完，框只占地方）；去掉首尾空格后不分大小写，
 *   匹配站点名或任一域名的子串。只过滤这份视图，All sites 的数字仍是总数。
 *   当前站点即使不匹配也留在第一位：它是当前页的父级，藏起来侧栏就没有「当前行」了（设计稿没画这一条，2026-12-08 实现时定）。
 *
 * 排序与筛选放在侧栏的编排层（这里），不放进 `SitesStore`：它们只服务侧栏这一处，store 只管站点数据本身。
 */
export class SiteNavList {
  /** 从第几个站点起出现「Find a site」（Notes OPEN 25 的建议值，用户确认）。 */
  static readonly FIND_FROM = 10;

  private readonly needle: string;

  /**
   * @param sites 接口给的站点列表（原顺序）
   * @param openSiteId 当前打开的站点（地址里的 `$siteId`），不在站点页时为 undefined
   * @param query 筛选框里的原文（未去空格）
   */
  constructor(
    private readonly sites: readonly Site[],
    private readonly openSiteId: string | undefined,
    query: string,
  ) {
    this.needle = this.findable ? query.trim().toLowerCase() : '';
  }

  /** 站点够多、给筛选框。 */
  get findable(): boolean {
    return this.sites.length >= SiteNavList.FIND_FROM;
  }

  /** 正在筛选（框里有去掉空格后不为空的字）。 */
  get filtering(): boolean {
    return this.needle.length > 0;
  }

  /** 当前打开的站点（不在站点页、或地址里的站点不在列表里时为 undefined）。 */
  get open(): Site | undefined {
    if (!this.openSiteId) return undefined;
    return this.sites.find((site) => site.site_id === this.openSiteId);
  }

  /** 要画的站点：当前站点在前，其余按原顺序，筛选时只留匹配的。 */
  get items(): Site[] {
    const open = this.open;
    const rest = this.sites.filter((site) => site !== open && this.matches(site));
    return open ? [open, ...rest] : rest;
  }

  /** 正在筛选、而除当前站点外一个都不匹配：显示「No sites match …」+ Clear。 */
  get noMatch(): boolean {
    if (!this.filtering) return false;
    const open = this.open;
    return !this.sites.some((site) => site !== open && this.matches(site));
  }

  private matches(site: Site): boolean {
    if (!this.filtering) return true;
    if (site.name.toLowerCase().includes(this.needle)) return true;
    return site.allowed_domains.some((domain) => domain.toLowerCase().includes(this.needle));
  }
}
