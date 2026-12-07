import { observer } from 'mobx-react';
import type React from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import type { LiveRow } from '@/repositories/reports/schema';
import { useStores } from '@/stores';

/**
 * W4「最近 30 分钟」（设计稿 LiveCard，2026-12-04 用户「30 分钟的统计，好像没加上」），挂在 04 最上面。
 *
 * 回答三件事：现在有没有人、是不是真人、在看什么 / 从哪来。人数只算有真人浏览的访客，非真人单独一句，不混进去。
 * 每分钟柱 = 那一分钟有真人浏览的访客，最后一根是还没走完的这一分钟（半透明）。不受周期与筛选影响（底部写明）。
 * 状态：W4 正常 · W4a 现在没人（上次真人访问是什么时候）· 加载中是同形骨架 · 失败一句话（不抢 04c 的位置，04 主体照常）。
 * 「updated …」写成绝对时刻（设计稿是「4 seconds ago」，那要每秒重绘；15 秒一刷的卡片写时刻同样说清新不新）。
 */
const LiveCard = observer(() => {
  const intl = useIntl();
  const { live } = useStores();
  const data = live.data;

  if (live.status === 'error') {
    return (
      <Card as="section" aria-label={intl.formatMessage({ id: 'report.live.label' })} className="px-5 py-4 text-[13px] text-muted">
        {intl.formatMessage({ id: 'report.live.failed' })}
      </Card>
    );
  }
  if (!data) {
    return (
      <Card
        as="section"
        aria-busy="true"
        aria-label={intl.formatMessage({ id: 'report.live.label' })}
        className="flex h-[148px] items-center gap-6 px-5"
      >
        <div className="skeleton h-10 w-32" />
        <div className="skeleton h-[84px] flex-auto" />
      </Card>
    );
  }

  const nobody = data.human_visitors === 0;
  const max = Math.max(1, ...data.per_minute);
  const last = data.per_minute.length - 1;
  return (
    <Card
      as="section"
      aria-labelledby="uv-live"
      data-screen-label={nobody ? 'W4a Nobody right now' : 'W4 Last 30 minutes'}
      className="grid grid-cols-[minmax(170px,0.9fr)_minmax(260px,2fr)_minmax(200px,1.2fr)_minmax(200px,1.2fr)] gap-6 px-5 py-[18px] max-lg:grid-cols-2"
    >
      <div className="flex flex-col justify-center gap-1.5">
        <h2 id="uv-live" className="m-0 inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.1em] text-muted">
          <span aria-hidden="true" className={Cx.join('size-2 rounded-full', nobody ? 'bg-field' : 'animate-pulse bg-verdict-clean')} />
          {intl.formatMessage({ id: 'report.live.title' })}
        </h2>
        <span role="status" aria-live="polite" className="font-display text-[34px] leading-[1.1] font-bold tracking-[-0.02em] text-ink">
          {NumberFormat.int(data.human_visitors)}
        </span>
        <span className="text-[13px]">{intl.formatMessage({ id: 'report.live.humanVisitors' })}</span>
        <span className="text-xs text-muted">{LiveText.excluded(intl, data.excluded_visitors, nobody)}</span>
      </div>

      {nobody ? (
        <div className="col-span-3 flex flex-col justify-center gap-1.5 max-lg:col-span-1">
          <span className="text-sm font-semibold text-ink">{intl.formatMessage({ id: 'report.live.nobody' })}</span>
          <span className="text-[13px] leading-relaxed">{LiveText.lastSeen(intl, data.last_seen_at, live.updatedAt)}</span>
        </div>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div
              role="img"
              aria-label={intl.formatMessage({ id: 'report.live.chart' }, { max })}
              className="flex min-h-[84px] flex-auto items-end gap-0.5 border-b border-field"
            >
              {data.per_minute.map((visitors, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: 位置就是分钟，30 根固定
                  key={i}
                  title={LiveText.bar(intl, visitors, last - i)}
                  className={Cx.join('flex-[1_1_0] rounded-t-[2px] bg-verdict-clean', i === last && 'opacity-60')}
                  style={{ height: `${Math.max(2, (visitors / max) * 82)}px` }}
                />
              ))}
            </div>
            <div aria-hidden="true" className="flex justify-between font-mono text-[10px] text-muted">
              <span>{intl.formatMessage({ id: 'report.live.axis.start' })}</span>
              <span>15</span>
              <span>{intl.formatMessage({ id: 'report.live.axis.now' })}</span>
            </div>
          </div>
          <LiveList title={intl.formatMessage({ id: 'report.live.readingNow' })} rows={data.pages} mono />
          <LiveList title={intl.formatMessage({ id: 'report.live.cameFrom' })} rows={data.channels} />
        </>
      )}

      <span className="col-span-full border-t border-line2 pt-2.5 text-xs text-muted">
        {live.updatedAt
          ? intl.formatMessage({ id: 'report.live.foot.updated' }, { time: DateFormat.clockUtc(live.updatedAt) })
          : intl.formatMessage({ id: 'report.live.foot' })}
      </span>
    </Card>
  );
});

/** Reading now / Came from 的一栏。 */
const LiveList: React.FC<{ title: string; rows: LiveRow[]; mono?: boolean }> = ({ title, rows, mono }) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <span className="font-mono text-[10px] tracking-[0.08em] text-muted">{title}</span>
    {rows.map((row) => (
      <span key={row.value} className="flex justify-between gap-2.5 text-[13px]">
        <span title={row.value} className={Cx.join('truncate text-ink', mono && 'font-mono text-xs')}>
          {row.value}
        </span>
        <span className="font-mono text-xs">{NumberFormat.int(row.visitors)}</span>
      </span>
    ))}
  </div>
);

/** W4 里随数据换说法的几句（每种说法是一整句消息，不拼碎片：译文的语序与英文不同）。 */
class LiveText {
  /** 人数下面那句：有非真人时说几个，没有时按「现在有没有人」换一种说法。 */
  static excluded(intl: IntlShape, excluded: number, nobody: boolean): string {
    if (excluded > 0) return intl.formatMessage({ id: 'report.live.excluded' }, { count: NumberFormat.int(excluded) });
    return intl.formatMessage({ id: nobody ? 'report.live.noBotsEither' : 'report.live.noBots' });
  }

  /** W4a：上次真人访问是什么时候（相对时间 + UTC 时刻）；一次都没有时换一句。 */
  static lastSeen(intl: IntlShape, lastSeenAt: string | null, updatedAt: Date | null): string {
    if (!lastSeenAt) return intl.formatMessage({ id: 'report.live.neverSeen' });
    return intl.formatMessage(
      { id: 'report.live.lastSeen' },
      { ago: DateFormat.ago(lastSeenAt, updatedAt ?? new Date()), time: DateFormat.clockUtc(lastSeenAt) },
    );
  }

  /** 每分钟柱的悬停提示；`minutesAgo` 为 0 是还没走完的这一分钟（后面带「(so far)」）。 */
  static bar(intl: IntlShape, visitors: number, minutesAgo: number): string {
    const when =
      minutesAgo === 0
        ? intl.formatMessage({ id: 'report.live.bar.thisMinute' })
        : intl.formatMessage({ id: 'report.live.bar.minutesAgo' }, { minutes: minutesAgo });
    return intl.formatMessage({ id: minutesAgo === 0 ? 'report.live.bar.soFar' : 'report.live.bar' }, { when, count: visitors });
  }
}

export default LiveCard;
