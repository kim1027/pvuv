import { createFileRoute } from '@tanstack/react-router';
import Legal from '@/pages/Legal';
import { LegalSeo } from '@/pages/Legal/seo';

/** `/zh/terms`：服务条款中文版（页顶写明以英文版为准，`pages/Legal`）。 */
export const Route = createFileRoute('/zh/terms')({
  head: () => LegalSeo.head('terms', 'zh'),
  component: () => <Legal doc="terms" />,
});
