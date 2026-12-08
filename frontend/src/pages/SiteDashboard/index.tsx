import { useParams } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { Segmented } from '@/components/Segmented';
import { SiteNotFound } from '@/components/SiteNotFound';
import { DashboardView } from '@/pages/SiteDashboard/dashboard-view';
import LiveCard from '@/pages/SiteDashboard/LiveCard';
import { DashboardBody, DashboardEmpty, DashboardSkeleton } from '@/pages/SiteDashboard/sections';
import { useStores } from '@/stores';
import { DashboardStore } from '@/stores/dashboard';

/**
 * 站点看板（设计稿 04）。按状态画：加载中骨架（04a）· 还没有数据（04b）· 加载失败 + 重试（04c）· 有数据。
 * 时间段 7 / 30 / 90 天，按 UTC 天。站点不存在或不属于自己（后端统一 404）时给一句话和回列表的入口。
 */
const SiteDashboard = observer(() => {
  const { siteId } = useParams({ from: '/_console/sites/$siteId/' });
  const intl = useIntl();
  const { dashboard, live, sites } = useStores();
  const site = sites.find(siteId);
  const missing = sites.loaded && !site;

  useEffect(() => {
    if (missing) return;
    void dashboard.load(siteId);
    live.start(siteId);
    return () => {
      dashboard.dispose();
      live.stop();
    };
  }, [siteId, missing]);

  if (missing) return <SiteNotFound />;

  return (
    <main data-screen-label="04 Site dashboard" className="flex flex-col gap-5 px-8 py-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="m-0 font-display text-[22px] font-bold tracking-[-0.01em] text-ink">{site?.name ?? '…'}</h1>
          <span className="text-[13px] text-muted">{site ? DashboardHeader.line(intl, site.allowed_domains, dashboard) : ' '}</span>
        </div>
        <Segmented
          label={intl.formatMessage({ id: 'report.periodPicker.label' })}
          value={dashboard.days}
          onPick={dashboard.setDays}
          options={DashboardStore.PERIODS.map((days) => ({ value: days, label: intl.formatMessage({ id: 'report.periodPicker.days' }, { days }) }))}
        />
      </div>

      {/* W4 不跟周期走，所以在周期的各状态之外、始终在最上面（设计稿 LiveCard） */}
      <LiveCard />
      {dashboard.status === 'error' ? (
        <LoadFailedNotice
          title={intl.formatMessage({ id: 'report.dashboard.loadFailed' })}
          failure={dashboard.failure}
          onRetry={dashboard.retry}
        />
      ) : null}
      {dashboard.status === 'loading' ? <DashboardSkeleton /> : null}
      {dashboard.status === 'empty' ? <DashboardEmpty siteId={siteId} /> : null}
      {dashboard.status === 'ready' && dashboard.data ? <DashboardBody siteId={siteId} days={dashboard.days} data={dashboard.data} /> : null}
    </main>
  );
});

/**
 * 页头那一行（设计稿 04 · 2026-12-08）：域名 · 日期按 UTC · 比的是哪一段。数据还没到（加载中、出错、04b）时只写前两样；
 * 站点比上一周期新（04f）时说明为什么不比。
 */
class DashboardHeader {
  static line(intl: IntlShape, domains: readonly string[], dashboard: DashboardStore): string {
    const values = { domains: domains.join(', ') };
    const data = dashboard.status === 'ready' ? dashboard.data : null;
    if (!data) return intl.formatMessage({ id: 'report.dashboard.domains' }, values);
    if (!data.changes.has_previous) {
      return intl.formatMessage({ id: 'report.dashboard.notCompared' }, { ...values, days: dashboard.days });
    }
    return intl.formatMessage(
      { id: 'report.dashboard.compared' },
      { ...values, span: DashboardView.previousSpan(data.daily, dashboard.days) },
    );
  }
}

export default SiteDashboard;
