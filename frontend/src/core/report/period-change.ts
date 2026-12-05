import { DateFormat } from '@/core/format/number-format';

/** 磁贴上的涨跌（设计稿 15.1 / 16.1：▲ 绿 / ▼ 红，一位小数；上一周期为 0 时 `New` / `No change`）。 */
export interface PeriodDelta {
  text: string;
  tone: 'up' | 'down' | 'flat';
}

/**
 * 「与上一个等长周期比」的两样东西：涨跌的写法、上一周期的日子怎么写。15 Goals 与 16 Funnels 的磁贴共用
 * （原来在 `GoalView` 里，漏斗也要同一种写法，挪到这里，两页不各写一份）。
 */
export class PeriodChange {
  /** 涨跌：相对变化，一位小数。 */
  static delta(cur: number, prev: number): PeriodDelta {
    if (!prev) return { text: cur ? 'New' : 'No change', tone: 'flat' };
    const change = Math.round(((cur - prev) / prev) * 1000) / 10;
    if (change === 0) return { text: 'No change', tone: 'flat' };
    return { text: `${change > 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(1)}%`, tone: change > 0 ? 'up' : 'down' };
  }

  /**
   * 一段日子（`YYYY-MM-DD`，含两端）：同月 `Nov 22–28`，跨月 `Nov 28 – Dec 4`。
   * @returns 缺一端时 `the period before`
   */
  static span(first: string | undefined, last: string | undefined): string {
    if (!first || !last) return 'the period before';
    if (first.slice(0, 7) === last.slice(0, 7)) return `${DateFormat.shortDay(first)}–${Number(last.slice(8, 10))}`;
    return `${DateFormat.shortDay(first)} – ${DateFormat.shortDay(last)}`;
  }
}
