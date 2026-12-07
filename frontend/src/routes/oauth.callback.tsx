import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import OAuthCallback from '@/pages/OAuthCallback';

/** `/oauth/callback`：Google 授权后回到这里（地址必须与 Google 控制台登记、后端校验的逐字一致）。 */
export const Route = createFileRoute('/oauth/callback')({
  ssr: false,
  head: () => AuthDocumentTitle.head('oauth'),
  component: OAuthCallback,
});
