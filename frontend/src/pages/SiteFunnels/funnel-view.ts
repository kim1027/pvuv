import type { MessageDescriptor } from 'react-intl';
import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { NumberFormat } from '@/core/format/number-format';
import { AppLocale } from '@/core/locale';
import { type PeriodDelta, PeriodChange } from '@/core/report/period-change';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import { FunnelMath } from '@/core/tools/funnel-math';
import type { FunnelBy } from '@/repositories/funnels/funnels.repository';
import type { Funnel, FunnelDetail, FunnelStep, FunnelsReport, FunnelTile, FunnelWithin } from '@/repositories/funnels/schema';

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
  /** 页面还是事件；显示成 PAGE / EVENT 由组件取语言包（`funnels.kind.*`）。 */
  kind: FunnelStep['kind'];
  pattern: string;
  /** 条宽，占第 1 步的百分比（有人时至少 1%，看得见）。 */
  width: number;
  count: string;
  pct: string;
  drop: { text: string; red: boolean; went: string; time: string | null } | null;
}

/**
 * 16 页的数字与文案怎么从接口数据来（设计稿 FunnelsScreen 的 `renderVals`）。纯计算，组件只管画；改一个口径只改这里，
 * 文案在语言包 `funnels.*`（2026-12-07 i18n 第 1 期；控制台专用，取当前界面语言 `AppLocale.intl()`）。
 * 口径：每一步数的是真人访客（一个浏览器 = 一个访客），完成率 = 走完最后一步的 ÷ 走了第 1 步的，与后端同一个定义。
 */
export class FunnelView {
  /** 16.3 的页签：`label` 是页签上的字，`head` 是表格第一列的列头。 */
  static readonly BYS: ReadonlyArray<{ key: FunnelBy; label: MessageDescriptor; head: MessageDescriptor }> = [
    { key: 'channel', label: { id: 'funnels.by.channel' }, head: { id: 'funnels.by.channel.head' } },
    { key: 'device', label: { id: 'funnels.by.device' }, head: { id: 'funnels.by.device.head' } },
    { key: 'country', label: { id: 'funnels.by.country' }, head: { id: 'funnels.by.country.head' } },
  ];
  /** M5「Steps happen」的两项与各自的说明（设计稿 M5 原文）。 */
  static readonly WITHINS: ReadonlyArray<{ key: FunnelWithin; label: MessageDescriptor; hint: MessageDescriptor }> = [
    { key: 'visit', label: { id: 'funnels.within.visit' }, hint: { id: 'funnels.within.visit.hint' } },
    { key: '7d', label: { id: 'funnels.within.7d' }, hint: { id: 'funnels.within.7d.hint' } },
  ];
  /**
   * 16.2 一步之后走掉的超过这个比例，掉人那行标红（设计稿 `lost / n > 0.9`）。2026-12-07 起取 core 的 `FunnelMath.HEAVY_DROP`：
   * 工具页 T2 漏斗计算器「与 16 同一套定义」，红线只留一份。
   */
  private static readonly HEAVY_DROP = FunnelMath.HEAVY_DROP;

  static previousSpan(report: FunnelsReport): string {
    return PeriodChange.span(report.previous_from, report.previous_to);
  }

  static tiles(report: FunnelsReport): FunnelTileView[] {
    const byId = new Map(report.tiles.map((tile) => [tile.funnel_id, tile]));
    return report.funnels.map((funnel) => FunnelView.tile(funnel, byId.get(funnel.funnel_id)));
  }

  /** 「Steps within 7 days of step 1 · human visitors」/「Steps in one visit · human visitors」。 */
  static withinText(funnel: Funnel): string {
    return AppLocale.intl().formatMessage({ id: funnel.within === '7d' ? 'funnels.steps.within.7d' : 'funnels.steps.within.visit' });
  }

  static steps(funnel: Funnel, detail: FunnelDetail): FunnelStepView[] {
    const intl = AppLocale.intl();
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
        kind: step.kind,
        pattern: step.pattern,
        width: first ? Math.max(count ? 1 : 0, (count / first) * 100) : 0,
        count: NumberFormat.int(count),
        pct: i === 0 ? '100%' : FunnelView.pct(count, first),
        drop: last
          ? null
          : {
              text: intl.formatMessage({ id: 'funnels.step.left' }, { lost: NumberFormat.int(lost), pct: FunnelView.pct(lost, count) }),
              red: count > 0 && lost / count > FunnelView.HEAVY_DROP,
              went: intl.formatMessage({ id: 'funnels.step.went' }, { pct: FunnelView.pct(next ?? 0, count) }),
              time:
                next && median !== null
                  ? intl.formatMessage({ id: 'funnels.step.median' }, { time: NumberFormat.elapsed(median) })
                  : null,
            },
      };
    });
  }

  /**
   * 16b：第一个没人到达的后续步骤与原因。第 1 步就没人时不说（磁贴已是「0 of 0」，「后面没人」无从谈起；
   * 设计稿也只画了后续步骤这一种）。事件 / 页面 / 页面带相近页面各一整句（不拼半句，译文语序不同）。
   */
  static nobody(funnel: Funnel, detail: FunnelDetail): { n: number; why: string } | null {
    const counts = detail.steps.map((step) => step.visitors);
    if (!counts[0]) return null;
    const index = counts.findIndex((count, i) => i > 0 && count === 0);
    const step = funnel.steps[index];
    if (index <= 0 || !step) return null;
    const intl = AppLocale.intl();
    // ICU select 的分支名用 days / visit（`7d` 不是好写的分支名）
    const values = { pattern: step.pattern, step: index, span: funnel.within === '7d' ? 'days' : 'visit' };
    if (step.kind === 'event') return { n: index + 1, why: intl.formatMessage({ id: 'funnels.nobody.event' }, values) };
    if (!detail.similar_pages.length) return { n: index + 1, why: intl.formatMessage({ id: 'funnels.nobody.page' }, values) };
    return {
      n: index + 1,
      why: intl.formatMessage({ id: 'funnels.nobody.pageSimilar' }, { ...values, pages: detail.similar_pages.join(', ') }),
    };
  }

  /** 16.2 末尾那句（被排除的 bot / suspect 访客）。 */
  static notCounted(detail: FunnelDetail): string | null {
    const excluded = detail.not_counted;
    if (!excluded) return null;
    return AppLocale.intl().formatMessage(
      { id: 'funnels.notCounted' },
      { started: NumberFormat.int(excluded.started), finished: NumberFormat.int(excluded.finished) },
    );
  }

  /**
   * 16.3 的列与行：值 · ENTERED（FEW VISITS）· 每一步从上一步过来的比例（低于整体这一步的 ¾ 标红）· MADE IT。
   * 行点一下加筛选（与 11–15 同一个表格组件）。整体那一步的比例取 16.2 的计数；它还在算时不标红（没有对照）。
   */
  static breakdown(funnel: Funnel, detail: FunnelDetail, by: FunnelBy): { columns: ReportColumn[]; rows: ReportTableRow[] } {
    const intl = AppLocale.intl();
    const tab = FunnelView.BYS.find((item) => item.key === by);
    const head = intl.formatMessage(tab?.head ?? { id: 'funnels.col.value' });
    const dimension = detail.dimension as FilterDimension;
    const overall = detail.steps.map((step) => step.visitors);
    const transitions = funnel.steps.slice(1).map((_, i) => i + 1);
    const unknown = intl.formatMessage({ id: 'funnels.value.unknown' });
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(140px,1.4fr)' },
      { head: intl.formatMessage({ id: 'funnels.col.entered' }), kind: 'n', width: '90px', fewVisits: true },
      ...transitions.map((step) => ({
        head: intl.formatMessage({ id: 'funnels.col.toStep' }, { n: step + 1 }),
        kind: 'step' as const,
        width: '100px',
        baseline: overall.length ? FunnelView.ratio(overall[step], overall[step - 1]) ?? undefined : undefined,
      })),
      { head: intl.formatMessage({ id: 'funnels.col.madeIt' }), kind: 'step', width: '90px' },
    ];
    const rows = detail.breakdown.map((row) => {
      const label = row.value === null ? unknown : ReportLabels.value(dimension, row.value);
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
    const intl = AppLocale.intl();
    const shape = intl.formatMessage(
      { id: 'funnels.tile.shape' },
      { count: funnel.steps.length, span: funnel.within === '7d' ? 'days' : 'visit' },
    );
    if (!tile || tile.computing || tile.entered === null || tile.finished === null) {
      return { funnel, shape, rate: '…', delta: { text: '…', tone: 'flat' }, of: intl.formatMessage({ id: 'funnels.tile.computing' }) };
    }
    const rate = FunnelView.ratio(tile.finished, tile.entered) ?? 0;
    const previous = FunnelView.ratio(tile.previous_finished ?? 0, tile.previous_entered ?? 0) ?? 0;
    return {
      funnel,
      shape,
      rate: `${(rate * 100).toFixed(1)}%`,
      // 设计稿比的是完成率（不是完成人数）：流量涨了、转化没变，不该显示成「▲」
      delta: tile.previous_entered === null ? { text: '…', tone: 'flat' } : PeriodChange.delta(rate, previous),
      of: intl.formatMessage(
        { id: 'funnels.tile.of' },
        { finished: NumberFormat.int(tile.finished), entered: NumberFormat.int(tile.entered) },
      ),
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
