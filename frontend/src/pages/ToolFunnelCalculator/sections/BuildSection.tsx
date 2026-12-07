import type React from 'react';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';
import type { HowToStep } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { NumberFormat } from '@/core/format/number-format';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';

/**
 * 四步的文字与截图说明（设计稿 T2 `#build` 的 W5）：把正文第一个配方（结账漏斗）在 16 Funnels 里建出来。
 * 截图由截图脚本对真实控制台截出（示例站点「Sample app」），各步截哪页、点什么、截哪一块在
 * `scripts/docs-shots/shot-pages/conversion-funnel-calculator.ts`，步骤名与这里的 `shot.id` 一致；清单里还没有就只显示文字步骤。
 * 图说与 alt 里的数字是截图里那一组（`ToolFunnelCalculatorContent.BUILD_SAMPLE`，为什么不是正文的 236 见那里），作参数传，不在语言包里手写。
 */
class BuildSteps {
  /** 截图目录 `public/docs/shots/conversion-funnel-calculator/`。 */
  static readonly PAGE = 'conversion-funnel-calculator';
  /** 步骤名（= 截图脚本的 `shot.id`）。 */
  private static readonly IDS = ['open', 'steps', 'scope', 'report'] as const;

  /** @param intl 当前页面的 react-intl 实例（富文本标签由根路由的 `IntlProvider` 给） */
  static steps(intl: IntlShape): HowToStep[] {
    const values = BuildSteps.values(intl);
    return BuildSteps.IDS.map((id) => ({
      key: id,
      text: intl.formatMessage({ id: `tools.funnel.build.${id}.text` }),
      shot: {
        id,
        strip: intl.formatMessage({ id: `tools.funnel.build.${id}.strip` }),
        alt: intl.formatMessage({ id: `tools.funnel.build.${id}.alt` }, values),
        caption: intl.formatMessage({ id: `tools.funnel.build.${id}.caption` }, values),
      },
    }));
  }

  /** 图说与 alt 里的数字：截图里那条结账漏斗的四步、流失与整体转化（`BUILD_SAMPLE`，与截图同一组）。 */
  private static values(intl: IntlShape): Record<string, string> {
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

/** 「How do I build this funnel in Uvmeter?」（设计稿 T2 `#build`）：左边一段 + 链到漏斗文档，右边 W5 操作步骤。 */
const BuildSection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <ToolHowTo
      id="build"
      title={intl.formatMessage({ id: 'tools.funnel.build.title' }, brand)}
      page={BuildSteps.PAGE}
      steps={BuildSteps.steps(intl)}
      label={intl.formatMessage({ id: 'tools.funnel.build.stepsLabel' })}
    >
      <p className="m-0 text-[15px] leading-[1.7]">
        <FormattedMessage id="tools.funnel.build.text" values={brand} />
      </p>
      <p className="m-0 text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="tools.funnel.build.more"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.FUNNELS.path}>{chunks}</Link> }}
        />
      </p>
    </ToolHowTo>
  );
};

export default BuildSection;
