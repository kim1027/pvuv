import type React from 'react';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';
import type { HowToStep } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { NumberFormat } from '@/core/format/number-format';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';

/**
 * 三步的文字与截图说明（设计稿 T3 `#in-uvmeter` 的 W5）：在 15 Goals 里建一个带收入的购买目标、看它的磁贴。
 * 截图由截图脚本对真实控制台截出（示例站点「Sample app」，购买目标就是正文的网店示例：6,666 访客、55 买家、USD 1,653），
 * 各步截哪页、点什么在 `scripts/docs-shots/shot-pages/conversion-rate-calculator.ts`，步骤名与这里的 `shot.id` 一致。
 * 图说与 alt 里的数字由示例算出，作参数传。
 */
class WhereSteps {
  /** 截图目录 `public/docs/shots/conversion-rate-calculator/`。 */
  static readonly PAGE = 'conversion-rate-calculator';
  /** 步骤名（= 截图脚本的 `shot.id`）。 */
  private static readonly IDS = ['open', 'goal', 'tile'] as const;

  static steps(intl: IntlShape): HowToStep[] {
    const values = WhereSteps.values(intl);
    return WhereSteps.IDS.map((id) => ({
      key: id,
      text: intl.formatMessage({ id: `tools.rate.where.${id}.text` }),
      shot: {
        id,
        strip: intl.formatMessage({ id: `tools.rate.where.${id}.strip` }),
        alt: intl.formatMessage({ id: `tools.rate.where.${id}.alt` }, values),
        caption: intl.formatMessage({ id: `tools.rate.where.${id}.caption` }, values),
      },
    }));
  }

  /** 图说与 alt 里的数字：注册示例（第一张磁贴）与网店示例（购买目标）。 */
  private static values(intl: IntlShape): Record<string, string> {
    const { signup, shop } = ToolConversionRateContent.EXAMPLES;
    return {
      signupVisitors: intl.formatNumber(signup.conversions),
      signupRate: NumberFormat.percent(signup.conversions, signup.visitors),
      conversions: intl.formatNumber(shop.conversions),
      visitors: intl.formatNumber(shop.visitors),
      rate: NumberFormat.percent(shop.conversions, shop.visitors),
      revenue: intl.formatNumber(shop.revenue ?? 0),
    };
  }
}

/** 「How do I see my conversion rate in Uvmeter?」（设计稿 T3 `#in-uvmeter`）：左边一段 + 链到目标文档，右边 W5 操作步骤。 */
const InUvmeterSection = () => {
  const intl = useIntl();
  return (
    <ToolHowTo
      id="in-uvmeter"
      title={intl.formatMessage({ id: 'tools.rate.where.title' }, { brand: SiteConfig.NAME })}
      page={WhereSteps.PAGE}
      steps={WhereSteps.steps(intl)}
      label={intl.formatMessage({ id: 'tools.rate.where.stepsLabel' })}
    >
      <p className="m-0 text-[15px] leading-[1.7]">
        <FormattedMessage id="tools.rate.where.text" />
      </p>
      <p className="m-0 text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="tools.rate.where.more"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.GOALS.path}>{chunks}</Link> }}
        />
      </p>
    </ToolHowTo>
  );
};

export default InUvmeterSection;
