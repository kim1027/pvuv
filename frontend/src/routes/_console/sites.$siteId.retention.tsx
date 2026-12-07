import { createFileRoute } from '@tanstack/react-router';
import { RetentionSearch } from '@/core/report/retention-search';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteRetention from '@/pages/SiteRetention';

/** `/sites/:siteId/retention`：17 Retention（设计稿 RetentionScreen）。周期、筛选与 Who 在地址里（`RetentionSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/retention')({
  validateSearch: RetentionSearch.parse,
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('retention') }] }),
  component: SiteRetention,
});
