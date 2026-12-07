import { createFileRoute } from '@tanstack/react-router';
import ToolFunnelCalculator from '@/pages/ToolFunnelCalculator';
import { ToolFunnelCalculatorSeo } from '@/pages/ToolFunnelCalculator/seo';

/** `/zh/conversion-funnel-calculator`：中文「转化漏斗计算器」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/conversion-funnel-calculator')({
  head: () => ToolFunnelCalculatorSeo.head('zh'),
  component: ToolFunnelCalculator,
});
