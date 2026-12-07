import { createFileRoute } from '@tanstack/react-router';
import DocsHub from '@/pages/DocsHub';
import { DocsHubSeo } from '@/pages/DocsHub/seo';

/** `/docs`：公开的文档总览（设计稿 06h，2026-12-07），构建时预渲染。标题、描述、结构化数据在 `DocsHubSeo`。 */
export const Route = createFileRoute('/docs/')({
  head: () => DocsHubSeo.head(),
  component: DocsHub,
});
