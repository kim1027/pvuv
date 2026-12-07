import { createFileRoute } from '@tanstack/react-router';
import ToolFunnelCalculator from '@/pages/ToolFunnelCalculator';
import { ToolFunnelCalculatorSeo } from '@/pages/ToolFunnelCalculator/seo';

/** `/conversion-funnel-calculator`：公开的免费工具页「漏斗计算器」（2026-12-07），构建时预渲染。SEO 在 `ToolFunnelCalculatorSeo`。 */
export const Route = createFileRoute('/conversion-funnel-calculator')({
  head: () => ToolFunnelCalculatorSeo.head(),
  component: ToolFunnelCalculator,
});
