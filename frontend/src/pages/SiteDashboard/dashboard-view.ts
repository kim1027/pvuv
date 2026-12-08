import { type ReportSearchState, ReportSearch } from '@/core/report/report-search';
import { PeriodChange } from '@/core/report/period-change';
import type { DailyPoint } from '@/repositories/stats/schema';

/**
 * 04 的几样小计算（2026-12-08 设计稿 04）：上一周期是哪几天、点一行去报表时带什么地址参数。纯计算，组件只管画。
 */
export class DashboardView {
  /**
   * 上一周期的日子（磁贴的「vs Nov 19–25」、What changed 的副标题）：本周期按天的曲线整体往前挪 `days` 天。
   * 曲线是后端按天补齐的（含今天在内往回 `days` 天），首尾就是本周期的两端。
   */
  static previousSpan(daily: readonly DailyPoint[], days: number): string {
    const first = daily[0]?.date;
    const last = daily[daily.length - 1]?.date;
    return PeriodChange.span(first && DashboardView.shift(first, -days), last && DashboardView.shift(last, -days));
  }

  /** 去 11–14 的地址参数：带上 04 当前的周期（默认 7 天不写进地址，同 `ReportSearch.withDays`）与筛选。 */
  static search(days: number, filter: string[]): ReportSearchState {
    return ReportSearch.withDays({ filter }, days);
  }

  /** `YYYY-MM-DD` 挪几天（UTC，与后端的日子同一时区）。 */
  private static shift(isoDate: string, days: number): string {
    const date = new Date(`${isoDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }
}
