import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { VerdictSummary } from '@/components/VerdictSummary';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import type { DailyPoint, QualityRow } from '@/repositories/stats/schema';

/**
 * 14.1 Verdicts：判定条 + 四格（与 04 同一块），下面是每天的非真人占比柱，异常日顶上一个琥珀点（设计稿 14.1）。
 * 异常日由后端按同一条规则判好（`UnusualDayRule`），这里只画。柱用 bot 色（这张图只有一个系列，标题说明它是什么）。
 */
const VerdictsCard: React.FC<{ verdicts: QualityRow[]; daily: DailyPoint[] }> = ({ verdicts, daily }) => {
  const intl = useIntl();
  const shares = daily.map((day) => {
    const total = day.pageviews + day.excluded_pageviews;
    return total > 0 ? day.excluded_pageviews / total : 0;
  });
  const max = Math.max(0.0001, ...shares);
  // 90 天时每天一个刻度太挤：只标约 7 个
  const every = Math.max(1, Math.ceil(daily.length / 7));
  const unusual = daily.filter((day) => day.unusual).length;
  const aria = intl.formatMessage(
    { id: unusual ? 'report.verdicts.chart.unusual' : 'report.verdicts.chart' },
    { days: daily.length, max: Math.round(max * 100), unusual },
  );
  return (
    <div className="flex flex-col gap-3.5">
      <VerdictSummary rows={verdicts} />
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] tracking-[0.08em] text-muted">
          <FormattedMessage id="report.verdicts.legend" values={{ amber: (chunks) => <span className="text-amber">{chunks}</span> }} />
        </span>
        <div role="img" aria-label={aria} className="flex h-[90px] items-end gap-0.5 border-b border-field pt-3">
          {daily.map((day, i) => (
            <div
              key={day.date}
              title={intl.formatMessage(
                { id: day.unusual ? 'report.verdicts.bar.unusual' : 'report.verdicts.bar' },
                {
                  date: DateFormat.longDay(day.date),
                  percent: NumberFormat.percent(day.excluded_pageviews, day.pageviews + day.excluded_pageviews),
                },
              )}
              // 柱宽封顶 28px（7 天时不至于一根占满七分之一宽）；外层按天均分，柱在格里居中、与下面的日期对齐
              className="relative mx-auto w-full max-w-7 rounded-t-[3px] bg-verdict-bot opacity-85"
              style={{ height: `${Math.max(2, (shares[i] / max) * 100)}%` }}
            >
              {day.unusual ? (
                <span aria-hidden="true" className="absolute -top-3 left-1/2 size-2 -translate-x-1/2 rounded-full bg-amber" />
              ) : null}
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="flex gap-0.5 font-mono text-[10px] text-muted">
          {daily.map((day, i) => (
            <span key={day.date} className="flex-[1_1_0] overflow-hidden text-center whitespace-nowrap">
              {i % every === 0 ? DateFormat.shortDay(day.date) : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VerdictsCard;
