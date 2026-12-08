import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import OAuthCallback from '@/pages/OAuthCallback';
import { RouteGuards } from '@/routes/-guards';

/** `/oauth/callback`：Google 授权后回到这里（地址必须与 Google 控制台登记、后端校验的逐字一致）。渲染前准备界面语言。 */
export const Route = createFileRoute('/oauth/callback')({
  ssr: false,
  beforeLoad: RouteGuards.prepareLocale,
  head: () => AuthDocumentTitle.head('oauth'),
  component: OAuthCallback,
});
