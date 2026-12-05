import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import { SignalMeta } from '@/core/stats/signal';
import type { GoalBy, GoalCredit } from '@/repositories/goals/goals.repository';
import type { Goal, GoalDay, GoalDetail, GoalsReport, GoalTile, NotCountedRow, SeenEvent } from '@/repositories/goals/schema';

/** 磁贴上的涨跌（设计稿 15.1：▲ 绿 / ▼ 红，一位小数；上一周期为 0 时 `New` / `No change`）。 */
export interface GoalDelta {
  text: string;
  tone: 'up' | 'down' | 'flat';
}

/** 画好的一个磁贴。 */
export interface GoalTileView {
  goal: Goal;
  value: string;
  delta: GoalDelta;
  rate: string;
  /** 只对带收入的目标；这期没有一笔可用金额时说「No revenue amount sent yet」（设计稿：别画成 $0，那读起来是「没卖出去」）。 */
  revenue: string | null;
}

/**
 * 15 页的数字与文案怎么从接口数据来（设计稿 GoalsScreen 的 `renderVals`）。纯计算，组件只管画；
 * 改一句文案或一个口径只改这里。口径：转化率 = 有转化的真人访客 ÷ 真人访客（与后端同一个定义）。
 */
export class GoalView {
  /** 15.3 的页签。 */
  static readonly BYS: ReadonlyArray<{ key: GoalBy; label: string; head: string }> = [
    { key: 'channel', label: 'Channel', head: 'CHANNEL' },
    { key: 'source', label: 'Source', head: 'SOURCE' },
    { key: 'campaign', label: 'Campaign', head: 'CAMPAIGN' },
    { key: 'landing_page', label: 'Landing page', head: 'LANDING PAGE' },
  ];
  static readonly CREDITS: ReadonlyArray<{ key: GoalCredit; label: string }> = [
    { key: 'visit', label: 'Converting visit' },
    { key: 'first', label: 'First visit' },
  ];
  /** 自动事件：不是「你的站点发的」，不建议做成目标（设计稿 15c 的注释；后端的 `seen_events` 已经不含，这里兜一层）。 */
  private static readonly AUTOMATIC = new Set(['pageview', 'page_leave', 'outbound_click']);

  static delta(cur: number, prev: number): GoalDelta {
    if (!prev) return { text: cur ? 'New' : 'No change', tone: 'flat' };
    const change = Math.round(((cur - prev) / prev) * 1000) / 10;
    if (change === 0) return { text: 'No change', tone: 'flat' };
    return { text: `${change > 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(1)}%`, tone: change > 0 ? 'up' : 'down' };
  }

  /** 上一周期的日子，图例与磁贴的「vs …」：同月 `Nov 22–28`，跨月 `Nov 28 – Dec 4`。 */
  static previousSpan(daily: GoalDay[]): string {
    const first = daily[0]?.previous_date;
    const last = daily[daily.length - 1]?.previous_date;
    if (!first || !last) return 'the period before';
    if (first.slice(0, 7) === last.slice(0, 7)) return `${DateFormat.shortDay(first)}–${Number(last.slice(8, 10))}`;
    return `${DateFormat.shortDay(first)} – ${DateFormat.shortDay(last)}`;
  }

  static tiles(report: GoalsReport): GoalTileView[] {
    const byId = new Map(report.tiles.map((tile) => [tile.goal_id, tile]));
    return report.goals.map((goal) => GoalView.tile(goal, byId.get(goal.goal_id), report.visitors));
  }

  /** 站点发过、但还不是目标的事件（15c 与 15a 的列表）。 */
  static suggestions(report: GoalsReport): SeenEvent[] {
    const goals = new Set(report.goals.filter((goal) => goal.kind === 'event').map((goal) => goal.pattern));
    return report.seen_events.filter((event) => !goals.has(event.name) && !GoalView.AUTOMATIC.has(event.name));
  }

  /**
   * 15b「Nothing yet」的那句为什么。设计稿只有「…, or before」（从来没有过）一种；后端还给了「历史上最近一次」，
   * 以前有过、这段时间没有时照实说上次是哪天，而不是说「从来没有」。
   */
  static nothingWhy(goal: Goal, days: number, lastConvertedAt: string | null): string {
    const head =
      goal.kind === 'page'
        ? `No human visit reached a page matching ${goal.pattern} in the last ${days} days`
        : `Your site hasn’t sent the event ${goal.pattern} in the last ${days} days`;
    if (!lastConvertedAt) return `${head}, or before.`;
    return `${head}. The last one was on ${DateFormat.calendarDay(lastConvertedAt.slice(0, 10))}.`;
  }

  static nothingHint(goal: Goal, similarPages: string[]): string {
    if (goal.kind === 'event') {
      return 'Event names are matched exactly, case included. Check the name in uvmeter.track() on your site, or pick one your site already sends when you edit the goal.';
    }
    const base = 'Paths are matched without the domain or the query string; * matches anything.';
    if (!similarPages.length) return base;
    return `${base} Pages seen that start the same way: ${similarPages.join(', ')}. Edit the goal if one of them is it.`;
  }

  static creditNote(credit: GoalCredit): string {
    return credit === 'first'
      ? 'Credit: where each converting visitor first came from (same browser, up to 13 months back).'
      : 'Credit: where the converting visit came from.';
  }

  /** 15.3 的列与行：标签 · 真人访客（FEW VISITS）· 转化 · 转化率（条）· 收入（只对带收入的目标）。行点一下加筛选。 */
  static breakdown(goal: Goal, detail: GoalDetail, by: GoalBy): { columns: ReportColumn[]; rows: ReportTableRow[] } {
    const head = GoalView.BYS.find((tab) => tab.key === by)?.head ?? 'VALUE';
    const dimension = detail.dimension as FilterDimension;
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(0,1.5fr)' },
      { head: 'HUMAN VISITORS', kind: 'n', width: '120px', fewVisits: true },
      { head: 'CONVERSIONS', kind: 'n', width: '110px' },
      { head: 'CONVERSION RATE', kind: 'rate', width: 'minmax(160px,1.4fr)' },
    ];
    if (goal.revenue) columns.push({ head: 'REVENUE', kind: 'money', width: '100px', currency: goal.currency ?? 'USD' });
    const rows = detail.breakdown.map((row) => {
      const label = GoalView.valueLabel(dimension, row.value);
      const cells: ReportTableRow['cells'] = [label, row.visitors, row.conversions, row.visitors > 0 ? row.converters / row.visitors : null];
      if (goal.revenue) cells.push(row.revenue);
      return {
        key: row.value ?? '∅',
        title: label,
        // 没有值的行（直接访问、没有活动）筛不出来：筛选只有「等于某个值」
        filter: row.value === null ? undefined : ReportSearch.term(dimension, row.value),
        cells,
      };
    });
    return { columns, rows };
  }

  /** 15.4 的列与行。MOSTLY NOT HUMAN：一半以上的目标事件来自 bot / suspect 访问（设计稿脚注）。 */
  static notCounted(report: GoalsReport): { columns: ReportColumn[]; rows: ReportTableRow[] } {
    const names = new Map(report.goals.map((goal) => [goal.goal_id, goal.name]));
    const columns: ReportColumn[] = [
      { head: 'GOAL', kind: 'label', width: 'minmax(0,1.4fr)' },
      { head: 'NOT COUNTED', kind: 'n', width: '100px' },
      { head: 'OF ALL EVENTS', kind: 'p', width: '120px' },
      { head: 'TOP REASON', kind: 'txt', width: 'minmax(0,1.3fr)' },
      { head: 'TOP NETWORK', kind: 'txt', width: 'minmax(0,1.3fr)' },
    ];
    const rows = report.not_counted.map((row: NotCountedRow) => {
      const share = row.all_events > 0 ? row.not_counted / row.all_events : 0;
      return {
        key: row.goal_id,
        cells: [
          names.get(row.goal_id) ?? row.goal_id,
          row.not_counted,
          share,
          row.top_reason ? SignalMeta.of(row.top_reason).name : null,
          GoalView.network(row.top_network),
        ],
        tag: share > 0.5 ? ('MOSTLY NOT HUMAN' as const) : undefined,
      };
    });
    return { columns, rows };
  }

  /** 15.3 一行的显示名。没有值：来源 = 直接访问，活动 = 没带活动（设计稿的「(direct)」「(no campaign)」）。 */
  static valueLabel(dimension: FilterDimension, value: string | null): string {
    if (value !== null) return ReportLabels.value(dimension, value);
    if (dimension === 'source') return '(direct)';
    if (dimension === 'utm_campaign') return '(no campaign)';
    return 'Unknown';
  }

  private static tile(goal: Goal, tile: GoalTile | undefined, visitors: number): GoalTileView {
    const conversions = tile?.conversions ?? 0;
    const converters = tile?.converters ?? 0;
    const rate = `${NumberFormat.count(converters, 'visitor')} · ${NumberFormat.percent(converters, visitors)} conversion rate`;
    return {
      goal,
      value: NumberFormat.int(conversions),
      delta: GoalView.delta(conversions, tile?.previous_conversions ?? 0),
      rate,
      revenue: goal.revenue ? GoalView.revenue(goal, tile) : null,
    };
  }

  private static revenue(goal: Goal, tile: GoalTile | undefined): string {
    if (tile?.revenue === null || tile?.revenue === undefined) return 'No revenue amount sent yet';
    const currency = goal.currency ?? 'USD';
    return `${NumberFormat.money(tile.revenue, currency)} revenue · ${GoalView.delta(tile.revenue, tile.previous_revenue ?? 0).text}`;
  }

  /** `Hetzner Online GmbH · AS24940`；只有其一时显示其一。 */
  private static network(network: NotCountedRow['top_network']): string | null {
    if (!network) return null;
    const asn = network.asn === null ? null : `AS${network.asn}`;
    return [network.as_organization, asn].filter(Boolean).join(' · ') || null;
  }
}
