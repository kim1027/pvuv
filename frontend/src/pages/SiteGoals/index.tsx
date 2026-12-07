import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { LoadFailedNotice } from '@/components/LoadFailedNotice';
import { ReportHeader } from '@/components/ReportHeader';
import { SiteNotFound } from '@/components/SiteNotFound';
import { GoalsSearch, type GoalsSearchState } from '@/core/report/goals-search';
import { ReportSearch } from '@/core/report/report-search';
import { SitePages } from '@/core/site/site-pages';
import { GoalDailyCard } from '@/pages/SiteGoals/GoalDailyCard';
import { GoalModal } from '@/pages/SiteGoals/GoalModal';
import { GoalSourcesCard } from '@/pages/SiteGoals/GoalSourcesCard';
import { GoalsEmpty } from '@/pages/SiteGoals/GoalsEmpty';
import { GoalTiles, SuggestedEvents } from '@/pages/SiteGoals/GoalTiles';
import { GoalView } from '@/pages/SiteGoals/goal-view';
import { NotCountedCard } from '@/pages/SiteGoals/NotCountedCard';
import { useStores } from '@/stores';

/**
 * 15 Goals（设计稿 GoalsScreen）：磁贴（每个目标一格）· 15c 还不是目标的事件 · 15.2 选中目标每天 · 15.3 什么带来转化 · 15.4 Not counted。
 *
 * 状态：15d 加载骨架 · 15e 加载失败 + 重试 · 15a 还没有目标 · 15b 选中的目标这段时间一次都没有（在 15.2 里）· 正常。
 * 周期、筛选、15.3 的两组页签在地址里（`GoalsSearch`）；选中哪个目标在 `GoalsStore`（理由见 `GoalsSearch`）。
 * 页头的「+ New goal」与磁贴的 Edit 打开 M4（`GoalModal`，状态在 `GoalEditorStore`）。
 */
const SiteGoals = observer(() => {
  const { siteId } = useParams({ strict: false }) as { siteId: string };
  const search = useSearch({ strict: false }) as GoalsSearchState;
  const navigate = useNavigate();
  const intl = useIntl();
  const { goals, goalEditor, sites } = useStores();
  const site = sites.find(siteId);
  const page = SitePages.of('goals');
  const days = ReportSearch.days(search);
  const filters = ReportSearch.filters(search);
  const filterKey = filters.join('\n');
  const by = GoalsSearch.by(search);
  const credit = GoalsSearch.credit(search);

  useEffect(() => {
    void goals.load(siteId, { days, filters, by, credit }, true);
  }, [siteId, days, filterKey, by, credit]);
  useEffect(
    () => () => {
      goals.dispose();
      goalEditor.dispose();
    },
    [],
  );

  if (sites.loaded && !site) return <SiteNotFound />;

  // 只改地址：数据由上面的 effect 跟着地址重新拉（返回 / 前进也一样）
  const go = (next: GoalsSearchState) => void navigate({ to: '.', search: next as never });
  const data = goals.status === 'ready' ? goals.data : null;
  const selected = goals.selected;
  const detail = data?.selected ?? null;
  const previousSpan = detail ? GoalView.previousSpan(detail.daily) : intl.formatMessage({ id: 'report.period.before' });
  const label = intl.formatMessage(page.label);
  const action = page.action ? intl.formatMessage(page.action) : null;
  const suggestions = data ? GoalView.suggestions(data) : [];
  const editGoal = (goalId: string) => {
    const goal = data?.goals.find((item) => item.goal_id === goalId);
    if (goal) goalEditor.openEdit(siteId, goal);
  };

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
        action={action ? { label: action, onClick: () => goalEditor.openNew(siteId, 'event') } : undefined}
      />

      {goals.status === 'error' ? (
        <div data-screen-label="15e Couldn't load">
          <LoadFailedNotice title={intl.formatMessage({ id: 'goals.loadFailed' })} failure={goals.failure} onRetry={goals.retry} />
        </div>
      ) : null}
      {goals.status === 'loading' ? <GoalsSkeleton /> : null}

      {data && data.goals.length === 0 ? (
        <GoalsEmpty
          days={days}
          seen={suggestions}
          onNewPage={() => goalEditor.openNew(siteId, 'page')}
          onMakeEvent={(name) => goalEditor.openNew(siteId, 'event', name)}
        />
      ) : null}

      {data && data.goals.length > 0 ? (
        <>
          <GoalTiles
            tiles={GoalView.tiles(data)}
            selectedId={selected?.goal_id ?? null}
            previousSpan={previousSpan}
            onSelect={goals.select}
            onEdit={editGoal}
          />
          {suggestions.length ? (
            <SuggestedEvents events={suggestions} onMake={(name) => goalEditor.openNew(siteId, 'event', name)} />
          ) : null}
          {selected && detail ? (
            <>
              <GoalDailyCard goal={selected} detail={detail} days={days} previousSpan={previousSpan} />
              <GoalSourcesCard
                goal={selected}
                detail={detail}
                by={by}
                credit={credit}
                onBy={(next) => go(GoalsSearch.withBy(search, next))}
                onCredit={(next) => go(GoalsSearch.withCredit(search, next))}
                onFilter={(term) => go(ReportSearch.withFilter(search, term))}
              />
            </>
          ) : null}
          <NotCountedCard report={data} />
        </>
      ) : null}

      <GoalModal goals={data?.goals ?? []} />
    </main>
  );
});

/** 15d 骨架：一排磁贴 + 两张大卡，形状与真实布局一致。 */
const GoalsSkeleton = () => (
  <div aria-busy="true" data-screen-label="15d Loading" className="flex flex-col gap-4">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3.5">
      {['a', 'b', 'c'].map((id) => (
        <Card key={id} className="flex h-[168px] flex-col gap-3 p-[18px]">
          <div className="skeleton h-3.5 w-1/2" />
          <div className="skeleton h-7 w-1/3" />
        </Card>
      ))}
    </div>
    <Card className="h-[280px] p-5">
      <div className="skeleton h-4 w-1/4" />
    </Card>
    <Card className="h-[260px] p-5">
      <div className="skeleton h-4 w-1/4" />
    </Card>
  </div>
);

export default SiteGoals;
