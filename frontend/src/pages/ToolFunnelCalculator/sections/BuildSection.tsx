import { type IntlShape, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { NumberFormat } from '@/core/format/number-format';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';

/** 图说与 alt 里的数字：截图里那条结账漏斗的四步、流失与整体转化（`BUILD_SAMPLE`，与截图同一组）。 */
class BuildShots {
  static values(intl: IntlShape): Record<string, string> {
    const counts = ToolFunnelCalculatorContent.BUILD_SAMPLE;
    const [first, second, third] = counts;
    const last = counts[counts.length - 1];
    const n = (value: number) => intl.formatNumber(value);
    return {
      counts: counts.map(n).join(', '),
      first: n(first),
      second: n(second),
      third: n(third),
      last: n(last),
      lost: n(first - second),
      overall: NumberFormat.percent(last, first),
    };
  }
}

/**
 * 「How do I build this funnel in Uvmeter?」（设计稿 T2 `#build`）：左边一段 + 链到漏斗文档，右边四步 W5：把正文第一个配方（结账漏斗）
 * 在 16 Funnels 里建出来。截图由截图脚本对真实控制台截出（示例站点「Sample app」），各步截哪页、点什么、截哪一块在
 * `scripts/docs-shots/shot-pages/conversion-funnel-calculator.ts`，步骤名与这里一致；清单里还没有就只显示文字步骤。
 * 图说与 alt 里的数字是截图里那一组（`ToolFunnelCalculatorContent.BUILD_SAMPLE`，为什么不是正文的 236 见那里），作参数传，不在语言包里手写。
 */
const BuildSection = () => {
  const intl = useIntl();
  return (
    <ToolHowTo
      id="build"
      messages="tools.funnel.build"
      page="conversion-funnel-calculator"
      steps={['open', 'steps', 'scope', 'report']}
      doc={DocsCatalog.FUNNELS.path}
      shotValues={BuildShots.values(intl)}
    />
  );
};

export default BuildSection;
