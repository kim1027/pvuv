import type { CountParse } from '@/core/tools/domain';

/**
 * 计算器数字框的读法（设计稿 KitV2 10 number field states，2026-12-07；T2 漏斗计算器与 T3 转化率计算器共用）：
 * 千分位的逗号与空格都认（`1,200` · `1 200`，人常从报表里原样粘过来）；其余不是非负整数的一律是「不是数」（字母、小数、负号、`6.5k`），
 * 收入可以带两位以内的小数（分）。
 *
 * 上限一万亿：JS 的 number 在 2^53 以内整数都精确，一万亿乘除之后仍远在里面，算出来的每个数都是准的（设计稿 `MAX_COUNT`）。
 */
export class CountInput {
  /** 每个框的上限（设计稿 T2 / T3：「Up to 1 trillion」）。 */
  static readonly MAX = 1_000_000_000_000;

  /** 去掉千分位之后：整数 / 带至多两位小数。 */
  private static readonly WHOLE = /^\d+$/;
  private static readonly CENTS = /^\d+(\.\d{1,2})?$/;
  /** 千分位：逗号与各种空白（含不换行空格）。 */
  private static readonly SEPARATORS = /[,\s]/g;

  /**
   * @param raw 用户原样敲的字
   * @param cents 允许两位小数（只有收入框）
   */
  static parse(raw: string, cents = false): CountParse {
    const text = raw.trim();
    if (!text) return { kind: 'blank' };
    const cleaned = text.replace(CountInput.SEPARATORS, '');
    if (!(cents ? CountInput.CENTS : CountInput.WHOLE).test(cleaned)) return { kind: 'format' };
    const value = Number(cleaned);
    if (value > CountInput.MAX) return { kind: 'too_big' };
    return { kind: 'ok', value };
  }
}
