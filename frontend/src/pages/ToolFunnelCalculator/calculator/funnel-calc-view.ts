import type { IntlShape } from 'react-intl';
import type { StepBar } from '@/components/StepBars';
import { NumberFormat } from '@/core/format/number-format';
import { SiteConfig } from '@/core/site/config';
import type { FunnelCalcResult, FunnelCalcStep, FunnelCalcTransition, FunnelRowIssue, FunnelWait } from '@/core/tools/domain';
import { FunnelMath } from '@/core/tools/funnel-math';

/**
 * 漏斗计算器的字：`FunnelMath` 只出数，这里按设计稿 T2 `FunnelCalcCard` 写成句子（语言包 `tools.funnel.*`）。纯函数式的格式化，组件只管画。
 * 人数按页面语言写千分位（`intl.formatNumber`）；比例一位小数（`NumberFormat.percent`，与 16 Funnels 同一种写法），没有可除的写「—」。
 */
export class FunnelCalcView {
  /** 没有可除的比例（这一步 0 人之后，设计稿 T2c）。 */
  private static readonly NONE = '—';

  /**
   * 第 n 步的名字：用户起的；没起就是「Step n」。
   * @param index 行下标，从 0 数
   */
  static stepName(steps: readonly FunnelCalcStep[], index: number, intl: IntlShape): string {
    const name = steps[index]?.name.trim();
    return name || intl.formatMessage({ id: 'tools.funnel.card.stepName' }, { n: index + 1 });
  }

  /** 结果出不来时虚线框里那句（设计稿 `waitText`）。 */
  static waitText(wait: FunnelWait, intl: IntlShape): string {
    switch (wait.kind) {
      case 'empty':
        return intl.formatMessage({ id: 'tools.funnel.wait.empty' });
      case 'fix':
        return intl.formatMessage({ id: 'tools.funnel.wait.fix' }, { step: wait.step });
      case 'gap':
        return intl.formatMessage({ id: 'tools.funnel.wait.gap' }, { step: wait.step });
      case 'one_step':
        return intl.formatMessage({ id: 'tools.funnel.wait.oneStep' });
      case 'zero_start':
        return intl.formatMessage({ id: 'tools.funnel.wait.zeroStart' });
    }
  }

  /** 一行下面的红字；不是红字（没有、或是琥珀色的 `grew`）为 null。 */
  static errorText(issue: FunnelRowIssue | null, intl: IntlShape): string | null {
    if (!issue) return null;
    switch (issue.kind) {
      case 'format':
        return intl.formatMessage({ id: 'tools.funnel.error.format' });
      case 'too_big':
        return intl.formatMessage({ id: 'tools.funnel.error.tooBig' });
      case 'zero_start':
        return intl.formatMessage({ id: 'tools.funnel.error.zeroStart' });
      case 'grew':
        return null;
    }
  }

  /**
   * 「+ Add step」旁边那句：几步了；八步时说为什么不能再加（T2d）。
   * @param count 现在的行数
   */
  static addNote(count: number, intl: IntlShape): string {
    if (count >= FunnelMath.MAX_STEPS) {
      return intl.formatMessage({ id: 'tools.funnel.card.full' }, { max: FunnelMath.MAX_STEPS, brand: SiteConfig.NAME });
    }
    return intl.formatMessage({ id: 'tools.funnel.card.addNote' }, { count, max: FunnelMath.MAX_STEPS });
  }

  /** 大数字（整体转化）。 */
  static overall(result: FunnelCalcResult): string {
    return NumberFormat.percent(result.overall, 1);
  }

  /** 大数字旁那句：「236 of 4,800 people made it from step 1 to step 4.」 */
  static overallLine(result: FunnelCalcResult, intl: IntlShape): string {
    const steps = result.steps;
    return intl.formatMessage(
      { id: 'tools.funnel.result.overall' },
      { last: intl.formatNumber(steps[steps.length - 1].count), first: intl.formatNumber(steps[0].count), steps: steps.length },
    );
  }

  /** 「Biggest drop-off:」那一句要的参数（富文本由组件给）；没有流失的一段时为 null。 */
  static biggest(result: FunnelCalcResult, steps: readonly FunnelCalcStep[], intl: IntlShape): Record<string, string | number> | null {
    const at = result.biggest;
    if (at === null) return null;
    const transition = result.steps[at].next;
    return {
      from: at + 1,
      to: at + 2,
      fromName: FunnelCalcView.stepName(steps, at, intl),
      toName: FunnelCalcView.stepName(steps, at + 1, intl),
      pct: FunnelCalcView.rate(transition?.drop_rate ?? null),
    };
  }

  /** 每一步的条与 DropLine（KitV2 10 `StepBars`）。 */
  static bars(result: FunnelCalcResult, steps: readonly FunnelCalcStep[], intl: IntlShape): StepBar[] {
    return result.steps.map((step, i) => ({
      n: i + 1,
      name: FunnelCalcView.stepName(steps, i, intl),
      count: intl.formatNumber(step.count),
      pct: i === 0 ? NumberFormat.percent(1, 1) : NumberFormat.percent(step.of_first, 1),
      // 有人时至少 1%（看得见），最多 100%（后一步更多时不撑出框）；同 16 的条宽
      width: Math.min(100, Math.max(step.count ? 1 : 0, step.of_first * 100)),
      drop: step.next ? FunnelCalcView.drop(step.next, intl) : null,
    }));
  }

  /**
   * 「Copy results」复制出去的表：制表符分隔（贴进表格软件就是一张表），每步一行，最后一行是整体转化。
   * 设计稿只写了「Results copied as a table」，列照结果里画的：名字 · 人数 · 占第 1 步 · 流失 · 流失率 · 继续。
   */
  static copyText(result: FunnelCalcResult, steps: readonly FunnelCalcStep[], intl: IntlShape): string {
    const head = ['step', 'people', 'ofFirst', 'dropped', 'dropRate', 'wentOn'].map((key) =>
      intl.formatMessage({ id: `tools.funnel.copy.${key}` }),
    );
    const rows = result.steps.map((step, i) => [
      FunnelCalcView.stepName(steps, i, intl),
      intl.formatNumber(step.count),
      NumberFormat.percent(step.of_first, 1),
      step.next ? intl.formatNumber(step.next.lost) : '',
      step.next ? FunnelCalcView.rate(step.next.drop_rate) : '',
      step.next ? FunnelCalcView.rate(step.next.went_on) : '',
    ]);
    const overall = [intl.formatMessage({ id: 'tools.funnel.copy.overall' }), '', FunnelCalcView.overall(result)];
    return [head, ...rows, overall].map((cells) => cells.join('\t')).join('\n');
  }

  private static drop(next: FunnelCalcTransition, intl: IntlShape): StepBar['drop'] {
    return {
      text: next.grew
        ? intl.formatMessage({ id: 'tools.funnel.result.more' }, { more: intl.formatNumber(-next.lost) })
        : intl.formatMessage({ id: 'tools.funnel.result.dropped' }, { lost: intl.formatNumber(next.lost), pct: FunnelCalcView.rate(next.drop_rate) }),
      tone: next.grew ? 'grew' : next.heavy ? 'heavy' : 'plain',
      went:
        next.went_on === null
          ? intl.formatMessage({ id: 'tools.funnel.result.nobody' })
          : intl.formatMessage({ id: 'tools.funnel.result.went' }, { pct: FunnelCalcView.rate(next.went_on) }),
      biggest: next.biggest,
    };
  }

  /** 一位小数的百分比；没有可除的（null）写「—」。 */
  private static rate(ratio: number | null): string {
    return ratio === null ? FunnelCalcView.NONE : NumberFormat.percent(ratio, 1);
  }
}
