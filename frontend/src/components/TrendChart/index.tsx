import type React from 'react';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { ChartScale } from '@/core/stats/chart-scale';
import type { DailyPoint } from '@/repositories/stats/schema';

/** 画图前算好的一根柱子。 */
interface Bar {
  point: DailyPoint;
  cleanPct: number;
  excludedPct: number;
  tick: string;
}

/** 柱子的计算（与渲染分开，便于看清楚口径；轴顶、刻度、间距的规则在 `ChartScale`，与 15.2 共用）。 */
class TrendScale {
  static top(points: DailyPoint[]): number {
    return ChartScale.top(Math.max(0, ...points.map((p) => p.pageviews + p.excluded_pageviews)));
  }

  static bars(points: DailyPoint[], top: number): Bar[] {
    return points.map((point, i) => ({
      point,
      cleanPct: (point.pageviews / top) * 100,
      excludedPct: (point.excluded_pageviews / top) * 100,
      tick: ChartScale.tick(point.date, i, points.length),
    }));
  }
}

/**
 * 每天的浏览量（设计稿 04 · 趋势）：堆叠柱，下段 clean、上段被排除的；段间 2px 间隙、数据端 4px 圆角（dataviz 规范）；
 * 图例常在；每根柱子悬停出提示（日期 · 两段的数）；UTC 天。
 * 异常日（后端 `UnusualDayRule` 判好，与 14 同一条规则）在柱顶上一个琥珀点（设计稿 04，2026-12-04 04 收短时保留的那一处）。
 */
export const TrendChart: React.FC<{ points: DailyPoint[] }> = ({ points }) => {
  const intl = useIntl();
  const [hover, setHover] = useState<number | null>(null);
  const top = TrendScale.top(points);
  const bars = TrendScale.bars(points, top);
  const gap = ChartScale.gap(points.length);
  const clean = points.reduce((sum, p) => sum + p.pageviews, 0);
  const excluded = points.reduce((sum, p) => sum + p.excluded_pageviews, 0);
  // 异常日的图例只在这段时间里真有异常日时出现（没有的图例项是噪音）
  const unusual = points.some((p) => p.unusual);

  return (
    <Card as="section" aria-labelledby="uv-trend" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="uv-trend">{intl.formatMessage({ id: 'report.trend.title' })}</CardTitle>
        <div className="flex flex-wrap gap-4 text-xs text-body">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-verdict-clean" />
            {intl.formatMessage({ id: 'report.trend.legend.human' })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-verdict-bot" />
            {intl.formatMessage({ id: 'report.trend.legend.notHuman' })}
          </span>
          {unusual ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber" />
              {intl.formatMessage({ id: 'report.trend.legend.unusual' })}
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex gap-2.5">
        <div aria-hidden="true" className="flex h-[220px] min-w-9 flex-col justify-between text-right font-mono text-[10px] text-muted">
          <span>{NumberFormat.int(top)}</span>
          <span>{ChartScale.midLabel(top)}</span>
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-auto flex-col gap-1.5">
          <div
            role="img"
            aria-label={intl.formatMessage(
              { id: 'report.trend.chart' },
              { days: points.length, human: NumberFormat.int(clean), excluded: NumberFormat.int(excluded) },
            )}
            className="relative flex h-[220px] items-end border-b border-field bg-[linear-gradient(var(--uv-line2)_1px,transparent_1px)] bg-[length:100%_110px]"
            style={{ gap }}
          >
            {bars.map((bar, i) => (
              <button
                type="button"
                key={bar.point.date}
                aria-label={intl.formatMessage(
                  { id: bar.point.unusual ? 'report.trend.bar.unusual' : 'report.trend.bar' },
                  {
                    date: DateFormat.longDay(bar.point.date),
                    human: NumberFormat.int(bar.point.pageviews),
                    excluded: NumberFormat.int(bar.point.excluded_pageviews),
                  },
                )}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="relative flex h-full flex-1 cursor-default appearance-none flex-col justify-end gap-0.5 border-0 bg-transparent p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-brand"
                style={{ opacity: hover === null || hover === i ? 1 : 0.55 }}
              >
                {/* 绝对定位在柱顶上方 6px：放进 flex 列里会挤压按百分比算高的两段 */}
                {bar.point.unusual ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 size-2 -translate-x-1/2 rounded-full bg-amber"
                    style={{ bottom: `calc(${bar.cleanPct + bar.excludedPct}% + 6px)` }}
                  />
                ) : null}
                {bar.point.excluded_pageviews > 0 ? (
                  <span className="block rounded-t bg-verdict-bot" style={{ height: `${bar.excludedPct}%` }} />
                ) : null}
                <span
                  className={bar.point.excluded_pageviews > 0 ? 'block bg-verdict-clean' : 'block rounded-t bg-verdict-clean'}
                  style={{ height: `${bar.cleanPct}%` }}
                />
                {hover === i ? (
                  <span
                    role="tooltip"
                    className="absolute bottom-[calc(100%+8px)] left-1/2 z-10 flex -translate-x-1/2 flex-col gap-1 rounded-input bg-ink px-3 py-2.5 text-xs whitespace-nowrap text-on-ink shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                  >
                    <span className="font-mono text-[11px] text-muted-on-ink">{DateFormat.longDay(bar.point.date)}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-verdict-clean" />
                      {intl.formatMessage({ id: 'report.trend.tip.human' }, { count: NumberFormat.int(bar.point.pageviews) })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-verdict-bot" />
                      {intl.formatMessage({ id: 'report.trend.tip.notHuman' }, { count: NumberFormat.int(bar.point.excluded_pageviews) })}
                    </span>
                    {bar.point.unusual ? (
                      <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-amber" />
                        {intl.formatMessage({ id: 'report.trend.tip.unusual' })}
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <div aria-hidden="true" className="flex font-mono text-[10px] text-muted" style={{ gap }}>
            {bars.map((bar) => (
              <span key={bar.point.date} className="flex-1 overflow-hidden text-center whitespace-nowrap">
                {bar.tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};
