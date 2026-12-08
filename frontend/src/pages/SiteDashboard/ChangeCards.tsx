import type React from 'react';
import { useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { DeltaText } from '@/components/DeltaText';
import { NumberFormat } from '@/core/format/number-format';
import { PeriodChange } from '@/core/report/period-change';
import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import { Link } from '@/core/router';
import { Cx } from '@/core/ui/cx';
import { DashboardView } from '@/pages/SiteDashboard/dashboard-view';
import type { DashboardReport, MoverRow } from '@/repositories/reports/schema';

/**
 * 04 的三张对比卡片（2026-12-08 设计稿 04，用户「确认」）：What changed · Search landing pages · Channels。
 * 行都是去 11 / 12 的链接，带上 04 的周期与这一行的筛选（W3）。数和规则都是后端给好的（`reports/dashboard`），这里只画。
 *
 * 表格画成「表头 + 一列链接」而不是 `<table>`：整行是一个链接，放进表格的行里会丢掉链接的语义（设计稿用 role=row 的按钮，同理改成链接）。
 */

/** 卡片之间共用的那一点：上一周期（null = 站点比上一周期新，04f，不比）。 */
interface CompareProps {
  siteId: string;
  days: number;
  previousSpan: string | null;
}

/** 卡片的标题行：标题 + 右边一句灰字。 */
const CardHead: React.FC<{ id: string; title: string; sub: string }> = ({ id, title, sub }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <CardTitle id={id}>{title}</CardTitle>
    <span className="text-xs text-muted">{sub}</span>
  </div>
);

/** 等宽大写的表头（只给看的，读屏读每一行链接自己的字）。 */
const HeadRow: React.FC<{ grid: string; children: React.ReactNode }> = ({ grid, children }) => (
  <div
    aria-hidden="true"
    className="grid gap-3 border-b border-line2 px-2 pb-2 font-mono text-[10px] tracking-[0.08em] text-muted"
    style={{ gridTemplateColumns: grid }}
  >
    {children}
  </div>
);

/** 一行链接（整行可点，悬停 raised 底）。 */
const RowLink: React.FC<{
  to: '/sites/$siteId/pages' | '/sites/$siteId/sources';
  siteId: string;
  search: ReportSearchState;
  title: string;
  grid: string;
  children: React.ReactNode;
}> = ({ to, siteId, search, title, grid, children }) => (
  <Link
    to={to}
    params={{ siteId }}
    search={search as never}
    title={title}
    className="grid min-h-10 items-center gap-2.5 rounded-md border-b border-line2 px-2 py-2 text-[13px] text-body no-underline hover:bg-raised"
    style={{ gridTemplateColumns: grid }}
  >
    {children}
  </Link>
);

/** 卡片底下去报表的那一个链接。 */
const MoreLink: React.FC<{ to: '/sites/$siteId/pages' | '/sites/$siteId/sources'; siteId: string; days: number; label: string }> = ({
  to,
  siteId,
  days,
  label,
}) => (
  <Link to={to} params={{ siteId }} search={DashboardView.search(days, []) as never} className="self-start text-[13px] font-semibold">
    {label}
  </Link>
);

/** 涨跌格：不比的时候（04f）画 `—`。 */
const ChangeCell: React.FC<{ current: number; previous: number; compare: boolean }> = ({ current, previous, compare }) =>
  compare ? <DeltaText delta={PeriodChange.delta(current, previous)} className="text-right" /> : <span className="text-right text-muted">—</span>;

/**
 * 04 · What changed：左边涨得最多、右边跌得最多的页面和来源站点（各 5 个，按变化的人数）。
 * 04f 站点比上一周期新 · 04i 没有页面或站点达到 20 个访客：一句说明代替两列。
 */
export const WhatChangedCard: React.FC<CompareProps & { movers: DashboardReport['movers'] }> = ({
  siteId,
  days,
  previousSpan,
  movers,
}) => {
  const intl = useIntl();
  const none = previousSpan === null ? 'noPrev' : movers.comparable ? null : 'still';
  const label = none === 'noPrev' ? '04f What changed · nothing to compare' : none === 'still' ? '04i What changed · not enough traffic' : '04 · What changed';
  return (
    <Card as="section" aria-labelledby="uv-changed" data-screen-label={label} className="flex flex-col gap-3.5 p-5">
      <CardHead
        id="uv-changed"
        title={intl.formatMessage({ id: 'report.dashboard.changed.title' })}
        sub={
          previousSpan
            ? intl.formatMessage({ id: 'report.dashboard.changed.sub' }, { span: previousSpan })
            : intl.formatMessage({ id: 'report.dashboard.changed.subPlain' })
        }
      />
      {none ? (
        <div className="flex flex-col gap-1.5 rounded-btn border border-dashed border-field p-4">
          <span className="text-sm font-semibold text-ink">{intl.formatMessage({ id: `report.dashboard.changed.${none}.title` })}</span>
          <span className="text-[13px] leading-relaxed">{intl.formatMessage({ id: `report.dashboard.changed.${none}.text` }, { days })}</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-x-7 gap-y-3">
            <MoverColumn siteId={siteId} days={days} rows={movers.gaining} direction="gaining" />
            <MoverColumn siteId={siteId} days={days} rows={movers.losing} direction="losing" />
          </div>
          <span className="text-xs leading-normal text-muted">{intl.formatMessage({ id: 'report.dashboard.changed.foot' })}</span>
        </>
      )}
    </Card>
  );
};

/** What changed 的一列：类别胶囊 · 名字 · 现在的人数（变化）· 涨跌 %。页面点开 11（Page is），站点点开 12（Source is）。 */
const MoverColumn: React.FC<{ siteId: string; days: number; rows: MoverRow[]; direction: 'gaining' | 'losing' }> = ({
  siteId,
  days,
  rows,
  direction,
}) => {
  const intl = useIntl();
  const grid = '62px minmax(0,1fr) auto 74px';
  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex justify-between gap-3 border-b border-line2 px-2 pb-2 font-mono text-[10px] tracking-[0.08em] text-muted">
        <span>
          <span aria-hidden="true" className={direction === 'gaining' ? 'text-up' : 'text-red'}>
            {direction === 'gaining' ? '▲ ' : '▼ '}
          </span>
          {intl.formatMessage({ id: `report.dashboard.changed.${direction}` })}
        </span>
        <span aria-hidden="true">{intl.formatMessage({ id: 'report.dashboard.changed.head' })}</span>
      </div>
      {rows.length === 0 ? (
        <span className="px-2 py-2.5 text-[13px] text-muted">
          {intl.formatMessage({ id: direction === 'gaining' ? 'report.dashboard.changed.noneGaining' : 'report.dashboard.changed.noneLosing' })}
        </span>
      ) : null}
      {rows.map((row) => {
        const page = row.kind === 'page';
        const diff = row.visitors - row.previous_visitors;
        return (
          <RowLink
            key={`${row.kind}:${row.value}`}
            to={page ? '/sites/$siteId/pages' : '/sites/$siteId/sources'}
            siteId={siteId}
            search={DashboardView.search(days, [ReportSearch.term(page ? 'page' : 'source', row.value)])}
            title={intl.formatMessage({ id: page ? 'report.dashboard.changed.openPage' : 'report.dashboard.changed.openSource' }, { value: row.value })}
            grid={grid}
          >
            <span className="justify-self-start rounded-full border border-field px-1.5 py-px font-mono text-[9.5px] tracking-[0.08em] whitespace-nowrap text-muted">
              {intl.formatMessage({ id: page ? 'report.dashboard.changed.page' : 'report.dashboard.changed.source' })}
            </span>
            <span className={Cx.join('truncate text-ink', page && 'font-mono')}>{row.value}</span>
            <span className="text-right font-mono whitespace-nowrap text-ink">
              {NumberFormat.int(row.visitors)}{' '}
              <span className="text-muted">
                ({diff > 0 ? '+' : '−'}
                {NumberFormat.int(Math.abs(diff))})
              </span>
            </span>
            <DeltaText delta={PeriodChange.delta(row.visitors, row.previous_visitors)} className="text-right" />
          </RowLink>
        );
      })}
    </div>
  );
};

/**
 * 04 · Search landing pages（换掉 Top pages）：从搜索引擎进来、落在哪一页，带涨跌。一行点开 11，筛 Entry page is X + Channel is Search。
 */
export const SearchPagesCard: React.FC<CompareProps & { rows: DashboardReport['search_pages'] }> = ({ siteId, days, previousSpan, rows }) => {
  const intl = useIntl();
  const grid = 'minmax(0,1fr) 96px 80px';
  return (
    <Card as="section" aria-labelledby="uv-search" className="flex min-w-0 flex-col gap-3 p-5">
      <CardHead
        id="uv-search"
        title={intl.formatMessage({ id: 'report.dashboard.search.title' })}
        sub={intl.formatMessage({ id: 'report.dashboard.search.sub' })}
      />
      <div className="flex min-w-0 flex-col">
        <HeadRow grid={grid}>
          <span>{intl.formatMessage({ id: 'report.head.page' })}</span>
          <span className="text-right">{intl.formatMessage({ id: 'report.dashboard.search.headVisits' })}</span>
          <span className="text-right">{intl.formatMessage({ id: 'report.head.change' })}</span>
        </HeadRow>
        {rows.length === 0 ? <span className="px-2 py-2.5 text-[13px] text-muted">{intl.formatMessage({ id: 'report.dashboard.search.empty' })}</span> : null}
        {rows.map((row) => (
          <RowLink
            key={row.path}
            to="/sites/$siteId/pages"
            siteId={siteId}
            search={DashboardView.search(days, [ReportSearch.term('landing_page', row.path), ReportSearch.term('channel', 'Search')])}
            title={intl.formatMessage({ id: 'report.dashboard.search.open' }, { value: row.path })}
            grid={grid}
          >
            <span className="truncate font-mono text-ink">{row.path}</span>
            <span className="text-right font-mono text-ink">{NumberFormat.int(row.visits)}</span>
            <ChangeCell current={row.visits} previous={row.previous_visits} compare={previousSpan !== null} />
          </RowLink>
        ))}
      </div>
      <span className="text-xs leading-normal text-muted">{intl.formatMessage({ id: 'report.dashboard.search.foot' })}</span>
      <MoreLink to="/sites/$siteId/pages" siteId={siteId} days={days} label={intl.formatMessage({ id: 'report.dashboard.search.more' })} />
    </Card>
  );
};

/** 04 · Channels（换掉 Sources）：12.1 的短版（访客 · 占比条 · 涨跌）。一行点开 12，筛 Channel is X。 */
export const ChannelsCard: React.FC<CompareProps & { channels: DashboardReport['channels']; visitors: number }> = ({
  siteId,
  days,
  previousSpan,
  channels,
  visitors,
}) => {
  const intl = useIntl();
  const grid = 'minmax(0,0.9fr) 64px minmax(80px,1fr) 80px';
  const top = channels[0]?.visitors ?? 0;
  return (
    <Card as="section" aria-labelledby="uv-channels" className="flex min-w-0 flex-col gap-3 p-5">
      <CardHead
        id="uv-channels"
        title={intl.formatMessage({ id: 'report.dashboard.channels.title' })}
        sub={intl.formatMessage({ id: 'report.dashboard.channels.sub' })}
      />
      <div className="flex min-w-0 flex-col">
        <HeadRow grid={grid}>
          <span>{intl.formatMessage({ id: 'report.head.channel' })}</span>
          <span className="text-right">{intl.formatMessage({ id: 'report.head.visitors' })}</span>
          <span className="text-right">{intl.formatMessage({ id: 'report.head.share' })}</span>
          <span className="text-right">{intl.formatMessage({ id: 'report.head.change' })}</span>
        </HeadRow>
        {channels.length === 0 ? (
          <span className="px-2 py-2.5 text-[13px] text-muted">{intl.formatMessage({ id: 'report.dashboard.channels.empty' })}</span>
        ) : null}
        {channels.map((row) => {
          const share = visitors > 0 ? row.visitors / visitors : 0;
          return (
            <RowLink
              key={row.value}
              to="/sites/$siteId/sources"
              siteId={siteId}
              search={DashboardView.search(days, [ReportSearch.term('channel', row.value)])}
              title={intl.formatMessage({ id: 'report.dashboard.channels.open' }, { value: row.value })}
              grid={grid}
            >
              <span className="truncate text-ink">{row.value}</span>
              <span className="text-right font-mono text-ink">{NumberFormat.int(row.visitors)}</span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-1.5 min-w-6 flex-auto rounded-full bg-line2">
                  <span
                    className="block h-1.5 rounded-full bg-verdict-clean"
                    style={{ width: `${top > 0 ? Math.max(2, Math.round((row.visitors / top) * 100)) : 0}%` }}
                  />
                </span>
                <span className="min-w-9 text-right font-mono">{`${(share * 100).toFixed(share > 0 && share < 0.01 ? 1 : 0)}%`}</span>
              </span>
              <ChangeCell current={row.visitors} previous={row.previous_visitors} compare={previousSpan !== null} />
            </RowLink>
          );
        })}
      </div>
      <span className="text-xs leading-normal text-muted">{intl.formatMessage({ id: 'report.dashboard.channels.foot' })}</span>
      <MoreLink to="/sites/$siteId/sources" siteId={siteId} days={days} label={intl.formatMessage({ id: 'report.dashboard.channels.more' })} />
    </Card>
  );
};
