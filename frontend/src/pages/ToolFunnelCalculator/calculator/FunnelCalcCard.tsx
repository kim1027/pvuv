import { useIntl } from 'react-intl';
import { LlmsMarkup } from '@/core/prerender/domain';
import FunnelResult from '@/pages/ToolFunnelCalculator/calculator/FunnelResult';
import FunnelStepsForm from '@/pages/ToolFunnelCalculator/calculator/FunnelStepsForm';

/**
 * 漏斗计算器（设计稿 T2 `FunnelCalcCard`，KitV2 09 / 10 的原子拼成；卡片外框与 T1 生成器同一种）：左栏填各步，右栏是结果。
 * 状态：空 · 填好 · 不是整数（T2a）· 后一步更多（T2b）· 中间一步是 0（T2c）· 八步（T2d）· 第 1 步是 0 / 超过上限（T2e）——
 * 都由 `FunnelCalcStore` 的值推出来（`FunnelMath`）。
 *
 * 整块 `LlmsMarkup.SKIP`：输入框读成 Markdown 是噪音，`.md` 里靠首段与算式表说清这个工具做什么。
 */
const FunnelCalcCard = () => {
  const intl = useIntl();
  return (
    <section
      aria-label={intl.formatMessage({ id: 'tools.funnel.card.label' })}
      {...LlmsMarkup.SKIP}
      className="flex flex-wrap items-start gap-7 rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)] max-sm:p-4"
    >
      <FunnelStepsForm />
      <FunnelResult />
    </section>
  );
};

export default FunnelCalcCard;
