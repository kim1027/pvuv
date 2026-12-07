import { createFileRoute } from '@tanstack/react-router';
import DocsTraffic from '@/pages/DocsTraffic';
import { DocsTrafficSeo } from '@/pages/DocsTraffic/seo';

/** `/docs/traffic-sources-report`：公开文档「来源与质量报表」（2026-12-07），构建时预渲染。SEO 在 `DocsTrafficSeo`。 */
export const Route = createFileRoute('/docs/traffic-sources-report')({
  head: () => DocsTrafficSeo.head(),
  component: DocsTraffic,
});
