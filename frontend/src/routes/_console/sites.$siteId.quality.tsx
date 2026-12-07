import { createFileRoute } from '@tanstack/react-router';
import { ReportSearch } from '@/core/report/report-search';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteReport from '@/pages/SiteReport';

/** `/sites/:siteId/quality`：14 Traffic quality（设计稿 AnalyticsReport）。周期与筛选在地址里（`ReportSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/quality')({
  validateSearch: ReportSearch.parse,
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('quality') }] }),
  component: QualityReport,
});

function QualityReport() {
  return <SiteReport kind="quality" />;
}
