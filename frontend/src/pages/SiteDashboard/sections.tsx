import type React from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Card, CardTitle, Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { StatTile } from '@/components/StatTile';
import { TrendChart } from '@/components/TrendChart';
import { VerdictSummary } from '@/components/VerdictSummary';
import { NumberFormat } from '@/core/format/number-format';
import { PeriodChange } from '@/core/report/period-change';
import { EmbedSnippet } from '@/core/site/config';
import { ChannelsCard, SearchPagesCard, WhatChangedCard } from '@/pages/SiteDashboard/ChangeCards';
import { DashboardView } from '@/pages/SiteDashboard/dashboard-view';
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
    {/* What changed（2026-12-08 设计稿的骨架多了这一块） */}
    <Card className="p-5">
      <div className="skeleton h-[180px]" />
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

/**
 * 有数据：指标卡 · 趋势 · What changed · 搜索落地页 / 渠道 · 流量质量（2026-12-08 设计稿 04，用户「浏览量可以一起保留」→「确认」）。
 * 口径：只算真人。磁贴各自与上一周期比；站点比上一周期新（04f，`has_previous` 为 false）时都不比。
 * 趋势图保持原样（Notes OPEN 37：不按渠道分层，「从哪来」由渠道卡回答）。
 */
export const DashboardBody: React.FC<{ siteId: string; days: number; data: DashboardData }> = ({ siteId, days, data }) => {
  const intl = useIntl();
  const { overview, changes } = data;
  const previousSpan = changes.has_previous ? DashboardView.previousSpan(data.daily, days) : null;
  const delta = (current: number, previous: number) =>
    previousSpan ? { change: PeriodChange.delta(current, previous), previousSpan } : null;
  const visitors = changes.visitors.current;
  const conversions = changes.conversions;
  const goalsLink = (id: string) => (
    <Link to="/sites/$siteId/goals" params={{ siteId }} className="self-start text-xs font-semibold">
      {intl.formatMessage({ id })}
    </Link>
  );
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.visitors' })}
          value={NumberFormat.int(visitors)}
          delta={delta(visitors, changes.visitors.previous)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.visitors.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.pageviews' })}
          value={NumberFormat.int(overview.pageviews)}
          delta={delta(overview.pageviews, overview.previous_pageviews)}
          note={intl.formatMessage({ id: 'report.dashboard.tile.pageviews.note' })}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.search' })}
          value={NumberFormat.int(changes.from_search.current)}
          delta={delta(changes.from_search.current, changes.from_search.previous)}
          note={intl.formatMessage(
            { id: 'report.dashboard.tile.search.note' },
            { percent: DashboardTiles.share(changes.from_search.current, visitors, 0) },
          )}
        />
        <StatTile
          label={intl.formatMessage({ id: 'report.dashboard.tile.ai' })}
          value={NumberFormat.int(changes.from_ai.current)}
          delta={delta(changes.from_ai.current, changes.from_ai.previous)}
          note={intl.formatMessage(
            { id: 'report.dashboard.tile.ai.note' },
            { percent: DashboardTiles.share(changes.from_ai.current, visitors, 1) },
          )}
        />
        {/* 04h 还没有目标：不写 0（会被读成「没人转化」），不比，给去建目标的入口 */}
        {conversions ? (
          <StatTile
            label={intl.formatMessage({ id: 'report.dashboard.tile.conversions' })}
            value={NumberFormat.int(conversions.converters.current)}
            delta={delta(conversions.converters.current, conversions.converters.previous)}
            note={intl.formatMessage(
              { id: 'report.dashboard.tile.conversions.note' },
              { percent: DashboardTiles.share(conversions.converters.current, visitors, 1), goals: conversions.goals },
            )}
            action={goalsLink('report.dashboard.tile.conversions.more')}
          />
        ) : (
          <StatTile
            label={intl.formatMessage({ id: 'report.dashboard.tile.conversions' })}
            value="—"
            note={intl.formatMessage({ id: 'report.dashboard.tile.conversions.none' })}
            action={goalsLink('report.dashboard.tile.conversions.setUp')}
          />
        )}
      </div>
      <TrendChart points={data.daily} />
      <WhatChangedCard siteId={siteId} days={days} previousSpan={previousSpan} movers={changes.movers} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(360px,1fr))] gap-4">
        <SearchPagesCard siteId={siteId} days={days} previousSpan={previousSpan} rows={changes.search_pages} />
        <ChannelsCard siteId={siteId} days={days} previousSpan={previousSpan} channels={changes.channels} visitors={visitors} />
      </div>
      <QualitySummary siteId={siteId} rows={data.quality} overview={data.overview} />
    </>
  );
};

/** 磁贴说明里的占比（「50% of visitors」）：分母是真人访客；AI 与转化的数小，多给一位小数（设计稿）。 */
class DashboardTiles {
  static share(part: number, visitors: number, digits: number): string {
    if (visitors <= 0) return '0%';
    return `${((part / visitors) * 100).toFixed(digits)}%`;
  }
}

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
