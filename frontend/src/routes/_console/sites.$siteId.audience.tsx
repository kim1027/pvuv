import { createFileRoute } from '@tanstack/react-router';
import { ReportSearch } from '@/core/report/report-search';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteReport from '@/pages/SiteReport';

/** `/sites/:siteId/audience`：13 Audience（设计稿 AnalyticsReport）。周期与筛选在地址里（`ReportSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/audience')({
  validateSearch: ReportSearch.parse,
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('audience') }] }),
  component: AudienceReport,
});

function AudienceReport() {
  return <SiteReport kind="audience" />;
}
