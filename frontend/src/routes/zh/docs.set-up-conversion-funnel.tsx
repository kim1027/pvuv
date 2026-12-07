import { createFileRoute } from '@tanstack/react-router';
import DocsFunnels from '@/pages/DocsFunnels';
import { DocsFunnelsSeo } from '@/pages/DocsFunnels/seo';

/** `/zh/docs/set-up-conversion-funnel`：中文「设置转化漏斗」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/set-up-conversion-funnel')({
  head: () => DocsFunnelsSeo.head('zh'),
  component: DocsFunnels,
});
