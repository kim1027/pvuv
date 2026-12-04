import { Card, Kicker } from '@/components/Card';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import type { MonthUsage } from '@/repositories/billing/schema';

/**
 * LAST 6 MONTHS（设计稿 10 / 10j）：每月一根柱子，下面直接写月份与数值（六根柱子、每根都有字，不再另做悬停提示）。本月是链接紫，其余是 field 灰。
 *
 * 两种比例：
 * - 内测（`limit` 为 null，10j）：按最忙的那个月画、标数量 —— 没有套餐线可比，也没有「超」可言；
 * - 有上限：按**当前**套餐的量画、标百分比，≥100% 标红。设计稿写的是「against that month’s plan」，但后端只知道现在的套餐、
 *   不存历史套餐，照抄会在换过档的账号上说错，所以说明文字改成 current plan。
 * @param history 含本月的最近 6 个月，旧的在前
 * @param limit 当前套餐每月的量；内测时为 null
 */
const HistoryCard = ({ history, limit }: { history: MonthUsage[]; limit: number | null }) => {
  const busiest = Math.max(1, ...history.map((month) => month.pageviews));
  const scale = limit ?? busiest;
  return (
    <Card as="section" aria-label="Last 6 months" className="flex flex-col gap-3 p-5">
      <Kicker tone="muted">Last 6 months</Kicker>
      <div className="grid grid-cols-6 gap-2.5">
        {history.map((month, i) => {
          const pct = Math.round((month.pageviews / scale) * 100);
          const over = limit !== null && pct >= 100;
          const current = i === history.length - 1;
          return (
            <div key={month.month} className="flex min-w-0 flex-col gap-1.5">
              <div aria-hidden="true" className="flex h-16 items-end rounded-lg bg-ground px-2.5">
                <div
                  className={Cx.join('w-full rounded-t', over ? 'bg-red' : current ? 'bg-brand-text' : 'bg-field')}
                  style={{ height: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <span className="text-xs text-ink">{DateFormat.billingMonth(month.month).name}</span>
              <span className={Cx.join('truncate text-[11px]', over ? 'text-red' : 'text-muted')}>
                {limit === null ? NumberFormat.int(month.pageviews) : `${pct}%${over ? ' · over' : ''}`}
              </span>
            </div>
          );
        })}
      </div>
      <span className="text-xs text-muted">
        {limit === null
          ? 'Bars are human pageviews per month, against your busiest month. Nothing is capped during the beta.'
          : 'Bars are human pageviews against your current plan.'}
      </span>
    </Card>
  );
};

export default HistoryCard;
