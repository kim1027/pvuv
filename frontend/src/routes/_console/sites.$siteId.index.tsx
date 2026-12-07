import { createFileRoute } from '@tanstack/react-router';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteDashboard from '@/pages/SiteDashboard';

/** `/sites/:siteId`：站点看板（设计稿 04）。 */
export const Route = createFileRoute('/_console/sites/$siteId/')({
  // 与侧栏、面包屑同名（2026-12-04 起 04 叫 Overview，是几个报表之一）
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('overview') }] }),
  component: SiteDashboard,
});
