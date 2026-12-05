import { DateFormat, NumberFormat } from '@/core/format/number-format';

/**
 * 按天柱状图共用的坐标规则（04 趋势图 `TrendChart` 与 15.2 目标按天，原先只在 `TrendChart` 里私有一份）：
 * 纵轴顶取好读的整数、横轴刻度的疏密、柱间距随天数收窄。
 */
export class ChartScale {
  /** 纵轴顶取「好读的整数」：1 / 2 / 2.5 / 5 × 10ⁿ 里第一个不小于最大值的。小站点每天几次也能看清柱子。 */
  private static readonly NICE = [1, 2, 2.5, 5, 10];

  /**
   * @param max 这张图里最高的那根（含对比的上一周期）
   * @param empty 全是 0 时的轴顶
   */
  static top(max: number, empty = 10): number {
    if (max <= 0) return empty;
    const magnitude = 10 ** Math.floor(Math.log10(max));
    const nice = ChartScale.NICE.find((step) => step * magnitude >= max) ?? 10;
    return nice * magnitude;
  }

  /**
   * 纵轴中线的字。画的都是次数（整数），轴顶是 5、25 这类时一半不是整数，写「2.5 次」没有意义，留空（网格线照画）。
   */
  static midLabel(top: number): string {
    const mid = top / 2;
    return Number.isInteger(mid) ? NumberFormat.int(mid) : '';
  }

  /** 第 `i` 天（共 `count` 天）的刻度字：7 天每天一个，30 天每 5 天，更长每 15 天，从最右一天往回数（最新的一天总有标签）。 */
  static tick(isoDate: string, i: number, count: number): string {
    const every = count <= 7 ? 1 : count <= 30 ? 5 : 15;
    return (count - 1 - i) % every === 0 ? DateFormat.shortDay(isoDate) : '';
  }

  static gap(count: number): string {
    return count <= 7 ? '14px' : count <= 31 ? '4px' : '2px';
  }
}
