import { observer } from 'mobx-react';
import type React from 'react';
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
  const { live } = useStores();
  const data = live.data;

  if (live.status === 'error') {
    return (
      <Card as="section" aria-label="Last 30 minutes" className="px-5 py-4 text-[13px] text-muted">
        Couldn’t load the last 30 minutes. It retries every 15 seconds on its own.
      </Card>
    );
  }
  if (!data) {
    return (
      <Card as="section" aria-busy="true" aria-label="Last 30 minutes" className="flex h-[148px] items-center gap-6 px-5">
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
          LAST 30 MINUTES
        </h2>
        <span role="status" aria-live="polite" className="font-display text-[34px] leading-[1.1] font-bold tracking-[-0.02em] text-ink">
          {NumberFormat.int(data.human_visitors)}
        </span>
        <span className="text-[13px]">human visitors</span>
        <span className="text-xs text-muted">
          {data.excluded_visitors > 0
            ? `plus ${NumberFormat.int(data.excluded_visitors)} not human (bots, suspect, crawlers)`
            : nobody
              ? 'and no bots either'
              : 'and no bots'}
        </span>
      </div>

      {nobody ? (
        <div className="col-span-3 flex flex-col justify-center gap-1.5 max-lg:col-span-1">
          <span className="text-sm font-semibold text-ink">Nobody right now</span>
          <span className="text-[13px] leading-relaxed">
            {data.last_seen_at
              ? `The last human visit was ${DateFormat.ago(data.last_seen_at, live.updatedAt ?? new Date())} (${DateFormat.clockUtc(data.last_seen_at)}). `
              : 'No human visit has arrived yet. '}
            This card fills in as soon as someone arrives — usually within a minute of their first page.
          </span>
        </div>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div
              role="img"
              aria-label={`Human visitors per minute over the last 30 minutes, up to ${max}.`}
              className="flex min-h-[84px] flex-auto items-end gap-0.5 border-b border-field"
            >
              {data.per_minute.map((visitors, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: 位置就是分钟，30 根固定
                  key={i}
                  title={`${last - i === 0 ? 'This minute' : `${last - i} min ago`}: ${visitors} human visitor${visitors === 1 ? '' : 's'}${i === last ? ' (so far)' : ''}`}
                  className={Cx.join('flex-[1_1_0] rounded-t-[2px] bg-verdict-clean', i === last && 'opacity-60')}
                  style={{ height: `${Math.max(2, (visitors / max) * 82)}px` }}
                />
              ))}
            </div>
            <div aria-hidden="true" className="flex justify-between font-mono text-[10px] text-muted">
              <span>30 min ago</span>
              <span>15</span>
              <span>now</span>
            </div>
          </div>
          <LiveList title="READING NOW" rows={data.pages} mono />
          <LiveList title="CAME FROM" rows={data.channels} />
        </>
      )}

      <span className="col-span-full border-t border-line2 pt-2.5 text-xs text-muted">
        Visitors with a human pageview in the last 30 minutes. Not affected by the period · updates every 15 seconds
        {live.updatedAt ? ` · updated ${DateFormat.clockUtc(live.updatedAt)}` : ''}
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

export default LiveCard;
