import { createFileRoute } from '@tanstack/react-router';
import { ReportSearch } from '@/core/report/report-search';
import { SiteConfig } from '@/core/site/config';
import SiteReport from '@/pages/SiteReport';

/** `/sites/:siteId/sources`：12 Sources（设计稿 AnalyticsReport）。周期与筛选在地址里（`ReportSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/sources')({
  validateSearch: ReportSearch.parse,
  head: () => ({ meta: [{ title: `Sources — ${SiteConfig.NAME}` }] }),
  component: SourcesReport,
});

function SourcesReport() {
  return <SiteReport kind="sources" />;
}
