import { createFileRoute } from '@tanstack/react-router';
import DocsUsers from '@/pages/DocsUsers';
import { DocsUsersSeo } from '@/pages/DocsUsers/seo';

/** `/docs/track-logged-in-users`：公开文档「登录用户与留存」（2026-12-07），构建时预渲染。SEO 在 `DocsUsersSeo`。 */
export const Route = createFileRoute('/docs/track-logged-in-users')({
  head: () => DocsUsersSeo.head(),
  component: DocsUsers,
});
