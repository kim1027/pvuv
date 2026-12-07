import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { ReportHeader } from '@/components/ReportHeader';
import { SiteNotFound } from '@/components/SiteNotFound';
import { FunnelsSearch, type FunnelsSearchState } from '@/core/report/funnels-search';
import { ReportSearch } from '@/core/report/report-search';
import { SitePages } from '@/core/site/site-pages';
import { FunnelComputing } from '@/pages/SiteFunnels/FunnelComputing';
import { FunnelDropCard } from '@/pages/SiteFunnels/FunnelDropCard';
import { FunnelModal } from '@/pages/SiteFunnels/FunnelModal';
import { FunnelStepsCard } from '@/pages/SiteFunnels/FunnelStepsCard';
import { FunnelsEmpty } from '@/pages/SiteFunnels/FunnelsEmpty';
import { FunnelTiles } from '@/pages/SiteFunnels/FunnelTiles';
import { FunnelView } from '@/pages/SiteFunnels/funnel-view';
import { useStores } from '@/stores';

/**
 * 16 Funnels（设计稿 FunnelsScreen）：磁贴（每个漏斗一格）· 16.2 选中漏斗每一步 · 16.3 哪些人在哪一步卡住。
 *
 * 状态：16d 加载骨架 · 16e 加载失败 + 重试 · 16a 还没有漏斗（起步漏斗）· 16b 有一步没人到（在 16.2 里）·
 * 16c 选中漏斗还在算（`FunnelsStore` 每 3 秒静默再问）· 正常。
 * 周期、筛选、16.3 的页签在地址里（`FunnelsSearch`）；选中哪个漏斗在 `FunnelsStore`。页头「+ New funnel」与磁贴的 Edit 打开 M5。
 */
const SiteFunnels = observer(() => {
  const { siteId } = useParams({ strict: false }) as { siteId: string };
  const search = useSearch({ strict: false }) as FunnelsSearchState;
  const navigate = useNavigate();
  const intl = useIntl();
  const { funnels, funnelEditor, sites } = useStores();
  const site = sites.find(siteId);
  const page = SitePages.of('funnels');
  const days = ReportSearch.days(search);
  const filters = ReportSearch.filters(search);
  const filterKey = filters.join('\n');
  const by = FunnelsSearch.by(search);

  useEffect(() => {
    void funnels.load(siteId, { days, filters, by }, true);
  }, [siteId, days, filterKey, by]);
  useEffect(
    () => () => {
      funnels.dispose();
      funnelEditor.dispose();
    },
    [],
  );

  if (sites.loaded && !site) return <SiteNotFound />;

  // 只改地址：数据由上面的 effect 跟着地址重新拉（返回 / 前进也一样）
  const go = (next: FunnelsSearchState) => void navigate({ to: '.', search: next as never });
  const data = funnels.status === 'ready' ? funnels.data : null;
  const selected = funnels.selected;
  const detail = data?.selected ?? null;
  const editFunnel = (funnelId: string) => {
    const funnel = data?.funnels.find((item) => item.funnel_id === funnelId);
    if (funnel) funnelEditor.openEdit(siteId, funnel);
  };
  const label = intl.formatMessage(page.label);
  const action = page.action ? intl.formatMessage(page.action) : null;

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
        action={action ? { label: action, onClick: () => funnelEditor.openNew(siteId) } : undefined}
      />

      {funnels.status === 'error' ? (
        <div data-screen-label="16e Couldn't load">
          <LoadFailedNotice title={intl.formatMessage({ id: 'funnels.loadFailed' })} failure={funnels.failure} onRetry={funnels.retry} />
        </div>
      ) : null}
      {funnels.status === 'loading' ? <FunnelsSkeleton /> : null}

      {data && data.funnels.length === 0 ? (
        <FunnelsEmpty
          starter={data.starter}
          adding={funnels.addingStarter}
          error={funnels.starterError}
          onAddStarter={() => void funnels.addStarter()}
          onBuild={() => funnelEditor.openNew(siteId)}
        />
      ) : null}

      {data && data.funnels.length > 0 ? (
        <>
          <FunnelTiles
            tiles={FunnelView.tiles(data)}
            selectedId={selected?.funnel_id ?? null}
            previousSpan={FunnelView.previousSpan(data)}
            onSelect={funnels.select}
            onEdit={editFunnel}
          />
          {selected && detail?.computing ? <FunnelComputing name={selected.name} days={days} /> : null}
          {selected && detail && !detail.computing ? (
            <>
              <FunnelStepsCard funnel={selected} detail={detail} onEdit={() => editFunnel(selected.funnel_id)} />
              <FunnelDropCard
                funnel={selected}
                detail={detail}
                by={by}
                onBy={(next) => go(FunnelsSearch.withBy(search, next))}
                onFilter={(term) => go(ReportSearch.withFilter(search, term))}
              />
            </>
          ) : null}
        </>
      ) : null}

      <FunnelModal />
    </main>
  );
});

/** 16d 骨架：一排磁贴 + 一张大卡，形状与真实布局一致。 */
const FunnelsSkeleton = () => (
  <div aria-busy="true" data-screen-label="16d Loading" className="flex flex-col gap-4">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
      {['a', 'b', 'c'].map((id) => (
        <Card key={id} className="flex h-[120px] flex-col gap-3 p-[18px]">
          <div className="skeleton h-3.5 w-1/2" />
          <div className="skeleton h-7 w-1/3" />
        </Card>
      ))}
    </div>
    <Card className="h-[320px] p-5">
      <div className="skeleton h-4 w-1/4" />
    </Card>
  </div>
);

export default SiteFunnels;
