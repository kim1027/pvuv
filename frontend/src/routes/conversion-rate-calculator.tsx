import { createFileRoute } from '@tanstack/react-router';
import ToolConversionRate from '@/pages/ToolConversionRate';
import { ToolConversionRateSeo } from '@/pages/ToolConversionRate/seo';

/** `/conversion-rate-calculator`：公开的免费工具页「转化率计算器」（2026-12-07），构建时预渲染。SEO 在 `ToolConversionRateSeo`。 */
export const Route = createFileRoute('/conversion-rate-calculator')({
  head: () => ToolConversionRateSeo.head(),
  component: ToolConversionRate,
});
