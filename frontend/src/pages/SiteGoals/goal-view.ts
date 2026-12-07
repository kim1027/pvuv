import type { MessageDescriptor } from 'react-intl';
import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { AppLocale } from '@/core/locale';
import { type PeriodDelta, PeriodChange } from '@/core/report/period-change';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import { SignalMeta } from '@/core/stats/signal';
import type { GoalBy, GoalCredit } from '@/repositories/goals/goals.repository';
import type { Goal, GoalDay, GoalDetail, GoalsReport, GoalTile, NotCountedRow, SeenEvent } from '@/repositories/goals/schema';

/** 画好的一个磁贴。 */
export interface GoalTileView {
  goal: Goal;
  value: string;
  delta: PeriodDelta;
  rate: string;
  /** 只对带收入的目标；这期没有一笔可用金额时说「No revenue amount sent yet」（设计稿：别画成 $0，那读起来是「没卖出去」）。 */
  revenue: string | null;
}

/**
 * 15 页的数字与文案怎么从接口数据来（设计稿 GoalsScreen 的 `renderVals`）。纯计算，组件只管画；
 * 改一个口径只改这里，文案在语言包 `goals.*`（2026-12-07 i18n 第 1 期；控制台专用，取当前界面语言 `AppLocale.intl()`）。
 * 口径：转化率 = 有转化的真人访客 ÷ 真人访客（与后端同一个定义）。
 */
export class GoalView {
  /** 15.3 的页签：`label` 是页签上的字，`head` 是表格第一列的列头。 */
  static readonly BYS: ReadonlyArray<{ key: GoalBy; label: MessageDescriptor; head: MessageDescriptor }> = [
    { key: 'channel', label: { id: 'goals.by.channel' }, head: { id: 'goals.by.channel.head' } },
    { key: 'source', label: { id: 'goals.by.source' }, head: { id: 'goals.by.source.head' } },
    { key: 'campaign', label: { id: 'goals.by.campaign' }, head: { id: 'goals.by.campaign.head' } },
    { key: 'landing_page', label: { id: 'goals.by.landing_page' }, head: { id: 'goals.by.landing_page.head' } },
  ];
  static readonly CREDITS: ReadonlyArray<{ key: GoalCredit; label: MessageDescriptor }> = [
    { key: 'visit', label: { id: 'goals.credit.visit' } },
    { key: 'first', label: { id: 'goals.credit.first' } },
  ];
  /** 自动事件：不是「你的站点发的」，不建议做成目标（设计稿 15c 的注释；后端的 `seen_events` 已经不含，这里兜一层）。 */
  private static readonly AUTOMATIC = new Set(['pageview', 'page_leave', 'outbound_click']);

  /** 上一周期的日子，图例与磁贴的「vs …」（写法见 `PeriodChange.span`）。 */
  static previousSpan(daily: GoalDay[]): string {
    return PeriodChange.span(daily[0]?.previous_date, daily[daily.length - 1]?.previous_date);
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
   * 以前有过、这段时间没有时照实说上次是哪天，而不是说「从来没有」。四种情形各一整句（不拼半句，译文语序不同）。
   */
  static nothingWhy(goal: Goal, days: number, lastConvertedAt: string | null): string {
    const intl = AppLocale.intl();
    const values = { pattern: goal.pattern, days };
    if (!lastConvertedAt) return intl.formatMessage({ id: `goals.nothing.why.${goal.kind}.never` }, values);
    return intl.formatMessage(
      { id: `goals.nothing.why.${goal.kind}.last` },
      { ...values, date: DateFormat.calendarDay(lastConvertedAt.slice(0, 10)) },
    );
  }

  static nothingHint(goal: Goal, similarPages: string[]): string {
    const intl = AppLocale.intl();
    if (goal.kind === 'event') return intl.formatMessage({ id: 'goals.nothing.hint.event' });
    if (!similarPages.length) return intl.formatMessage({ id: 'goals.nothing.hint.page' });
    return intl.formatMessage({ id: 'goals.nothing.hint.pageSimilar' }, { pages: similarPages.join(', ') });
  }

  static creditNote(credit: GoalCredit): string {
    return AppLocale.intl().formatMessage({ id: credit === 'first' ? 'goals.creditNote.first' : 'goals.creditNote.visit' });
  }

  /** 15.3 的列与行：标签 · 真人访客（FEW VISITS）· 转化 · 转化率（条）· 收入（只对带收入的目标）。行点一下加筛选。 */
  static breakdown(goal: Goal, detail: GoalDetail, by: GoalBy): { columns: ReportColumn[]; rows: ReportTableRow[] } {
    const intl = AppLocale.intl();
    const tab = GoalView.BYS.find((item) => item.key === by);
    const head = intl.formatMessage(tab?.head ?? { id: 'goals.col.value' });
    const dimension = detail.dimension as FilterDimension;
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(0,1.5fr)' },
      { head: intl.formatMessage({ id: 'goals.col.humanVisitors' }), kind: 'n', width: '120px', fewVisits: true },
      { head: intl.formatMessage({ id: 'goals.col.conversions' }), kind: 'n', width: '110px' },
      { head: intl.formatMessage({ id: 'goals.col.conversionRate' }), kind: 'rate', width: 'minmax(160px,1.4fr)' },
    ];
    if (goal.revenue) {
      columns.push({ head: intl.formatMessage({ id: 'goals.col.revenue' }), kind: 'money', width: '100px', currency: goal.currency ?? 'USD' });
    }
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
    const intl = AppLocale.intl();
    const names = new Map(report.goals.map((goal) => [goal.goal_id, goal.name]));
    const columns: ReportColumn[] = [
      { head: intl.formatMessage({ id: 'goals.col.goal' }), kind: 'label', width: 'minmax(0,1.4fr)' },
      { head: intl.formatMessage({ id: 'goals.col.notCounted' }), kind: 'n', width: '100px' },
      { head: intl.formatMessage({ id: 'goals.col.ofAllEvents' }), kind: 'p', width: '120px' },
      { head: intl.formatMessage({ id: 'goals.col.topReason' }), kind: 'txt', width: 'minmax(0,1.3fr)' },
      { head: intl.formatMessage({ id: 'goals.col.topNetwork' }), kind: 'txt', width: 'minmax(0,1.3fr)' },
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
        // 行标签是 `ReportTable` 认的取值（`RowTag`），显示的字由表格自己给
        tag: share > 0.5 ? ('MOSTLY NOT HUMAN' as const) : undefined,
      };
    });
    return { columns, rows };
  }

  /** 15.3 一行的显示名。没有值：来源 = 直接访问，活动 = 没带活动（设计稿的「(direct)」「(no campaign)」）。 */
  static valueLabel(dimension: FilterDimension, value: string | null): string {
    if (value !== null) return ReportLabels.value(dimension, value);
    const intl = AppLocale.intl();
    if (dimension === 'source') return intl.formatMessage({ id: 'goals.value.direct' });
    if (dimension === 'utm_campaign') return intl.formatMessage({ id: 'goals.value.noCampaign' });
    return intl.formatMessage({ id: 'goals.value.unknown' });
  }

  private static tile(goal: Goal, tile: GoalTile | undefined, visitors: number): GoalTileView {
    const conversions = tile?.conversions ?? 0;
    const converters = tile?.converters ?? 0;
    const rate = AppLocale.intl().formatMessage(
      { id: 'goals.tile.rate' },
      { count: converters, rate: NumberFormat.percent(converters, visitors) },
    );
    return {
      goal,
      value: NumberFormat.int(conversions),
      delta: PeriodChange.delta(conversions, tile?.previous_conversions ?? 0),
      rate,
      revenue: goal.revenue ? GoalView.revenue(goal, tile) : null,
    };
  }

  private static revenue(goal: Goal, tile: GoalTile | undefined): string {
    const intl = AppLocale.intl();
    if (tile?.revenue === null || tile?.revenue === undefined) return intl.formatMessage({ id: 'goals.tile.noRevenue' });
    const currency = goal.currency ?? 'USD';
    return intl.formatMessage(
      { id: 'goals.tile.revenue' },
      { money: NumberFormat.money(tile.revenue, currency), delta: PeriodChange.delta(tile.revenue, tile.previous_revenue ?? 0).text },
    );
  }

  /** `Hetzner Online GmbH · AS24940`；只有其一时显示其一。 */
  private static network(network: NotCountedRow['top_network']): string | null {
    if (!network) return null;
    const asn = network.asn === null ? null : `AS${network.asn}`;
    return [network.as_organization, asn].filter(Boolean).join(' · ') || null;
  }
}
