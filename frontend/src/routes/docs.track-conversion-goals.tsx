import { createFileRoute } from '@tanstack/react-router';
import DocsGoals from '@/pages/DocsGoals';
import { DocsGoalsSeo } from '@/pages/DocsGoals/seo';

/** `/docs/track-conversion-goals`：公开文档「目标与收入」（2026-12-07），构建时预渲染。SEO 在 `DocsGoalsSeo`。 */
export const Route = createFileRoute('/docs/track-conversion-goals')({
  head: () => DocsGoalsSeo.head(),
  component: DocsGoals,
});
