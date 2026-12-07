import { createFileRoute } from '@tanstack/react-router';
import DocsGoals from '@/pages/DocsGoals';
import { DocsGoalsSeo } from '@/pages/DocsGoals/seo';

/** `/zh/docs/track-conversion-goals`：中文「转化目标与收入」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/track-conversion-goals')({
  head: () => DocsGoalsSeo.head('zh'),
  component: DocsGoals,
});
