import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import type { GoalBy, GoalCredit } from '@/repositories/goals/goals.repository';

/** 15 Goals 的地址参数：报表的周期与筛选（`ReportSearchState`）+ 15.3 按什么分、算给哪次访问。 */
export interface GoalsSearchState extends ReportSearchState {
  by?: GoalBy;
  credit?: GoalCredit;
}

/**
 * 15.3 的两组页签也放在地址里（刷新不丢、能分享「按来源、算到首次访问」）。侧栏切到别的报表时只带周期与筛选
 * （侧栏用 `ReportSearch.parse`，认不出的这两个自然丢掉），所以它们不会漏到 11–14。
 *
 * 选中哪个目标不放地址：目标 id 是 64 位雪花，TanStack 默认的查询串解析会把纯数字的值当 JSON 数字读，精度丢掉
 * （要么地址里带引号 `%22…%22`）。选中是页面内的一次点击，放在 `GoalsStore` 里。
 */
export class GoalsSearch {
  static readonly BYS: readonly GoalBy[] = ['channel', 'source', 'campaign', 'landing_page'];
  static readonly CREDITS: readonly GoalCredit[] = ['visit', 'first'];

  /** TanStack `validateSearch`：报表参数照 `ReportSearch.parse`，这两个只认已知取值，默认值不写进地址。 */
  static parse(raw: Record<string, unknown>): GoalsSearchState {
    const by = GoalsSearch.BYS.find((value) => value === raw.by && value !== 'channel');
    const credit = GoalsSearch.CREDITS.find((value) => value === raw.credit && value !== 'visit');
    return { ...ReportSearch.parse(raw), by, credit };
  }

  static by(search: GoalsSearchState): GoalBy {
    return search.by ?? 'channel';
  }

  static credit(search: GoalsSearchState): GoalCredit {
    return search.credit ?? 'visit';
  }

  static withBy(search: GoalsSearchState, by: GoalBy): GoalsSearchState {
    return { ...search, by: by === 'channel' ? undefined : by };
  }

  static withCredit(search: GoalsSearchState, credit: GoalCredit): GoalsSearchState {
    return { ...search, credit: credit === 'visit' ? undefined : credit };
  }
}
