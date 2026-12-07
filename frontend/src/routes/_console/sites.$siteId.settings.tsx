import { createFileRoute } from '@tanstack/react-router';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteSettings from '@/pages/SiteSettings';

/** `/sites/:siteId/settings`：站点设置与嵌入代码（设计稿 05）。 */
export const Route = createFileRoute('/_console/sites/$siteId/settings')({
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('settings') }] }),
  component: SiteSettings,
});
