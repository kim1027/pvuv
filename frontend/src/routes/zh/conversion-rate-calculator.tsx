import { createFileRoute } from '@tanstack/react-router';
import ToolConversionRate from '@/pages/ToolConversionRate';
import { ToolConversionRateSeo } from '@/pages/ToolConversionRate/seo';

/** `/zh/conversion-rate-calculator`：中文「转化率计算器」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/conversion-rate-calculator')({
  head: () => ToolConversionRateSeo.head('zh'),
  component: ToolConversionRate,
});
