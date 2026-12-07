import { createFileRoute } from '@tanstack/react-router';
import Pricing from '@/pages/Pricing';
import { PricingSeo } from '@/pages/Pricing/seo';

/** `/zh/pricing`：中文定价页（与 `routes/pricing.tsx` 同一个页面组件）。 */
export const Route = createFileRoute('/zh/pricing')({
  head: () => PricingSeo.head('zh'),
  component: Pricing,
});
