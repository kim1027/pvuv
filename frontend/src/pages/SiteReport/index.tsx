import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { ReportHeader } from '@/components/ReportHeader';
import { SiteNotFound } from '@/components/SiteNotFound';
import { ReportLabels } from '@/core/report/report-labels';
import { QualitySearch, type QualitySearchState } from '@/core/report/quality-search';
import { ReportSearch } from '@/core/report/report-search';
import { SitePages } from '@/core/site/site-pages';
import ReportCard, { type FindRequest } from '@/pages/SiteReport/ReportCard';
import { ReportSections } from '@/pages/SiteReport/report-sections';
import { useStores } from '@/stores';
import type { ReportData, ReportKind } from '@/stores/report';

/**
 * 站点报表 11 Pages · 12 Sources · 13 Audience · 14 Traffic quality（设计稿 AnalyticsReport：一个数据驱动的部件，
 * 四个报表因同一个原因变化，所以是同一个页面，只是区块不同，见 `report-sections`）。
 *
 * 状态：加载中骨架 · 加载失败 + 重试 · 11a 还没有数据（不带筛选、这段时间一个访客都没有）·
 * 11d 筛选没匹配（带筛选、没有真人访问）· 有数据。周期与筛选在地址里（`ReportSearch`），侧栏切报表时原样带过去；
 * 14 另有 14.4 Pages 的爬虫胶囊 `?crawler=`（`QualitySearch`，只属于那张卡片，侧栏不带走）。
 */
const SiteReport = observer(({ kind }: { kind: ReportKind }) => {
  const { siteId } = useParams({ strict: false }) as { siteId: string };
  const search = useSearch({ strict: false }) as QualitySearchState;
  const navigate = useNavigate();
  const intl = useIntl();
  const { report, sites } = useStores();
  const site = sites.find(siteId);
  const page = SitePages.of(kind);
  const days = ReportSearch.days(search);
  const filters = ReportSearch.filters(search);
  const filterKey = filters.join('\n');
  // 14.4 Pages 的爬虫胶囊只属于 14；别的报表的路由不认 `crawler`，这里也不读
  const crawler = kind === 'quality' ? QualitySearch.crawler(search) : null;
  // 11 的「更多」（Entry / Exit pages，默认收起，2026-12-08 用户「收进更多」）与 11.5 → 11.1 查找框：页面自己的状态，不进地址
  const [moreOpen, setMoreOpen] = useState(false);
  const [findRequest, setFindRequest] = useState<FindRequest | null>(null);

  useEffect(() => {
    void report.load(kind, siteId, { days, filters }, crawler);
  }, [kind, siteId, days, filterKey, crawler]);
  useEffect(() => () => report.dispose(), []);

  if (sites.loaded && !site) return <SiteNotFound />;

  // 只改地址：数据由上面的 effect 跟着地址重新拉（返回 / 前进也一样）
  const go = (next: QualitySearchState) => void navigate({ to: '.', search: next as never });
  const data = report.status === 'ready' && report.data?.kind === kind ? report.data : null;
  const state = data ? SiteReportState.of(data, filters.length > 0) : null;

  const label = intl.formatMessage(page.label);
  const sections = data ? ReportSections.of(data) : [];
  const firstMore = sections.find((section) => section.kind === 'table' && section.more)?.id;

  return (
    <main data-screen-label={`${page.num} ${label}`} className="flex flex-col gap-5 px-8 py-7">
      <ReportHeader
        title={label}
        siteName={site?.name ?? '…'}
        purpose={page.purpose ? intl.formatMessage(page.purpose) : ''}
        days={days}
        onDays={(next) => go(ReportSearch.withDays(search, next))}
        filters={filters}
        onRemoveFilter={(term) => go(ReportSearch.withoutFilter(search, term))}
      />

      {report.status === 'error' ? (
        <LoadFailedNotice
          title={intl.formatMessage({ id: 'report.page.loadFailed' }, { page: label })}
          failure={report.failure}
          onRetry={report.retry}
        />
      ) : null}
      {report.status === 'loading' ? <ReportSkeleton /> : null}
      {state === 'empty' ? (
        <Card as="section" data-screen-label={`${page.num}a No data yet`} className="flex max-w-[760px] flex-col gap-2.5 p-7">
          <Kicker>{intl.formatMessage({ id: 'report.page.empty.kicker' })}</Kicker>
          <h2 className="m-0 font-display text-xl font-bold text-ink">{intl.formatMessage({ id: 'report.page.empty.title' })}</h2>
          <p className="m-0 text-sm leading-relaxed">{intl.formatMessage({ id: 'report.page.empty.text' }, { days })}</p>
          <Link to="/sites/$siteId/settings" params={{ siteId }} className="text-[13px] font-semibold">
            {intl.formatMessage({ id: 'report.page.empty.settings' })}
          </Link>
        </Card>
      ) : null}
      {state === 'noMatch' ? (
        <section
          data-screen-label="11d Filters match nothing"
          className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-dashed border-field p-6"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[15px] font-semibold text-ink">
              {intl.formatMessage({ id: 'report.page.noMatch.title' }, { filters: FilterChips.joined(intl, filters) })}
            </span>
            <span className="text-[13px]">{intl.formatMessage({ id: 'report.page.noMatch.text' })}</span>
          </div>
          <Button kind="ghost" onClick={() => go({ ...search, filter: undefined })}>
            {intl.formatMessage({ id: 'report.page.noMatch.clear' })}
          </Button>
        </section>
      ) : null}
      {state === 'ready' && data ? (
        <div className="grid grid-cols-2 items-start gap-4 max-lg:grid-cols-1">
          {sections.flatMap((section) => {
            const card = (
              <ReportCard
                key={section.id}
                section={section}
                onFilter={(term) => go(ReportSearch.withFilter(search, term))}
                onLocal={(value) => go(QualitySearch.withCrawler(search, value))}
                onFind={(query) => setFindRequest((last) => ({ query, seq: (last?.seq ?? 0) + 1 }))}
                findRequest={findRequest}
              />
            );
            if (section.kind !== 'table' || !section.more) return card;
            // 「更多」开关画在第一个收起的区块的位置上；关着时收起的区块都不画
            const toggle =
              section.id === firstMore ? (
                <div key="more" data-screen-label={`${page.num} · More${moreOpen ? ' (open)' : ''}`} className="col-span-full">
                  <Button kind="ghost" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)}>
                    {ReportSections.more(moreOpen)}
                  </Button>
                </div>
              ) : null;
            return [toggle, moreOpen ? card : null];
          })}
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

/** 11d 那句里的筛选：胶囊文字两两用「{left} and {right}」连起来（筛选之间是 AND）。 */
class FilterChips {
  /**
   * 不用 `Intl.ListFormat`：它的英文连接是「a, b, and c」，原来写的是「a and b and c」（逐字不变）；
   * 每一对走语言包，译文可以换连接词。
   */
  static joined(intl: IntlShape, filters: readonly string[]): string {
    const chips = filters.map((term) => ReportLabels.chip(term));
    // 11d 只在带筛选时出现；空数组的 reduce 没有初值会抛错，挡一下
    if (chips.length === 0) return '';
    return chips.reduce((left, right) => intl.formatMessage({ id: 'report.page.noMatch.and' }, { left, right }));
  }
}

export default SiteReport;
