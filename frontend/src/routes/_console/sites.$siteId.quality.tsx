import { createFileRoute } from '@tanstack/react-router';
import { QualitySearch } from '@/core/report/quality-search';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteReport from '@/pages/SiteReport';

/**
 * `/sites/:siteId/quality`：14 Traffic quality（设计稿 AnalyticsReport）。周期、筛选与 14.4 Pages 的爬虫胶囊在地址里（`QualitySearch`）。
 */
export const Route = createFileRoute('/_console/sites/$siteId/quality')({
  validateSearch: QualitySearch.parse,
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('quality') }] }),
  component: QualityReport,
});

function QualityReport() {
  return <SiteReport kind="quality" />;
}
