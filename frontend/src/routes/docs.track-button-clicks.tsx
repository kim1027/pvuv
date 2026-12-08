import { createFileRoute } from '@tanstack/react-router';
import DocsClicks from '@/pages/DocsClicks';
import { DocsClicksSeo } from '@/pages/DocsClicks/seo';

/** `/docs/track-button-clicks`：公开文档「按钮点击与表单」（2026-12-08，设计稿 06c），构建时预渲染。SEO 在 `DocsClicksSeo`。 */
export const Route = createFileRoute('/docs/track-button-clicks')({
  head: () => DocsClicksSeo.head(),
  component: DocsClicks,
});
