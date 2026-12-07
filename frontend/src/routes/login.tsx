import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import Login from '@/pages/Login';
import { RouteGuards } from '@/routes/-guards';

/** `/login`：只给游客看；已登录的人送回控制台。只在浏览器渲染（要先确认身份）。 */
export const Route = createFileRoute('/login')({
  ssr: false,
  validateSearch: RouteGuards.loginSearch,
  beforeLoad: RouteGuards.guestOnly,
  head: () => AuthDocumentTitle.head('signIn'),
  component: Login,
});
