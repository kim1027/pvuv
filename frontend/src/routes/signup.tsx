import { createFileRoute } from '@tanstack/react-router';
import { SiteConfig } from '@/core/site/config';
import SignUp from '@/pages/SignUp';
import { RouteGuards } from '@/routes/-guards';

/** `/signup`：邮箱注册（设计稿 02k，2026-12-05）。只给游客看；只在浏览器渲染，不收录。 */
export const Route = createFileRoute('/signup')({
  ssr: false,
  validateSearch: RouteGuards.loginSearch,
  beforeLoad: RouteGuards.guestOnly,
  head: () => ({ meta: [{ title: `Create your account — ${SiteConfig.NAME}` }, { name: 'robots', content: 'noindex' }] }),
  component: SignUp,
});
