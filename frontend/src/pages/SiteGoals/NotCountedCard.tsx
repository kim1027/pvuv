import type React from 'react';
import { Card, CardTitle } from '@/components/Card';
import { ReportTable } from '@/components/ReportTable';
import { GoalView } from '@/pages/SiteGoals/goal-view';
import type { GoalsReport } from '@/repositories/goals/schema';

/**
 * 15.4 Not counted：bot / suspect 访问里的目标事件，不在上面任何一个数里（别的工具没有的这一块）。
 * 行不能点：「被排除」不是访问级的维度，放进跨报表的筛选里其它报表会全空（同 14 的明细）。
 */
export const NotCountedCard: React.FC<{ report: GoalsReport }> = ({ report }) => {
  const table = GoalView.notCounted(report);
  return (
    <Card as="section" aria-labelledby="uv-goal-not" data-screen-label="15.4 Not counted" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <CardTitle id="uv-goal-not">Not counted</CardTitle>
        <span className="text-xs text-muted">Goal events from visits judged bot or suspect · in none of the numbers above</span>
      </div>
      {table.rows.length ? (
        <>
          <ReportTable label="Not counted" columns={table.columns} rows={table.rows} onFilter={() => undefined} />
          <span className="text-xs leading-normal text-muted">
            Fake signups and form spam land here instead of in your conversion rate. MOSTLY NOT HUMAN: more than half of the goal’s
            events came from bot or suspect visits — worth a captcha or a honeypot on that form.
          </span>
        </>
      ) : (
        <span className="text-[13px] text-muted">Nothing to leave out: every goal event in this period came from a human visit.</span>
      )}
    </Card>
  );
};
