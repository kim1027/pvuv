import { createFileRoute } from '@tanstack/react-router';
import DocsTraffic from '@/pages/DocsTraffic';
import { DocsTrafficSeo } from '@/pages/DocsTraffic/seo';

/** `/zh/docs/traffic-sources-report`：中文「流量来源与质量报表」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/traffic-sources-report')({
  head: () => DocsTrafficSeo.head('zh'),
  component: DocsTraffic,
});
