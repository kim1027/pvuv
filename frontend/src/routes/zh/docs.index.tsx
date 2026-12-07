import { createFileRoute } from '@tanstack/react-router';
import DocsHub from '@/pages/DocsHub';
import { DocsHubSeo } from '@/pages/DocsHub/seo';

/** `/zh/docs`：中文文档总览（与 `routes/docs.index.tsx` 同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/')({
  head: () => DocsHubSeo.head('zh'),
  component: DocsHub,
});
