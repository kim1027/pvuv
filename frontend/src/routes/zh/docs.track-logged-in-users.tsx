import { createFileRoute } from '@tanstack/react-router';
import DocsUsers from '@/pages/DocsUsers';
import { DocsUsersSeo } from '@/pages/DocsUsers/seo';

/** `/zh/docs/track-logged-in-users`：中文「登录用户与留存」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/docs/track-logged-in-users')({
  head: () => DocsUsersSeo.head('zh'),
  component: DocsUsers,
});
