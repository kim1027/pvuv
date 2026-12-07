import { createFileRoute } from '@tanstack/react-router';
import { GoalsSearch } from '@/core/report/goals-search';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import SiteGoals from '@/pages/SiteGoals';

/** `/sites/:siteId/goals`：15 Goals（设计稿 GoalsScreen）。周期、筛选与 15.3 的页签在地址里（`GoalsSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/goals')({
  validateSearch: GoalsSearch.parse,
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.ofSitePage('goals') }] }),
  component: SiteGoals,
});
