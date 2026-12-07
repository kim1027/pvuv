import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { ReportTable } from '@/components/ReportTable';
import { Segmented } from '@/components/Segmented';
import { GoalView } from '@/pages/SiteGoals/goal-view';
import type { GoalBy, GoalCredit } from '@/repositories/goals/goals.repository';
import type { Goal, GoalDetail } from '@/repositories/goals/schema';

/**
 * 15.3「What brings {目标}」：按渠道 / 来源 / 活动 / 落地页，转化算到转化那次访问或首次访问（用户 2026-12-04「4 可以」）。
 * 表格就是 11–14 的 `ReportTable`（排序、FEW VISITS、点行加筛选都一样）。
 */
export const GoalSourcesCard: React.FC<{
  goal: Goal;
  detail: GoalDetail;
  by: GoalBy;
  credit: GoalCredit;
  onBy: (by: GoalBy) => void;
  onCredit: (credit: GoalCredit) => void;
  onFilter: (term: string) => void;
}> = ({ goal, detail, by, credit, onBy, onCredit, onFilter }) => {
  const intl = useIntl();
  const table = GoalView.breakdown(goal, detail, by);
  const title = intl.formatMessage({ id: 'goals.sources.title' }, { goal: goal.name });
  return (
    <Card as="section" aria-labelledby="uv-goal-why" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="uv-goal-why">{title}</CardTitle>
        <div className="flex flex-wrap gap-2.5">
          <Segmented
            label={intl.formatMessage({ id: 'goals.sources.byLabel' })}
            value={by}
            onPick={onBy}
            options={GoalView.BYS.map((tab) => ({ value: tab.key, label: intl.formatMessage(tab.label) }))}
          />
          <Segmented
            label={intl.formatMessage({ id: 'goals.sources.creditLabel' })}
            value={credit}
            onPick={onCredit}
            options={GoalView.CREDITS.map((tab) => ({ value: tab.key, label: intl.formatMessage(tab.label) }))}
          />
        </div>
      </div>
      {table.rows.length ? (
        <ReportTable label={title} columns={table.columns} rows={table.rows} onFilter={onFilter} />
      ) : (
        <span className="text-[13px] text-muted">
          <FormattedMessage id="goals.sources.empty" />
        </span>
      )}
      <span className="text-xs leading-normal text-muted">
        <FormattedMessage id="goals.sources.note" values={{ credit: GoalView.creditNote(credit) }} />
      </span>
    </Card>
  );
};
