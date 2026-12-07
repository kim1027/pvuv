import { createFileRoute } from '@tanstack/react-router';
import DocsFunnels from '@/pages/DocsFunnels';
import { DocsFunnelsSeo } from '@/pages/DocsFunnels/seo';

/** `/docs/set-up-conversion-funnel`：公开文档「漏斗」（2026-12-07），构建时预渲染。SEO 在 `DocsFunnelsSeo`。 */
export const Route = createFileRoute('/docs/set-up-conversion-funnel')({
  head: () => DocsFunnelsSeo.head(),
  component: DocsFunnels,
});
