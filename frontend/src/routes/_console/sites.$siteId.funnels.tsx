import { createFileRoute } from '@tanstack/react-router';
import { FunnelsSearch } from '@/core/report/funnels-search';
import { SiteConfig } from '@/core/site/config';
import SiteFunnels from '@/pages/SiteFunnels';

/** `/sites/:siteId/funnels`：16 Funnels（设计稿 FunnelsScreen）。周期、筛选与 16.3 的页签在地址里（`FunnelsSearch`）。 */
export const Route = createFileRoute('/_console/sites/$siteId/funnels')({
  validateSearch: FunnelsSearch.parse,
  head: () => ({ meta: [{ title: `Funnels — ${SiteConfig.NAME}` }] }),
  component: SiteFunnels,
});
