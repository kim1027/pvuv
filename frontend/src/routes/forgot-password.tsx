import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import ForgotPassword from '@/pages/ForgotPassword';
import { RouteGuards } from '@/routes/-guards';

/** `/forgot-password`：要一封重设密码的信（设计稿 02o，2026-12-05）。只给游客看；只在浏览器渲染，不收录。 */
export const Route = createFileRoute('/forgot-password')({
  ssr: false,
  validateSearch: RouteGuards.loginSearch,
  beforeLoad: RouteGuards.guestOnly,
  head: () => AuthDocumentTitle.head('forgot'),
  component: ForgotPassword,
});
