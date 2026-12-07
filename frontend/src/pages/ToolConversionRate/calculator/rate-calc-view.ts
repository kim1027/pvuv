import type { IntlShape } from 'react-intl';
import { NumberFormat } from '@/core/format/number-format';
import { ConversionMath } from '@/core/tools/conversion-math';
import type { RateCalcResult, RateFieldIssue, RateWait } from '@/core/tools/domain';

/**
 * 转化率计算器的字：`ConversionMath` 只出数，这里按设计稿 T3 `ConversionRateCard` 写成句子（语言包 `tools.rate.*`）。
 * 人数按页面语言写千分位；比例一位小数（`NumberFormat.percent`，同 15 Goals 磁贴）；金额两位小数带 3 字母币种（`NumberFormat.amount`）。
 */
export class RateCalcView {
  /** 没有可除的（转化是 0 时的客单价）。 */
  private static readonly NONE = '—';

  static waitText(wait: RateWait, intl: IntlShape): string {
    return intl.formatMessage({ id: `tools.rate.wait.${wait}` });
  }

  /**
   * 一个框下面的红字。收入框的「不是数」说法不同（可以带两位小数）。
   * @param revenue 是不是收入框
   */
  static errorText(issue: RateFieldIssue | null, intl: IntlShape, revenue = false): string | null {
    if (!issue) return null;
    switch (issue) {
      case 'format':
        return intl.formatMessage({ id: revenue ? 'tools.rate.error.revenue' : 'tools.rate.error.format' });
      case 'too_big':
        return intl.formatMessage({ id: 'tools.rate.error.tooBig' });
      case 'zero_visitors':
        return intl.formatMessage({ id: 'tools.rate.error.zeroVisitors' });
      case 'currency':
        return intl.formatMessage({ id: 'tools.rate.error.currency' });
      case 'bots_range':
        return intl.formatMessage({ id: 'tools.rate.error.bots' }, { max: ConversionMath.MAX_BOT_SHARE });
    }
  }

  static rate(result: RateCalcResult): string {
    return NumberFormat.percent(result.rate, 1);
  }

  /** 大数字下那句：「212 conversions from 6,666 visitors.」 */
  static rateLine(result: RateCalcResult, intl: IntlShape): string {
    return intl.formatMessage(
      { id: 'tools.rate.result.line' },
      { conversions: intl.formatNumber(result.conversions), visitors: intl.formatNumber(result.visitors) },
    );
  }

  /** 每访客收入与客单价（转化是 0 时客单价写「—」）；没填收入时为 null。 */
  static revenue(result: RateCalcResult): { per_visitor: string; average_order: string } | null {
    const revenue = result.revenue;
    if (!revenue) return null;
    return {
      per_visitor: NumberFormat.amount(revenue.per_visitor, revenue.currency),
      average_order: revenue.average_order === null ? RateCalcView.NONE : NumberFormat.amount(revenue.average_order, revenue.currency),
    };
  }

  /** 机器人估算的转化率与那一句（T3c）；没填机器人占比时为 null。 */
  static bots(result: RateCalcResult, intl: IntlShape): { rate: string; line: string } | null {
    const bots = result.bots;
    if (!bots) return null;
    const rate = NumberFormat.percent(bots.rate, 1);
    return {
      rate,
      line: intl.formatMessage(
        { id: 'tools.rate.result.humansLine' },
        {
          share: intl.formatNumber(bots.share),
          visitors: intl.formatNumber(result.visitors),
          humans: intl.formatNumber(Math.round(bots.humans)),
          conversions: intl.formatNumber(result.conversions),
          rate,
        },
      ),
    };
  }

  /**
   * 「Copy results」复制出去的几行：「名字<Tab>值」，贴进表格软件就是两列。设计稿只写了 toast「Results copied」，行照结果里画的。
   */
  static copyText(result: RateCalcResult, intl: IntlShape): string {
    const label = (key: string, values?: Record<string, string>) => intl.formatMessage({ id: `tools.rate.copy.${key}` }, values);
    const lines: Array<readonly [string, string]> = [
      [label('visitors'), intl.formatNumber(result.visitors)],
      [label('conversions'), intl.formatNumber(result.conversions)],
      [label('rate'), RateCalcView.rate(result)],
    ];
    const revenue = RateCalcView.revenue(result);
    if (revenue && result.revenue) {
      lines.push(
        [label('revenue'), NumberFormat.amount(result.revenue.total, result.revenue.currency)],
        [label('perVisitor'), revenue.per_visitor],
        [label('averageOrder'), revenue.average_order],
      );
    }
    if (result.bots) {
      lines.push([label('humans', { share: intl.formatNumber(result.bots.share) }), NumberFormat.percent(result.bots.rate, 1)]);
    }
    return lines.map((cells) => cells.join('\t')).join('\n');
  }
}
