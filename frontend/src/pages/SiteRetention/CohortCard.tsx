import { Link } from '@tanstack/react-router';
import type React from 'react';
import { Card, CardTitle } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { Segmented } from '@/components/Segmented';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { TrackSnippet } from '@/core/site/config';
import { Cx } from '@/core/ui/cx';
import { RetentionView } from '@/pages/SiteRetention/retention-view';
import type { RetentionReport, RetentionWho } from '@/repositories/reports/schema';

/** 哪一种情况：17a 登录用户还没有 · 17b 历史不够 · 在算 · 表格。由父层按数据判好传进来。 */
export type CohortCase = 'no-identify' | 'young' | 'computing' | 'grid';

/**
 * 17.1「Who came back, by the week they first came」：最近 8 周的同期群（周一起，UTC），不受上面的周期影响。
 * 右上切 Visitors / Signed-in users；17a（登录用户还没有）给 identify 的写法与安装指南的链接；17b（历史不够）说什么时候有；
 * 在算时说可以走开（`RetentionStore` 每 3 秒静默再问）。Visitors 下面挂 Safari 的琥珀条（系统设计 §6.5 已知限制，界面如实说）。
 */
export const CohortCard: React.FC<{
  report: RetentionReport;
  view: CohortCase;
  siteName: string;
  today: string;
  onWho: (who: RetentionWho) => void;
}> = ({ report, view, siteName, today, onWho }) => {
  const who = RetentionView.who(report.who);
  return (
    <Card as="section" aria-labelledby="uv-rcoh" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <CardTitle id="uv-rcoh">Who came back, by the week they first came</CardTitle>
          <span className="text-xs text-muted">Last 8 weeks · weeks start Monday (UTC) · not affected by the period above</span>
        </div>
        <Segmented
          label="Who counts"
          value={report.who}
          onPick={onWho}
          options={[
            { value: 'visitors', label: 'Visitors' },
            { value: 'users', label: 'Signed-in users' },
          ]}
        />
      </div>

      {view === 'no-identify' ? <NoIdentify /> : null}
      {view === 'young' ? (
        <div
          data-screen-label="17b Not enough history yet"
          className="flex max-w-[760px] flex-col gap-1.5 rounded-xl border border-dashed border-field p-[18px]"
        >
          <span className="text-sm font-semibold text-ink">Not enough history yet</span>
          <span className="text-[13px] leading-relaxed">{RetentionView.young(siteName, report.history_from, report.ready_on, today)}</span>
        </div>
      ) : null}
      {view === 'computing' ? (
        <div role="status" data-screen-label="17 Computing" className="flex flex-col gap-3">
          <span className="text-[13px] leading-relaxed text-body">
            Working out who came back over the last 8 weeks. This usually takes under 20 seconds; you can leave this page and it’ll be ready
            when you’re back.
          </span>
          <div aria-hidden="true" className="flex flex-col gap-[3px]">
            {['a', 'b', 'c', 'd', 'e'].map((id) => (
              <div key={id} className="skeleton h-[34px]" />
            ))}
          </div>
        </div>
      ) : null}
      {view === 'grid' && report.cohorts ? (
        <>
          <CohortGrid report={report} />
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted">
            <span>Fewer came back</span>
            <span aria-hidden="true" className="inline-flex gap-0.5">
              {RetentionView.legend().map((background) => (
                <span key={background} className="h-3 w-[22px] rounded-[3px]" style={{ background }} />
              ))}
            </span>
            <span>More came back</span>
            <span>
              · Week 1 = the 7 days after the first week, and so on. The last cell in each row is this week, still filling in. Blank cells
              haven’t happened yet.
            </span>
          </div>
          {report.who === 'visitors' && RetentionView.safariShare(report.cohorts) ? (
            <div className="rounded-[10px] bg-amber-bg px-3.5 py-2.5 text-[12.5px] leading-relaxed text-body">
              <strong className="text-amber">Safari undercounts returns after a week.</strong> Safari and every iPhone browser forget a visitor
              after 7 days away ({RetentionView.safariShare(report.cohorts)} of these {who.word} use them), so from week 2 on the real rates are
              higher than shown. The Signed-in users tab doesn’t have this limit.
            </div>
          ) : null}
        </>
      ) : null}
    </Card>
  );
};

/** 表格本体：第一行 All cohorts，其后从旧到新；格子里印着比例，颜色是同一色相的深浅。 */
const CohortGrid: React.FC<{ report: RetentionReport }> = ({ report }) => {
  if (!report.cohorts) return null;
  const rows = RetentionView.rows(report.cohorts, report.who);
  const top = RetentionView.scaleTop(rows);
  const columns = 'grid-cols-[110px_90px_repeat(8,minmax(54px,1fr))]';
  const head = 'font-mono text-[10px] font-normal tracking-[0.08em] text-muted';
  // 真 <table>（读屏能按行列读）；每个 <tr> 自己是 CSS grid，表头与各行对齐（与 `ReportTable` 同一个做法）
  return (
    <div className="overflow-x-auto">
      <table
        aria-label={`Share of ${RetentionView.who(report.who).word} who came back, by week of first visit`}
        className="flex min-w-[720px] flex-col gap-[3px] border-collapse"
      >
        <thead className="block">
          <tr className={Cx.join('grid gap-[3px] pb-1', columns)}>
            <th scope="col" className={Cx.join(head, 'text-left')}>
              FIRST CAME
            </th>
            <th scope="col" className={Cx.join(head, 'pr-2 text-right')}>
              {RetentionView.who(report.who).head}
            </th>
            {RetentionView.WEEK_HEADS.map((week) => (
              <th key={week} scope="col" className={Cx.join(head, 'text-center')}>
                {week}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="flex flex-col gap-[3px]">
          {rows.map((row) => (
            <tr key={row.key} className={Cx.join('grid items-stretch gap-[3px]', columns)}>
              <th
                scope="row"
                className={Cx.join('self-center text-left text-xs', row.strong ? 'font-semibold text-ink' : 'font-normal text-body')}
              >
                {row.label}
              </th>
              <td className="self-center pr-2 text-right font-mono text-xs text-ink">{row.size}</td>
              {row.cells.map((cell) => {
                const shade = cell.rate === null ? null : RetentionView.shade(cell.rate, top);
                return (
                  <td
                    key={cell.week}
                    title={cell.title}
                    className={Cx.join(
                      'grid h-[34px] place-items-center rounded p-0 font-mono text-[11.5px]',
                      shade ? 'hover:outline-2 hover:-outline-offset-2 hover:outline-ink' : '',
                      shade?.strong ? 'text-on-brand' : 'text-ink',
                    )}
                    style={{ background: shade?.background ?? 'transparent' }}
                  >
                    {cell.text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/**
 * 17a：站点还没告诉 Uvmeter 谁登录了。写法与文档同一份（`TrackSnippet.identify`）；2026-12-07 起链到「Signed-in users & retention」
 * 文档页（原来链安装指南的 #users 一节，那一节搬走了）。
 */
const NoIdentify = () => (
  <div
    data-screen-label="17a Signed-in · no identify calls"
    className="flex max-w-[760px] flex-col gap-2.5 rounded-xl border border-dashed border-field p-[18px]"
  >
    <span className="text-sm font-semibold text-ink">Your site doesn’t tell Uvmeter who is signed in yet</span>
    <span className="text-[13px] leading-relaxed">
      Call identify once your visitor signs in, with your own user id. Then a person who reads on their phone and buys on their laptop counts
      once, and Safari’s 7-day cookie limit stops mattering. Use an id, not an email: it’s stored as you send it.
    </span>
    <CodeSnippet code={TrackSnippet.identify()} showCopy={false} />
    <Link to={DocsCatalog.USERS.path} className="self-start text-[13px] font-semibold">
      How to track signed-in users →
    </Link>
  </div>
);
