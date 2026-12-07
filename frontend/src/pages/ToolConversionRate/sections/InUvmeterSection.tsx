import { type IntlShape, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { NumberFormat } from '@/core/format/number-format';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';

/** 图说与 alt 里的数字：注册示例（第一张磁贴）与网店示例（购买目标）。 */
class WhereShots {
  static values(intl: IntlShape): Record<string, string> {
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

/**
 * 「How do I see my conversion rate in Uvmeter?」（设计稿 T3 `#in-uvmeter`）：左边一段 + 链到目标文档，右边三步 W5：在 15 Goals 里建一个
 * 带收入的购买目标、看它的磁贴。截图由截图脚本对真实控制台截出（示例站点「Sample app」，购买目标就是正文的网店示例：6,666 访客、55 买家、
 * USD 1,653），各步截哪页、点什么在 `scripts/docs-shots/shot-pages/conversion-rate-calculator.ts`，步骤名与这里一致。
 * 图说与 alt 里的数字由示例算出，作参数传。
 */
const InUvmeterSection = () => {
  const intl = useIntl();
  return (
    <ToolHowTo
      id="in-uvmeter"
      messages="tools.rate.where"
      page="conversion-rate-calculator"
      steps={['open', 'goal', 'tile']}
      doc={DocsCatalog.GOALS.path}
      shotValues={WhereShots.values(intl)}
    />
  );
};

export default InUvmeterSection;
