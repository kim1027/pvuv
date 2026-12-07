import { useIntl } from 'react-intl';
import { LlmsMarkup } from '@/core/prerender/domain';
import RateFieldsForm from '@/pages/ToolConversionRate/calculator/RateFieldsForm';
import RateResult from '@/pages/ToolConversionRate/calculator/RateResult';

/**
 * 转化率计算器（设计稿 T3 `ConversionRateCard`，KitV2 09 / 10 的原子拼成；卡片外框与 T1 / T2 同一种）：左栏填数，右栏是结果。
 * 状态：空 · 填好 · 不是整数（T3a）· 转化多于访客（T3b）· 机器人估算（T3c）· 访客是 0（T3d）—— 都由 `RateCalcStore` 的值推出来（`ConversionMath`）。
 *
 * 整块 `LlmsMarkup.SKIP`：输入框读成 Markdown 是噪音，`.md` 里靠首段与算式表说清这个工具做什么。
 */
const RateCalcCard = () => {
  const intl = useIntl();
  return (
    <section
      aria-label={intl.formatMessage({ id: 'tools.rate.card.label' })}
      {...LlmsMarkup.SKIP}
      className="flex flex-wrap items-start gap-7 rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)] max-sm:p-4"
    >
      <RateFieldsForm />
      <RateResult />
    </section>
  );
};

export default RateCalcCard;
