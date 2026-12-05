import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import type { FunnelBy } from '@/repositories/funnels/funnels.repository';

/** 16 Funnels 的地址参数：报表的周期与筛选（`ReportSearchState`）+ 16.3 按什么分。 */
export interface FunnelsSearchState extends ReportSearchState {
  by?: FunnelBy;
}

/**
 * 16.3 的页签放在地址里，理由与 `GoalsSearch` 相同（刷新不丢、侧栏切页时自然丢掉）；选中哪个漏斗也同样不放地址
 * （64 位雪花 id 会被查询串解析成数字丢精度），在 `FunnelsStore` 里。
 */
export class FunnelsSearch {
  static readonly BYS: readonly FunnelBy[] = ['channel', 'device', 'country'];

  /** TanStack `validateSearch`：报表参数照 `ReportSearch.parse`，`by` 只认已知取值，默认值不写进地址。 */
  static parse(raw: Record<string, unknown>): FunnelsSearchState {
    const by = FunnelsSearch.BYS.find((value) => value === raw.by && value !== 'channel');
    return { ...ReportSearch.parse(raw), by };
  }

  static by(search: FunnelsSearchState): FunnelBy {
    return search.by ?? 'channel';
  }

  static withBy(search: FunnelsSearchState, by: FunnelBy): FunnelsSearchState {
    return { ...search, by: by === 'channel' ? undefined : by };
  }
}
