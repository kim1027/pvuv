import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { ReportHeader } from '@/components/ReportHeader';
import { SiteNotFound } from '@/components/SiteNotFound';
import { ReportSearch } from '@/core/report/report-search';
import { RetentionSearch, type RetentionSearchState } from '@/core/report/retention-search';
import { SitePages } from '@/core/site/site-pages';
import { type CohortCase, CohortCard } from '@/pages/SiteRetention/CohortCard';
import { NewReturningCard } from '@/pages/SiteRetention/NewReturningCard';
import { SourcesReturnCard } from '@/pages/SiteRetention/SourcesReturnCard';
import type { RetentionReport } from '@/repositories/reports/schema';
import { useStores } from '@/stores';

/** 同期群那块画哪一种：判断放在编排它的这一层（`CohortCard` 只按给的情况画）。 */
class RetentionCase {
  static of(report: RetentionReport): CohortCase {
    if (report.who === 'users' && !report.has_identify) return 'no-identify';
    if (!report.enough_history) return 'young';
    if (report.cohorts_computing || !report.cohorts) return 'computing';
    return 'grid';
  }

  /** UTC 今天（统计按 UTC 天，17b 的「N days ago」也按 UTC 算）。 */
  static today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}

/**
 * 17 Retention（设计稿 RetentionScreen）：17.1 同期群（最近 8 周，不受周期影响）· 17.2 新老访客（跟周期）· 17.3 哪些来源带来会回来的人。
 *
 * 状态：17c 加载骨架 · 17d 加载失败 + 重试 · 17a Signed-in users 但站点还没调 identify · 17b 历史不到两个完整周（17.2 照常）·
 * 同期群 / 按天还在算（`RetentionStore` 每 3 秒静默再问）· 正常。周期、筛选、Who 在地址里（`RetentionSearch`）。
 */
const SiteRetention = observer(() => {
  const { siteId } = useParams({ strict: false }) as { siteId: string };
  const search = useSearch({ strict: false }) as RetentionSearchState;
  const navigate = useNavigate();
  const intl = useIntl();
  const { retention, sites } = useStores();
  const site = sites.find(siteId);
  const page = SitePages.of('retention');
  const days = ReportSearch.days(search);
  const filters = ReportSearch.filters(search);
  const filterKey = filters.join('\n');
  const who = RetentionSearch.who(search);

  useEffect(() => {
    void retention.load(siteId, { days, filters, who }, true);
  }, [siteId, days, filterKey, who]);
  useEffect(() => () => retention.dispose(), []);

  if (sites.loaded && !site) return <SiteNotFound />;

  // 只改地址：数据由上面的 effect 跟着地址重新拉（返回 / 前进也一样）
  const go = (next: RetentionSearchState) => void navigate({ to: '.', search: next as never });
  const data = retention.status === 'ready' ? retention.data : null;
  const view = data ? RetentionCase.of(data) : null;
  const label = intl.formatMessage(page.label);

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

      {retention.status === 'error' ? (
        <div data-screen-label="17d Couldn't load">
          <LoadFailedNotice title={intl.formatMessage({ id: 'retention.loadFailed' })} failure={retention.failure} onRetry={retention.retry} />
        </div>
      ) : null}
      {retention.status === 'loading' ? <RetentionSkeleton /> : null}

      {data && view ? (
        <>
          <CohortCard
            report={data}
            view={view}
            siteName={site?.name ?? intl.formatMessage({ id: 'retention.young.thisSite' })}
            today={RetentionCase.today()}
            onWho={(next) => go(RetentionSearch.withWho(search, next))}
          />
          <NewReturningCard who={data.who} days={data.daily} computing={data.daily_computing} />
          {view === 'grid' && data.cohorts ? (
            <SourcesReturnCard who={data.who} cohorts={data.cohorts} onFilter={(term) => go(ReportSearch.withFilter(search, term))} />
          ) : null}
        </>
      ) : null}
    </main>
  );
});

/** 17c 骨架：同期群一大张 + 按天一张，形状与真实布局一致。 */
const RetentionSkeleton = () => (
  <div aria-busy="true" data-screen-label="17c Loading" className="flex flex-col gap-4">
    <Card className="h-[380px] p-5">
      <div className="skeleton h-4 w-1/3" />
    </Card>
    <Card className="h-[240px] p-5">
      <div className="skeleton h-4 w-1/4" />
    </Card>
  </div>
);

export default SiteRetention;
