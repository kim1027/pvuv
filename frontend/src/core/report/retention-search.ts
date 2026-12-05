import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import type { RetentionWho } from '@/repositories/reports/schema';

/** 17 Retention 的地址参数：报表的周期与筛选（`ReportSearchState`）+ 按访客还是按登录用户算。 */
export interface RetentionSearchState extends ReportSearchState {
  who?: RetentionWho;
}

/** 「Who counts」放在地址里，理由与 16.3 的页签相同（`FunnelsSearch`）：刷新不丢、侧栏切页时自然丢掉。默认值不写进地址。 */
export class RetentionSearch {
  /** TanStack `validateSearch`：报表参数照 `ReportSearch.parse`，`who` 只认 `users`（`visitors` 是默认）。 */
  static parse(raw: Record<string, unknown>): RetentionSearchState {
    return { ...ReportSearch.parse(raw), who: raw.who === 'users' ? 'users' : undefined };
  }

  static who(search: RetentionSearchState): RetentionWho {
    return search.who ?? 'visitors';
  }

  static withWho(search: RetentionSearchState, who: RetentionWho): RetentionSearchState {
    return { ...search, who: who === 'visitors' ? undefined : who };
  }
}
