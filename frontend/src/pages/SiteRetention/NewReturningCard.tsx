import type React from 'react';
import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { ChartScale } from '@/core/stats/chart-scale';
import type { RetentionDay, RetentionWho } from '@/repositories/reports/schema';

/**
 * 17.2「New and returning {who}」：周期里每天的真人，堆叠柱（下段回访 clean 色、上段新来的 clean 混进卡片底色——
 * 两段都是真人，同一色相的深浅，不借别的判定色）。段间 2px、数据端 4px 圆角、图例常在、每根柱子悬停出提示，
 * 坐标规则与 04 / 15.2 共用 `ChartScale`。「回访」= 更早的某天来过（后端按首访日判）。
 */
export const NewReturningCard: React.FC<{ who: RetentionWho; days: RetentionDay[]; computing: boolean }> = ({ who, days, computing }) => {
  const intl = useIntl();
  const [hover, setHover] = useState<number | null>(null);
  const fresh = days.reduce((sum, day) => sum + day.new, 0);
  const returning = days.reduce((sum, day) => sum + day.returning, 0);
  const top = ChartScale.top(Math.max(0, ...days.map((day) => day.new + day.returning)));
  const gap = ChartScale.gap(days.length);
  const newColor = 'color-mix(in srgb, var(--uv-verdict-clean) 40%, var(--uv-surface))';

  return (
    <Card as="section" aria-labelledby="uv-rnew" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <CardTitle id="uv-rnew">
          <FormattedMessage id="retention.newReturning.title" values={{ who }} />
        </CardTitle>
        {computing ? null : (
          <div className="flex flex-wrap gap-4 text-xs text-body">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-verdict-clean" />
              <FormattedMessage id="retention.newReturning.legend.returning" values={{ rate: NumberFormat.percent(returning, fresh + returning) }} />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: newColor }} />
              <FormattedMessage id="retention.newReturning.legend.new" values={{ rate: NumberFormat.percent(fresh, fresh + returning) }} />
            </span>
          </div>
        )}
      </div>
      {computing ? (
        <div role="status" className="flex flex-col gap-2.5">
          <span className="text-[13px] text-body">
            <FormattedMessage id="retention.newReturning.computing" values={{ who }} />
          </span>
          <div aria-hidden="true" className="skeleton h-[170px]" />
        </div>
      ) : (
        <div className="flex gap-2.5">
          <div aria-hidden="true" className="flex h-[170px] min-w-9 flex-col justify-between text-right font-mono text-[10px] text-muted">
            <span>{NumberFormat.int(top)}</span>
            <span>{ChartScale.midLabel(top)}</span>
            <span>0</span>
          </div>
          <div className="flex min-w-0 flex-auto flex-col gap-1.5">
            <div
              role="img"
              aria-label={intl.formatMessage(
                { id: 'retention.newReturning.chartLabel' },
                { who, rate: NumberFormat.percent(returning, fresh + returning) },
              )}
              className="relative flex h-[170px] items-end border-b border-field bg-[linear-gradient(var(--uv-line2)_1px,transparent_1px)] bg-[length:100%_85px]"
              style={{ gap }}
            >
              {days.map((day, i) => (
                <button
                  type="button"
                  key={day.date}
                  aria-label={intl.formatMessage(
                    { id: 'retention.newReturning.barLabel' },
                    { day: DateFormat.longDay(day.date), returning: NumberFormat.int(day.returning), fresh: NumberFormat.int(day.new) },
                  )}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="relative flex h-full flex-1 cursor-default appearance-none flex-col justify-end gap-0.5 border-0 bg-transparent p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-brand"
                  style={{ opacity: hover === null || hover === i ? 1 : 0.55 }}
                >
                  {day.new > 0 ? <span className="block rounded-t" style={{ height: `${(day.new / top) * 100}%`, background: newColor }} /> : null}
                  <span
                    className={day.new > 0 ? 'block bg-verdict-clean' : 'block rounded-t bg-verdict-clean'}
                    style={{ height: `${(day.returning / top) * 100}%` }}
                  />
                  {hover === i ? (
                    <span
                      role="tooltip"
                      className="absolute bottom-[calc(100%+8px)] left-1/2 z-10 flex -translate-x-1/2 flex-col gap-1 rounded-input bg-ink px-3 py-2.5 text-xs whitespace-nowrap text-on-ink shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                    >
                      <span className="font-mono text-[11px] text-muted-on-ink">{DateFormat.longDay(day.date)}</span>
                      <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-sm bg-verdict-clean" />
                        <FormattedMessage id="retention.newReturning.tip.returning" values={{ count: NumberFormat.int(day.returning) }} />
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-sm" style={{ background: newColor }} />
                        <FormattedMessage id="retention.newReturning.tip.new" values={{ count: NumberFormat.int(day.new) }} />
                      </span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <div aria-hidden="true" className="flex font-mono text-[10px] text-muted" style={{ gap }}>
              {days.map((day, i) => (
                <span key={day.date} className="flex-1 overflow-hidden text-center whitespace-nowrap">
                  {ChartScale.tick(day.date, i, days.length)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      <span className="text-xs text-muted">
        <FormattedMessage id="retention.newReturning.note" values={{ who }} />
      </span>
    </Card>
  );
};
