import type React from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Card, CardTitle, Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { StatTile } from '@/components/StatTile';
import { TopList } from '@/components/TopList';
import { TrendChart } from '@/components/TrendChart';
import { VerdictSummary } from '@/components/VerdictSummary';
import { NumberFormat } from '@/core/format/number-format';
import { ReportLabels } from '@/core/report/report-labels';
import { EmbedSnippet } from '@/core/site/config';
import type { Overview, QualityRow } from '@/repositories/stats/schema';
import type { DashboardData } from '@/stores/dashboard';

/**
 * 看板的几种状态各自的画法（页面 `index.tsx` 只按 `DashboardStore.status` 选一个）。
 */

/** 04a：骨架，形状与真实布局一致，数据到了不跳。 */
export const DashboardSkeleton: React.FC = () => (
  <div data-screen-label="04a Loading" aria-busy="true" className="flex flex-col gap-5">
    <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Card key={i} className="flex flex-col gap-2.5 p-[18px]">
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-7 w-[70%]" />
        </Card>
      ))}
    </div>
    <Card className="p-5">
      <div className="skeleton h-[220px]" />
    </Card>
  </div>
);

/** 04b：还没有数据 —— 三条自查 + 嵌入代码（文案在语言包 `report.dashboard.empty.*`）。 */
export const DashboardEmpty: React.FC<{ siteId: string }> = ({ siteId }) => {
  const intl = useIntl();
  return (
    <Card data-screen-label="04b No data yet" className="flex flex-wrap gap-7 p-7">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
        <Kicker>{intl.formatMessage({ id: 'report.dashboard.empty.kicker' })}</Kicker>
        <h2 className="m-0 font-display text-xl font-bold text-ink">{intl.formatMessage({ id: 'report.dashboard.empty.title' })}</h2>
        <p className="m-0 text-sm leading-relaxed">{intl.formatMessage({ id: 'report.dashboard.empty.text' })}</p>
        <ol className="m-0 pl-5 text-sm leading-[1.8]">
          {/* 字面的 `<head>` 作参数传：写进消息会被当成富文本标签 */}
          <li>{intl.formatMessage({ id: 'report.dashboard.empty.check.head' }, { head: '<head>' })}</li>
          <li>{intl.formatMessage({ id: 'report.dashboard.empty.check.domain' })}</li>
          <li>{intl.formatMessage({ id: 'report.dashboard.empty.check.blocker' })}</li>
        </ol>
      </div>
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2.5">
        <CodeSnippet code={EmbedSnippet.forSite(siteId)} showCopy={false} />
        <Link to="/sites/$siteId/settings" params={{ siteId }} className="text-[13px]">
          {intl.formatMessage({ id: 'report.dashboard.empty.settings' })}
        </Link>
      </div>
    </Card>
  );
};

/** 有数据：指标卡 · 趋势 · Top 页面 / 来源 · 流量质量。口径：除「Not human」外只算 clean。 */
export const DashboardBody: React.FC<{ siteId: string; data: DashboardData }> = ({ siteId, data }) => {
  const intl = useIntl();
  const { overview } = data;
  const all = overview.pageviews + overview.excluded_pageviews;
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.visitors' })}
          value={NumberFormat.int(overview.visitors)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.visitors.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.pageviews' })}
          value={NumberFormat.int(overview.pageviews)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.pageviews.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.sessions' })}
          value={NumberFormat.int(overview.sessions)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.sessions.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.duration' })}
          value={NumberFormat.duration(overview.avg_duration_ms)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.duration.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.notHuman' })}
          value={NumberFormat.int(overview.excluded_pageviews)}
          note={intl.formatMessage(
            { id: 'report.dashboard.tile.notHuman.note' },
            { percent: NumberFormat.percent(overview.excluded_pageviews, all) },
          )}
        />
      </div>
      <TrendChart points={data.daily} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(360px,1fr))] gap-4">
        <TopList
          title={intl.formatMessage({ id: 'report.dashboard.topPages' })}
          headLabel={intl.formatMessage({ id: 'report.dashboard.topPages.head' })}
          rows={data.pages.map((row) => ({
            key: `${row.hostname}${row.path}`,
            label: `${row.hostname}${row.path}`,
            visitors: row.visitors,
            pageviews: row.pageviews,
          }))}
        />
        <TopList
          title={intl.formatMessage({ id: 'report.dashboard.sources' })}
          headLabel={intl.formatMessage({ id: 'report.dashboard.sources.head' })}
          rows={data.sources.map((row) => ({
            key: row.source,
            label: ReportLabels.value('source', row.source),
            visitors: row.visitors,
            pageviews: row.pageviews,
          }))}
          footnote={intl.formatMessage({ id: 'report.dashboard.sources.foot' })}
        />
      </div>
      <QualitySummary siteId={siteId} rows={data.quality} overview={data.overview} />
    </>
  );
};

/**
 * 04 的流量质量（2026-12-04 收短，用户「2 可以」）：判定条 + 四格 + 一句非真人占比 + 去 14 的链接。
 * 为什么不算人、从哪来、按来源 / 页面 / 国家的真人占比都只在 14 Traffic quality（04 说「多少」，14 说「为什么」）。
 * 那句后面带上一周期（同样天数、紧挨在前，概览接口一起给）：「(11.5% the period before)」；上一周期一条浏览都没有时不写括号（04f）。
 * 按天曲线上的异常日琥珀点也是这次保留的（在 `TrendChart`）。
 */
const QualitySummary: React.FC<{ siteId: string; rows: QualityRow[]; overview: Overview }> = ({ siteId, rows, overview }) => {
  const intl = useIntl();
  const total = rows.reduce((sum, row) => sum + row.pageviews, 0);
  const excluded = total - (rows.find((row) => row.verdict === 'clean')?.pageviews ?? 0);
  const previousTotal = overview.previous_pageviews + overview.previous_excluded_pageviews;
  return (
    <Card as="section" aria-labelledby="uv-quality" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="uv-quality">{intl.formatMessage({ id: 'report.dashboard.quality.title' })}</CardTitle>
        <span className="text-xs text-muted">{intl.formatMessage({ id: 'report.dashboard.quality.sub' })}</span>
      </div>
      <VerdictSummary rows={rows} />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line2 pt-3.5">
        <span className="text-[13px]">{QualitySentence.of(intl, excluded, total, overview.previous_excluded_pageviews, previousTotal)}</span>
        <Link to="/sites/$siteId/quality" params={{ siteId }} className="text-[13px] font-semibold">
          {intl.formatMessage({ id: 'report.dashboard.quality.more' })}
        </Link>
      </div>
    </Card>
  );
};

/** 04 流量质量那一句：三种说法各是整句（带不带上一周期的括号），不拼碎片，译文才能调语序。 */
class QualitySentence {
  static of(intl: IntlShape, excluded: number, total: number, previousExcluded: number, previousTotal: number): string {
    if (excluded <= 0) return intl.formatMessage({ id: 'report.dashboard.quality.allHuman' });
    const percent = NumberFormat.percent(excluded, total);
    // 上一周期一条浏览都没有时不写括号（04f）
    if (previousTotal <= 0) return intl.formatMessage({ id: 'report.dashboard.quality.notHuman' }, { percent });
    return intl.formatMessage(
      { id: 'report.dashboard.quality.notHumanBefore' },
      { percent, previous: NumberFormat.percent(previousExcluded, previousTotal) },
    );
  }
}
