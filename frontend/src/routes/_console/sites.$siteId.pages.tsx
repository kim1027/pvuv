import { createFileRoute } from '@tanstack/react-router';
import { ReportSearch } from '@/core/report/report-search';
import { SiteConfig } from '@/core/site/config';
import SiteReport from '@/pages/SiteReport';

/** `/sites/:siteId/pages`：11 Pages（设计稿 AnalyticsReport）。周期与筛选在地址里（`ReportSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/pages')({
  validateSearch: ReportSearch.parse,
  head: () => ({ meta: [{ title: `Pages — ${SiteConfig.NAME}` }] }),
  component: PagesReport,
});

function PagesReport() {
  return <SiteReport kind="pages" />;
}
