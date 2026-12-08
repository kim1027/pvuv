import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';

/** 14 Traffic quality 的地址参数：报表的周期与筛选（`ReportSearchState`）+ 14.4 Pages 的卡片内爬虫筛选。 */
export interface QualitySearchState extends ReportSearchState {
  /** 名录（`CrawlerCatalog`）里的爬虫名，如 `Googlebot`。 */
  crawler?: string;
}

/**
 * 14.4 Pages 的爬虫胶囊放在地址里（2026-12-08 设计稿 OPEN 21 按建议：`?crawler=Googlebot`，同 15 的页签——刷新不丢、能分享、
 * 返回键能用）。它只作用于这一张卡片，不是 W3 筛选：不进 `filter`，侧栏切到别的报表时也不带走（侧栏用 `ReportSearch.parse`，
 * 认不出的 `crawler` 自然丢掉）；切周期、去掉筛选时留着（那两样照常作用于这张卡）。
 *
 * 前端不校验名字在不在名录里：名录只在 `uvmeter-core` 有一份，控制台不为这一处加载 wasm；后端认不出会回 `ERR_COMMON_INVALID`
 * （与地址里手改出未知筛选维度同一个结果）。这里只挡掉明显不是名字的值（名录里的名字都只有字母、数字与 `-`）。
 */
export class QualitySearch {
  /** 名录里最长的名字（`Mediapartners-Google`）20 个字符，留余量。 */
  private static readonly NAME = /^[A-Za-z0-9-]{1,64}$/;

  /** TanStack `validateSearch`：报表参数照 `ReportSearch.parse`，`crawler` 只认形如名字的字符串。 */
  static parse(raw: Record<string, unknown>): QualitySearchState {
    const crawler = typeof raw.crawler === 'string' && QualitySearch.NAME.test(raw.crawler) ? raw.crawler : undefined;
    return { ...ReportSearch.parse(raw), crawler };
  }

  static crawler(search: QualitySearchState): string | null {
    return search.crawler ?? null;
  }

  /** 换爬虫或清掉（null）；周期与筛选原样留着。 */
  static withCrawler(search: QualitySearchState, crawler: string | null): QualitySearchState {
    return { ...search, crawler: crawler ?? undefined };
  }
}
