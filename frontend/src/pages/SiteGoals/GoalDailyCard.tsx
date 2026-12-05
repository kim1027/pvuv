import type React from 'react';
import { useState } from 'react';
import { Card, CardTitle } from '@/components/Card';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { ChartScale } from '@/core/stats/chart-scale';
import { GoalView } from '@/pages/SiteGoals/goal-view';
import type { Goal, GoalDetail } from '@/repositories/goals/schema';

/**
 * 15.2「{目标} per day」：本周期每天的转化（clean 色柱），上一周期同位置那天画成一道 ink 横线（与 04 的对比同一个画法）。
 * 悬停出提示：日期 · 转化与「占当天真人访客的比例」· 上一周期那天的数。
 * 这段时间一次转化都没有时换成 15b「Nothing yet」：说清为什么、差在哪（`GoalView.nothingWhy / nothingHint`）。
 */
export const GoalDailyCard: React.FC<{ goal: Goal; detail: GoalDetail; days: number; previousSpan: string }> = ({
  goal,
  detail,
  days,
  previousSpan,
}) => {
  const [hover, setHover] = useState<number | null>(null);
  const total = detail.daily.reduce((sum, day) => sum + day.conversions, 0);
  const previousTotal = detail.daily.reduce((sum, day) => sum + day.previous_conversions, 0);
  const top = ChartScale.top(Math.max(0, ...detail.daily.flatMap((day) => [day.conversions, day.previous_conversions])), 5);
  const gap = ChartScale.gap(detail.daily.length);

  return (
    <Card as="section" aria-labelledby="uv-goal-day" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="uv-goal-day">{goal.name} per day</CardTitle>
        {total > 0 ? (
          <div className="flex flex-wrap gap-4 text-xs text-body">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-verdict-clean" />
              Conversions (human visits)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-[1px] bg-ink" />
              {previousSpan}
            </span>
          </div>
        ) : null}
      </div>
      {total === 0 ? (
        <div
          data-screen-label="15b Nothing yet"
          className="flex max-w-[760px] flex-col gap-2 rounded-xl border border-dashed border-field p-5"
        >
          <span className="text-sm font-semibold text-ink">Nothing yet</span>
          <span className="text-[13px] leading-relaxed">{GoalView.nothingWhy(goal, days, detail.last_converted_at)}</span>
          <span className="text-xs leading-relaxed text-muted">{GoalView.nothingHint(goal, detail.similar_pages)}</span>
        </div>
      ) : (
        <div className="flex gap-2.5">
          <div aria-hidden="true" className="flex h-[200px] min-w-7 flex-col justify-between text-right font-mono text-[10px] text-muted">
            <span>{NumberFormat.int(top)}</span>
            <span>{ChartScale.midLabel(top)}</span>
            <span>0</span>
          </div>
          <div className="flex min-w-0 flex-auto flex-col gap-1.5">
            <div
              role="img"
              aria-label={`${goal.name} per day over the last ${days} days: ${NumberFormat.int(total)} conversions, ${NumberFormat.int(previousTotal)} in the period before.`}
              className="relative flex h-[200px] items-end border-b border-field bg-[linear-gradient(var(--uv-line2)_1px,transparent_1px)] bg-[length:100%_100px]"
              style={{ gap }}
            >
              {detail.daily.map((day, i) => (
                <button
                  type="button"
                  key={day.date}
                  aria-label={`${DateFormat.longDay(day.date)}: ${NumberFormat.count(day.conversions, 'conversion')}; ${DateFormat.shortDay(day.previous_date)}: ${day.previous_conversions}`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="relative flex h-full flex-1 cursor-default appearance-none flex-col justify-end border-0 bg-transparent p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-brand"
                  style={{ opacity: hover === null || hover === i ? 1 : 0.55 }}
                >
                  <span className="block rounded-t bg-verdict-clean" style={{ height: `${(day.conversions / top) * 100}%` }} />
                  {/* 上一周期那天：一道横线，带 1px surface 描边，压在柱子上也看得清 */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-px -left-px h-0.5 rounded-[1px] bg-ink shadow-[0_0_0_1px_var(--uv-surface)]"
                    style={{ bottom: `calc(${(day.previous_conversions / top) * 100}% - 1px)` }}
                  />
                  {hover === i ? (
                    <span
                      role="tooltip"
                      className="absolute bottom-[calc(100%+8px)] left-1/2 z-10 flex -translate-x-1/2 flex-col gap-1 rounded-input bg-ink px-3 py-2.5 text-xs whitespace-nowrap text-on-ink shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                    >
                      <span className="font-mono text-[11px] text-muted-on-ink">{DateFormat.longDay(day.date)}</span>
                      <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-sm bg-verdict-clean" />
                        {NumberFormat.count(day.conversions, 'conversion')} · {NumberFormat.percent(day.converters, day.visitors)} of
                        human visitors
                      </span>
                      <span className="text-muted-on-ink">
                        {DateFormat.shortDay(day.previous_date)}: {NumberFormat.int(day.previous_conversions)}
                      </span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <div aria-hidden="true" className="flex font-mono text-[10px] text-muted" style={{ gap }}>
              {detail.daily.map((day, i) => (
                <span key={day.date} className="flex-1 overflow-hidden text-center whitespace-nowrap">
                  {ChartScale.tick(day.date, i, detail.daily.length)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
