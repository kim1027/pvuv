import { CountInput } from '@/core/tools/count-input';
import type { CountParse, RateCalcFields, RateCalcResult, RateFieldIssue, RateWait } from '@/core/tools/domain';

/**
 * 转化率计算器的算法（工具页 T3 `/conversion-rate-calculator`，设计稿 `ConversionRateCard`，版本 `1796634678-b5fd`）：
 * 访客 + 转化 → 转化率；可选收入（+ 3 位币种）→ 每访客收入与客单价；可选「访客里有多少是机器人」→ 只算真人的估算转化率（ESTIMATE）。
 * 纯前端算术，不发请求；只出数，文案与格式在页面（`pages/ToolConversionRate`）。
 *
 *   转化率       = 转化 ÷ 访客                     （页面一位小数，同 15 Goals 磁贴「N visitors · X% conversion rate」）
 *   每访客收入   = 收入 ÷ 访客                     （两位小数）
 *   客单价       = 收入 ÷ 转化                     （两位小数；转化是 0 时没有）
 *   真人估算     = 转化 ÷ (访客 × (1 − 机器人占比))  —— 假设机器人一个都没转化（卡片上写明）
 *
 * Uvmeter 自己的转化率 = 有转化的真人访客（每个浏览器一次）÷ 期内真人访客（源站 `modules/goal/domain.rs`）；
 * 这里的「转化」是用户自己数的，多于访客时照填的算，由页面给琥珀色提示解释差别（T3b）。
 */
export class ConversionMath {
  /** 机器人占比的上限（设计稿 T3c：再往上「不到 5% 是人」，算出来的率没有意义）。 */
  static readonly MAX_BOT_SHARE = 95;
  /** 币种：3 个字母，比较前转大写（同目标的币种规则，源站 `modules/goal/domain.rs`）。 */
  private static readonly CURRENCY = /^[A-Z]{3}$/;
  /** 机器人占比：整数或小数，小数点可以是逗号（欧洲写法）。 */
  private static readonly SHARE = /^\d+([.,]\d+)?$/;

  private readonly visitors: CountParse;
  private readonly conversions: CountParse;
  private readonly revenue: CountParse;
  private readonly currency: string;
  /** 机器人占比（0–95 的百分数）；没填为 null，填错为 NaN。 */
  private readonly share: number | null;

  /** @param fields 用户原样敲的字 */
  constructor(fields: RateCalcFields) {
    this.visitors = CountInput.parse(fields.visitors);
    this.conversions = CountInput.parse(fields.conversions);
    this.revenue = CountInput.parse(fields.revenue, true);
    this.currency = fields.currency.trim().toUpperCase();
    this.share = ConversionMath.parseShare(fields.bots);
  }

  /** 访客框的红字：不是数 · 超过上限 · 是 0（T3d：转化率要除以它）。 */
  get visitorsIssue(): RateFieldIssue | null {
    if (this.visitors.kind === 'ok' && this.visitors.value === 0) return 'zero_visitors';
    return ConversionMath.countIssue(this.visitors);
  }

  get conversionsIssue(): RateFieldIssue | null {
    return ConversionMath.countIssue(this.conversions);
  }

  get revenueIssue(): RateFieldIssue | null {
    return ConversionMath.countIssue(this.revenue);
  }

  /** 币种框的红字：填了、但不是 3 个字母。空着不报（没填收入时它没用）。 */
  get currencyIssue(): RateFieldIssue | null {
    if (!this.currency || ConversionMath.CURRENCY.test(this.currency)) return null;
    return 'currency';
  }

  /** 机器人占比的红字：不是数、或不在 0–95。 */
  get botsIssue(): RateFieldIssue | null {
    if (this.share === null) return null;
    return Number.isNaN(this.share) || this.share > ConversionMath.MAX_BOT_SHARE ? 'bots_range' : null;
  }

  /** 结果还出不来的原因；能算时为 null。判的顺序照设计稿 `waitText`。 */
  get wait(): RateWait | null {
    if (this.visitors.kind === 'blank' && this.conversions.kind === 'blank') return 'empty';
    if (this.visitorsIssue || this.conversionsIssue) return 'fix';
    if (this.visitors.kind === 'blank') return 'visitors';
    if (this.conversions.kind === 'blank') return 'conversions';
    return null;
  }

  /** 算好的结果；{@link wait} 不为 null 时为 null。收入、机器人两块各自只在自己的框填对了才有，填错不挡转化率。 */
  get result(): RateCalcResult | null {
    if (this.wait || this.visitors.kind !== 'ok' || this.conversions.kind !== 'ok') return null;
    const visitors = this.visitors.value;
    const conversions = this.conversions.value;
    return {
      visitors,
      conversions,
      rate: conversions / visitors,
      more_than_visitors: conversions > visitors,
      revenue: this.revenueOf(visitors, conversions),
      bots: this.botsOf(visitors, conversions),
    };
  }

  private revenueOf(visitors: number, conversions: number): RateCalcResult['revenue'] {
    if (this.revenue.kind !== 'ok' || !ConversionMath.CURRENCY.test(this.currency)) return null;
    const total = this.revenue.value;
    return {
      total,
      currency: this.currency,
      per_visitor: total / visitors,
      average_order: conversions ? total / conversions : null,
    };
  }

  /** 占比是 0 时不出这一块（设计稿 `botN > 0`：去掉 0% 的机器人等于没去）。 */
  private botsOf(visitors: number, conversions: number): RateCalcResult['bots'] {
    if (this.share === null || this.botsIssue || this.share === 0) return null;
    const humans = visitors * (1 - this.share / 100);
    return { share: this.share, humans, rate: conversions / humans };
  }

  private static countIssue(parsed: CountParse): RateFieldIssue | null {
    if (parsed.kind === 'format' || parsed.kind === 'too_big') return parsed.kind;
    return null;
  }

  /** @returns 没填为 null；不是数为 NaN（`botsIssue` 据此报红） */
  private static parseShare(raw: string): number | null {
    const text = raw.trim();
    if (!text) return null;
    if (!ConversionMath.SHARE.test(text)) return Number.NaN;
    return Number(text.replace(',', '.'));
  }
}
