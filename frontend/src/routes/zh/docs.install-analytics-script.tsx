import { createFileRoute } from '@tanstack/react-router';
import Docs from '@/pages/Docs';
import { DocsSeo } from '@/pages/Docs/seo';

/** `/zh/docs/install-analytics-script`：中文安装指南（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/install-analytics-script')({
  head: () => DocsSeo.head('zh'),
  component: Docs,
});
