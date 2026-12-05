import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { NumberFormat } from '@/core/format/number-format';
import { type PeriodDelta, PeriodChange } from '@/core/report/period-change';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import type { FunnelBy } from '@/repositories/funnels/funnels.repository';
import type { Funnel, FunnelDetail, FunnelsReport, FunnelTile, FunnelWithin } from '@/repositories/funnels/schema';

/** 画好的一个磁贴（16.1）。还在算时数字都是占位。 */
export interface FunnelTileView {
  funnel: Funnel;
  shape: string;
  rate: string;
  delta: PeriodDelta;
  of: string;
}

/** 16.2 一步。`drop` 是这一步与下一步之间那行（最后一步没有）。 */
export interface FunnelStepView {
  n: number;
  kind: 'PAGE' | 'EVENT';
  pattern: string;
  /** 条宽，占第 1 步的百分比（有人时至少 1%，看得见）。 */
  width: number;
  count: string;
  pct: string;
  drop: { text: string; red: boolean; went: string; time: string | null } | null;
}

/**
 * 16 页的数字与文案怎么从接口数据来（设计稿 FunnelsScreen 的 `renderVals`）。纯计算，组件只管画；改一句文案或一个口径只改这里。
 * 口径：每一步数的是真人访客（一个浏览器 = 一个访客），完成率 = 走完最后一步的 ÷ 走了第 1 步的，与后端同一个定义。
 */
export class FunnelView {
  /** 16.3 的页签。 */
  static readonly BYS: ReadonlyArray<{ key: FunnelBy; label: string; head: string }> = [
    { key: 'channel', label: 'Channel', head: 'CHANNEL' },
    { key: 'device', label: 'Device', head: 'DEVICE' },
    { key: 'country', label: 'Country', head: 'COUNTRY' },
  ];
  /** M5「Steps happen」的两项与各自的说明（设计稿 M5 原文）。 */
  static readonly WITHINS: ReadonlyArray<{ key: FunnelWithin; label: string; hint: string }> = [
    { key: 'visit', label: 'In one visit', hint: 'Every step in the same visit (a visit ends after 30 minutes without activity).' },
    {
      key: '7d',
      label: 'Within 7 days',
      hint: 'Each later step counts if it happens within 7 days of step 1, in any visit from the same browser.',
    },
  ];
  /** 16.2 一步之后走掉的超过这个比例，掉人那行标红（设计稿 `lost / n > 0.9`）。 */
  private static readonly HEAVY_DROP = 0.9;

  static previousSpan(report: FunnelsReport): string {
    return PeriodChange.span(report.previous_from, report.previous_to);
  }

  static tiles(report: FunnelsReport): FunnelTileView[] {
    const byId = new Map(report.tiles.map((tile) => [tile.funnel_id, tile]));
    return report.funnels.map((funnel) => FunnelView.tile(funnel, byId.get(funnel.funnel_id)));
  }

  /** 「Steps within 7 days of step 1 · human visitors」/「Steps in one visit · human visitors」。 */
  static withinText(funnel: Funnel): string {
    return funnel.within === '7d' ? 'Steps within 7 days of step 1 · human visitors' : 'Steps in one visit · human visitors';
  }

  static steps(funnel: Funnel, detail: FunnelDetail): FunnelStepView[] {
    const counts = detail.steps.map((step) => step.visitors);
    const first = counts[0] ?? 0;
    return funnel.steps.map((step, i) => {
      const count = counts[i] ?? 0;
      const next = counts[i + 1];
      const last = i === funnel.steps.length - 1;
      const lost = last ? 0 : count - (next ?? 0);
      const median = last ? null : (detail.steps[i + 1]?.median_seconds ?? null);
      return {
        n: i + 1,
        kind: step.kind === 'page' ? 'PAGE' : 'EVENT',
        pattern: step.pattern,
        width: first ? Math.max(count ? 1 : 0, (count / first) * 100) : 0,
        count: NumberFormat.int(count),
        pct: i === 0 ? '100%' : FunnelView.pct(count, first),
        drop: last
          ? null
          : {
              text: `${NumberFormat.int(lost)} left · ${FunnelView.pct(lost, count)}`,
              red: count > 0 && lost / count > FunnelView.HEAVY_DROP,
              went: `${FunnelView.pct(next ?? 0, count)} went on`,
              time: next && median !== null ? `median ${NumberFormat.elapsed(median)} to the next step` : null,
            },
      };
    });
  }

  /**
   * 16b：第一个没人到达的后续步骤与原因。第 1 步就没人时不说（磁贴已是「0 of 0」，「后面没人」无从谈起；
   * 设计稿也只画了后续步骤这一种）。
   */
  static nobody(funnel: Funnel, detail: FunnelDetail): { n: number; why: string } | null {
    const counts = detail.steps.map((step) => step.visitors);
    if (!counts[0]) return null;
    const index = counts.findIndex((count, i) => i > 0 && count === 0);
    const step = funnel.steps[index];
    if (index <= 0 || !step) return null;
    const when = funnel.within === '7d' ? 'within 7 days.' : 'in the same visit.';
    if (step.kind === 'event') {
      return { n: index + 1, why: `No human visitor sent the event ${step.pattern} after step ${index} ${when} Event names match exactly, case included.` };
    }
    const similar = detail.similar_pages.length ? ` Pages seen that start the same way: ${detail.similar_pages.join(', ')}.` : '';
    return {
      n: index + 1,
      why: `No human visitor reached a page matching ${step.pattern} after step ${index} ${when}${similar} A typo in the path is the usual reason.`,
    };
  }

  /** 16.2 末尾那句（被排除的 bot / suspect 访客）。 */
  static notCounted(detail: FunnelDetail): string | null {
    const excluded = detail.not_counted;
    if (!excluded) return null;
    return `Not counted: ${NumberFormat.int(excluded.started)} bot or suspect visitors started this funnel and ${NumberFormat.int(excluded.finished)} of them “finished” it. They’re in none of the numbers above.`;
  }

  /**
   * 16.3 的列与行：值 · ENTERED（FEW VISITS）· 每一步从上一步过来的比例（低于整体这一步的 ¾ 标红）· MADE IT。
   * 行点一下加筛选（与 11–15 同一个表格组件）。整体那一步的比例取 16.2 的计数；它还在算时不标红（没有对照）。
   */
  static breakdown(funnel: Funnel, detail: FunnelDetail, by: FunnelBy): { columns: ReportColumn[]; rows: ReportTableRow[] } {
    const head = FunnelView.BYS.find((tab) => tab.key === by)?.head ?? 'VALUE';
    const dimension = detail.dimension as FilterDimension;
    const overall = detail.steps.map((step) => step.visitors);
    const transitions = funnel.steps.slice(1).map((_, i) => i + 1);
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(140px,1.4fr)' },
      { head: 'ENTERED', kind: 'n', width: '90px', fewVisits: true },
      ...transitions.map((step) => ({
        head: `→ STEP ${step + 1}`,
        kind: 'step' as const,
        width: '100px',
        baseline: overall.length ? FunnelView.ratio(overall[step], overall[step - 1]) ?? undefined : undefined,
      })),
      { head: 'MADE IT', kind: 'step', width: '90px' },
    ];
    const rows = detail.breakdown.map((row) => {
      const label = row.value === null ? 'Unknown' : ReportLabels.value(dimension, row.value);
      const entered = row.steps[0] ?? 0;
      return {
        key: row.value ?? '∅',
        title: label,
        muted: row.value === null,
        filter: row.value === null ? undefined : ReportSearch.term(dimension, row.value),
        cells: [
          label,
          entered,
          ...transitions.map((step) => FunnelView.ratio(row.steps[step], row.steps[step - 1])),
          FunnelView.ratio(row.steps[row.steps.length - 1], entered),
        ],
      };
    });
    return { columns, rows };
  }

  private static tile(funnel: Funnel, tile: FunnelTile | undefined): FunnelTileView {
    const shape = `${funnel.steps.length} steps · ${funnel.within === '7d' ? 'within 7 days' : 'in one visit'}`;
    if (!tile || tile.computing || tile.entered === null || tile.finished === null) {
      return { funnel, shape, rate: '…', delta: { text: '…', tone: 'flat' }, of: 'Working it out…' };
    }
    const rate = FunnelView.ratio(tile.finished, tile.entered) ?? 0;
    const previous = FunnelView.ratio(tile.previous_finished ?? 0, tile.previous_entered ?? 0) ?? 0;
    return {
      funnel,
      shape,
      rate: `${(rate * 100).toFixed(1)}%`,
      // 设计稿比的是完成率（不是完成人数）：流量涨了、转化没变，不该显示成「▲」
      delta: tile.previous_entered === null ? { text: '…', tone: 'flat' } : PeriodChange.delta(rate, previous),
      of: `${NumberFormat.int(tile.finished)} of ${NumberFormat.int(tile.entered)} human visitors made it`,
    };
  }

  /** `a / b`，`b` 为 0 或缺时为 null（表格里画「—」）。 */
  private static ratio(part: number | undefined, whole: number | undefined): number | null {
    if (!whole || part === undefined) return null;
    return part / whole;
  }

  /** 一位小数的百分比；分母为 0 时 `0%`（设计稿 `pct`）。 */
  private static pct(part: number, whole: number): string {
    return whole ? `${((part / whole) * 100).toFixed(1)}%` : '0%';
  }
}
