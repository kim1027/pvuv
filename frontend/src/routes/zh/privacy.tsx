import { createFileRoute } from '@tanstack/react-router';
import Legal from '@/pages/Legal';
import { LegalSeo } from '@/pages/Legal/seo';

/** `/zh/privacy`：隐私政策中文版（页顶写明以英文版为准，`pages/Legal`）。 */
export const Route = createFileRoute('/zh/privacy')({
  head: () => LegalSeo.head('privacy', 'zh'),
  component: () => <Legal doc="privacy" />,
});
