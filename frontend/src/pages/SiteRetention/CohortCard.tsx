import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from '@/core/router';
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
  const intl = useIntl();
  const safariShare = report.cohorts ? RetentionView.safariShare(report.cohorts) : null;
  return (
    <Card as="section" aria-labelledby="uv-rcoh" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <CardTitle id="uv-rcoh">
            <FormattedMessage id="retention.cohorts.title" />
          </CardTitle>
          <span className="text-xs text-muted">
            <FormattedMessage id="retention.cohorts.lead" />
          </span>
        </div>
        <Segmented
          label={intl.formatMessage({ id: 'retention.who.label' })}
          value={report.who}
          onPick={onWho}
          options={[
            { value: 'visitors', label: intl.formatMessage({ id: 'retention.who.visitors' }) },
            { value: 'users', label: intl.formatMessage({ id: 'retention.who.users' }) },
          ]}
        />
      </div>

      {view === 'no-identify' ? <NoIdentify /> : null}
      {view === 'young' ? (
        <div
          data-screen-label="17b Not enough history yet"
          className="flex max-w-[760px] flex-col gap-1.5 rounded-xl border border-dashed border-field p-[18px]"
        >
          <span className="text-sm font-semibold text-ink">
            <FormattedMessage id="retention.young.title" />
          </span>
          <span className="text-[13px] leading-relaxed">{RetentionView.young(siteName, report.history_from, report.ready_on, today)}</span>
        </div>
      ) : null}
      {view === 'computing' ? (
        <div role="status" data-screen-label="17 Computing" className="flex flex-col gap-3">
          <span className="text-[13px] leading-relaxed text-body">
            <FormattedMessage id="retention.cohorts.computing" />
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
            <span>
              <FormattedMessage id="retention.legend.fewer" />
            </span>
            <span aria-hidden="true" className="inline-flex gap-0.5">
              {RetentionView.legend().map((background) => (
                <span key={background} className="h-3 w-[22px] rounded-[3px]" style={{ background }} />
              ))}
            </span>
            <span>
              <FormattedMessage id="retention.legend.more" />
            </span>
            <span>
              <FormattedMessage id="retention.legend.note" />
            </span>
          </div>
          {report.who === 'visitors' && safariShare ? (
            <div className="rounded-[10px] bg-amber-bg px-3.5 py-2.5 text-[12.5px] leading-relaxed text-body">
              <FormattedMessage
                id="retention.safari"
                values={{
                  share: safariShare,
                  who: report.who,
                  amber: (chunks) => <strong className="text-amber">{chunks}</strong>,
                }}
              />
            </div>
          ) : null}
        </>
      ) : null}
    </Card>
  );
};

/** 表格本体：第一行 All cohorts，其后从旧到新；格子里印着比例，颜色是同一色相的深浅。 */
const CohortGrid: React.FC<{ report: RetentionReport }> = ({ report }) => {
  const intl = useIntl();
  if (!report.cohorts) return null;
  const rows = RetentionView.rows(report.cohorts, report.who);
  const top = RetentionView.scaleTop(rows);
  const columns = 'grid-cols-[110px_90px_repeat(8,minmax(54px,1fr))]';
  const head = 'font-mono text-[10px] font-normal tracking-[0.08em] text-muted';
  // 真 <table>（读屏能按行列读）；每个 <tr> 自己是 CSS grid，表头与各行对齐（与 `ReportTable` 同一个做法）
  return (
    <div className="overflow-x-auto">
      <table
        aria-label={intl.formatMessage({ id: 'retention.grid.label' }, { who: report.who })}
        className="flex min-w-[720px] flex-col gap-[3px] border-collapse"
      >
        <thead className="block">
          <tr className={Cx.join('grid gap-[3px] pb-1', columns)}>
            <th scope="col" className={Cx.join(head, 'text-left')}>
              <FormattedMessage id="retention.grid.firstCame" />
            </th>
            <th scope="col" className={Cx.join(head, 'pr-2 text-right')}>
              <FormattedMessage id="retention.grid.who" values={{ who: report.who }} />
            </th>
            {RetentionView.weekHeads().map((week) => (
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
    <span className="text-sm font-semibold text-ink">
      <FormattedMessage id="retention.noIdentify.title" />
    </span>
    <span className="text-[13px] leading-relaxed">
      <FormattedMessage id="retention.noIdentify.body" />
    </span>
    <CodeSnippet code={TrackSnippet.identify()} showCopy={false} />
    <Link to={DocsCatalog.USERS.path} className="self-start text-[13px] font-semibold">
      <FormattedMessage id="retention.noIdentify.docs" />
    </Link>
  </div>
);
