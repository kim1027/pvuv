import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { ReportHeader } from '@/components/ReportHeader';
import { SiteNotFound } from '@/components/SiteNotFound';
import { ReportLabels } from '@/core/report/report-labels';
import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import { SitePages } from '@/core/site/site-pages';
import ReportCard from '@/pages/SiteReport/ReportCard';
import { ReportSections } from '@/pages/SiteReport/report-sections';
import { useStores } from '@/stores';
import type { ReportData, ReportKind } from '@/stores/report';

/**
 * 站点报表 11 Pages · 12 Sources · 13 Audience · 14 Traffic quality（设计稿 AnalyticsReport：一个数据驱动的部件，
 * 四个报表因同一个原因变化，所以是同一个页面，只是区块不同，见 `report-sections`）。
 *
 * 状态：加载中骨架 · 加载失败 + 重试 · 11a 还没有数据（不带筛选、这段时间一个访客都没有）·
 * 11d 筛选没匹配（带筛选、没有真人访问）· 有数据。周期与筛选在地址里（`ReportSearch`），侧栏切报表时原样带过去。
 */
const SiteReport = observer(({ kind }: { kind: ReportKind }) => {
  const { siteId } = useParams({ strict: false }) as { siteId: string };
  const search = useSearch({ strict: false }) as ReportSearchState;
  const navigate = useNavigate();
  const { report, sites } = useStores();
  const site = sites.find(siteId);
  const page = SitePages.of(kind);
  const days = ReportSearch.days(search);
  const filters = ReportSearch.filters(search);
  const filterKey = filters.join('\n');

  useEffect(() => {
    void report.load(kind, siteId, { days, filters });
  }, [kind, siteId, days, filterKey]);
  useEffect(() => () => report.dispose(), []);

  if (sites.loaded && !site) return <SiteNotFound />;

  // 只改地址：数据由上面的 effect 跟着地址重新拉（返回 / 前进也一样）
  const go = (next: ReportSearchState) => void navigate({ to: '.', search: next as never });
  const data = report.status === 'ready' && report.data?.kind === kind ? report.data : null;
  const state = data ? SiteReportState.of(data, filters.length > 0) : null;

  return (
    <main data-screen-label={`${page.num} ${page.label}`} className="flex flex-col gap-5 px-8 py-7">
      <ReportHeader
        title={page.label}
        siteName={site?.name ?? '…'}
        purpose={page.purpose}
        days={days}
        onDays={(next) => go(ReportSearch.withDays(search, next))}
        filters={filters}
        onRemoveFilter={(term) => go(ReportSearch.withoutFilter(search, term))}
      />

      {report.status === 'error' ? (
        <LoadFailedNotice title={`Couldn’t load ${page.label}`} failure={report.failure} onRetry={report.retry} />
      ) : null}
      {report.status === 'loading' ? <ReportSkeleton /> : null}
      {state === 'empty' ? (
        <Card as="section" data-screen-label={`${page.num}a No data yet`} className="flex max-w-[760px] flex-col gap-2.5 p-7">
          <Kicker>No data yet</Kicker>
          <h2 className="m-0 font-display text-xl font-bold text-ink">No visits in this period</h2>
          <p className="m-0 text-sm leading-relaxed">
            No visit has arrived in the last {days} days. Once the code is on your pages, new visits show up within a minute.
          </p>
          <Link to="/sites/$siteId/settings" params={{ siteId }} className="text-[13px] font-semibold">
            Check the embed code
          </Link>
        </Card>
      ) : null}
      {state === 'noMatch' ? (
        <section
          data-screen-label="11d Filters match nothing"
          className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-dashed border-field p-6"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[15px] font-semibold text-ink">No human visits match {filters.map(ReportLabels.chip).join(' and ')}</span>
            <span className="text-[13px]">Filters combine with AND. Remove one to widen the view.</span>
          </div>
          <Button kind="ghost" onClick={() => go({ ...search, filter: undefined })}>
            Clear filters
          </Button>
        </section>
      ) : null}
      {state === 'ready' && data ? (
        <div className="grid grid-cols-2 items-start gap-4 max-lg:grid-cols-1">
          {ReportSections.of(data).map((section) => (
            <ReportCard
              key={section.id}
              section={section}
              onFilter={(term) => go(ReportSearch.withFilter(search, term))}
            />
          ))}
        </div>
      ) : null}
    </main>
  );
});

/** 骨架：两列卡片，形状与真实布局一致。 */
const ReportSkeleton = () => (
  <div aria-busy="true" className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
    {[
      { id: 'a', size: 'col-span-full h-[320px]' },
      { id: 'b', size: 'h-[260px]' },
      { id: 'c', size: 'h-[260px]' },
      { id: 'd', size: 'col-span-full h-[220px]' },
    ].map(({ id, size }) => (
      <Card key={id} className={`p-5 ${size}`}>
        <div className="skeleton h-4 w-1/3" />
      </Card>
    ))}
  </div>
);

/** 有数据时画哪一种：没有数据 / 筛选没匹配 / 正常。判断依赖「有没有筛选」与报表的总数，都在这里。 */
class SiteReportState {
  static of(data: ReportData, filtered: boolean): 'empty' | 'noMatch' | 'ready' {
    if (data.kind === 'quality') {
      const total = data.report.verdicts.reduce((sum, row) => sum + row.pageviews, 0);
      if (total > 0) return 'ready';
      return filtered ? 'noMatch' : 'empty';
    }
    const totals = data.report.totals;
    if (filtered) return totals.visitors > 0 ? 'ready' : 'noMatch';
    return totals.all_visitors > 0 ? 'ready' : 'empty';
  }
}

export default SiteReport;
