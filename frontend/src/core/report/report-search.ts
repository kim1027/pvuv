/** 报表页的地址参数（`?period_days=30&filter=["channel:Email"]`）。 */
export interface ReportSearchState {
  period_days?: number;
  /** `维度:值`，只有「等于」，之间是 AND（设计稿 W3）。 */
  filter?: string[];
}

/** 能筛的维度（与后端 `report::filter::FilterDimension::key` 一致）。 */
export type FilterDimension =
  | 'channel'
  | 'source'
  | 'utm_source'
  | 'utm_medium'
  | 'utm_campaign'
  | 'ad_network'
  | 'landing_page'
  | 'exit_page'
  | 'country'
  | 'region'
  | 'city'
  | 'device'
  | 'browser'
  | 'os'
  | 'lang'
  | 'screen'
  | 'page';

/**
 * 报表的周期与筛选放在地址里（W3：筛选属于站点、在它的各报表之间保留；放地址里刷新不丢、能分享、侧栏跳转时原样带过去）。
 *
 * 同一个维度只留一个值：点另一个国家是「换成这个国家」，不是「既是 A 又是 B」（那样永远是空的）。
 */
export class ReportSearch {
  static readonly PERIODS = [7, 30, 90] as const;
  static readonly DEFAULT_DAYS = 7;
  /** 与后端 `ReportFilter::MAX_TERMS` 一致。 */
  static readonly MAX_FILTERS = 10;

  /** TanStack `validateSearch`：只认 7 / 30 / 90 天与形如 `维度:值` 的字符串，其余丢掉（地址被手改也不报错）。 */
  static parse(raw: Record<string, unknown>): ReportSearchState {
    const days = Number(raw.period_days);
    const period_days = ReportSearch.PERIODS.find((period) => period === days);
    const filter = Array.isArray(raw.filter)
      ? raw.filter.filter((item): item is string => typeof item === 'string' && item.includes(':')).slice(0, ReportSearch.MAX_FILTERS)
      : undefined;
    return { period_days, filter: filter?.length ? filter : undefined };
  }

  static days(search: ReportSearchState): number {
    return search.period_days ?? ReportSearch.DEFAULT_DAYS;
  }

  static filters(search: ReportSearchState): string[] {
    return search.filter ?? [];
  }

  static term(dimension: FilterDimension, value: string): string {
    return `${dimension}:${value}`;
  }

  /** `channel:Email` → `['channel', 'Email']`（按第一个冒号切，值里可以再有冒号）。 */
  static split(term: string): [FilterDimension, string] {
    const at = term.indexOf(':');
    return [term.slice(0, at) as FilterDimension, term.slice(at + 1)];
  }

  /** 加一个筛选：同维度的旧值被替换。 */
  static withFilter(search: ReportSearchState, term: string): ReportSearchState {
    const [dimension] = ReportSearch.split(term);
    const kept = ReportSearch.filters(search).filter((item) => ReportSearch.split(item)[0] !== dimension);
    return { ...search, filter: [...kept, term] };
  }

  static withoutFilter(search: ReportSearchState, term: string): ReportSearchState {
    const kept = ReportSearch.filters(search).filter((item) => item !== term);
    return { ...search, filter: kept.length ? kept : undefined };
  }

  static withDays(search: ReportSearchState, days: number): ReportSearchState {
    return { ...search, period_days: days === ReportSearch.DEFAULT_DAYS ? undefined : days };
  }
}
