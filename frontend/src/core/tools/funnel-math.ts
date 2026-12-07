import { CountInput } from '@/core/tools/count-input';
import type {
  CountParse,
  FunnelCalcResult,
  FunnelCalcStep,
  FunnelCalcStepResult,
  FunnelCalcTransition,
  FunnelRowIssue,
  FunnelWait,
} from '@/core/tools/domain';

/**
 * 漏斗计算器的算法（工具页 T2 `/conversion-funnel-calculator`，设计稿 `FunnelCalcCard`，版本 `1796634678-b5fd`）：
 * 2–8 步、每步的人数 → 每一步占第 1 步多少、每两步之间走了多少（人数 · 流失率）与继续了多少、整体转化，标出流失最多的一段。
 * 纯前端算术，不发请求。只出数，不出字：文案与格式在页面（`pages/ToolFunnelCalculator`）。
 *
 * **口径与 16 Funnels 同一套定义**（`pages/SiteFunnels/funnel-view.ts` 的 `FunnelView.steps`；设计稿文件头逐条对过）：
 * 占第 1 步 = 这一步 ÷ 第 1 步；流失 = 这一步 − 下一步；流失率 = 流失 ÷ 这一步；继续 = 下一步 ÷ 这一步；整体 = 最后一步 ÷ 第 1 步；
 * 流失率超过 90% 标红（{@link FunnelMath.HEAVY_DROP}，16 页读的就是这个常量）。步数上下限 = 源站 `FunnelSteps::MIN / MAX`
 * （`crates/uvmeter-server/src/modules/funnel/domain.rs`）。
 *
 * 与 16 不同的两处（设计稿定的）：某一步是 0 人时，它后面的比例 16 写 0%，这里给 null（画「—」，「0 人里 0% 继续」不是事实）；
 * 后一步比前一步多时照填的算（继续率 > 100%），16 里不会出现（每一步只数做过上一步的人）。
 */
export class FunnelMath {
  /** 最少两步（`FunnelSteps::MIN`）。 */
  static readonly MIN_STEPS = 2;
  /** 最多八步（`FunnelSteps::MAX`；设计稿 T2d「Uvmeter funnels stop there too」）。 */
  static readonly MAX_STEPS = 8;
  /** 一段的流失率超过它就标红（设计稿 16 `lost / n > 0.9`；16 Funnels 的 `FunnelView` 也读这里，两处同一条线）。 */
  static readonly HEAVY_DROP = 0.9;

  private readonly parsed: readonly CountParse[];
  /** 真正参与计算的行数：末尾的空行不算（设计稿：加一行空步骤不会让结果消失）。 */
  private readonly used: number;

  /** @param steps 计算器里的各行（含末尾的空行） */
  constructor(private readonly steps: readonly FunnelCalcStep[]) {
    this.parsed = steps.map((step) => CountInput.parse(step.count));
    let last = this.parsed.length;
    while (last > 0 && this.parsed[last - 1].kind === 'blank') last -= 1;
    this.used = last;
  }

  /** 已经八步了：「+ Add step」变暗（T2d）。 */
  get full(): boolean {
    return this.steps.length >= FunnelMath.MAX_STEPS;
  }

  /** 还能删一行：少于两行时删除按钮变暗。 */
  get canRemove(): boolean {
    return this.steps.length > FunnelMath.MIN_STEPS;
  }

  /**
   * 第 `index` 行的就地提示：红字（不是整数 · 超过上限 · 第 1 步是 0）优先；否则比上一步多时给琥珀色。末尾空行之后的行不比。
   * @param index 行下标，从 0 数
   */
  issue(index: number): FunnelRowIssue | null {
    const current = this.parsed[index];
    if (!current) return null;
    if (current.kind === 'format' || current.kind === 'too_big') return { kind: current.kind };
    if (current.kind !== 'ok') return null;
    if (index === 0 && current.value === 0) return { kind: 'zero_start' };
    const previous = this.parsed[index - 1];
    if (index >= this.used || previous?.kind !== 'ok' || current.value <= previous.value) return null;
    // 第 1 步是 0 时它自己已经标红（T2e），第 2 步不再叠一条「比上一步多」：一定比 0 多，这条提示只是噪音
    if (index === 1 && previous.value === 0) return null;
    return { kind: 'grew', count: current.value, previous: previous.value };
  }

  /** 结果还出不来的原因；能算时为 null。判的顺序照设计稿 `waitText`。 */
  get wait(): FunnelWait | null {
    const used = this.parsed.slice(0, this.used);
    if (used.length === 0) return { kind: 'empty' };
    const broken = used.findIndex((p) => p.kind === 'format' || p.kind === 'too_big');
    if (broken >= 0) return { kind: 'fix', step: broken + 1 };
    const blank = used.findIndex((p) => p.kind === 'blank');
    if (blank >= 0) return { kind: 'gap', step: blank + 1 };
    if (used.length < FunnelMath.MIN_STEPS) return { kind: 'one_step' };
    if (this.counts[0] === 0) return { kind: 'zero_start' };
    return null;
  }

  /** 算好的结果；{@link wait} 不为 null 时为 null。 */
  get result(): FunnelCalcResult | null {
    if (this.wait) return null;
    const counts = this.counts;
    const first = counts[0];
    const biggest = FunnelMath.biggestDrop(counts);
    const steps = counts.map(
      (count, i): FunnelCalcStepResult => ({
        count,
        of_first: count / first,
        next: i < counts.length - 1 ? FunnelMath.transition(count, counts[i + 1], i === biggest) : null,
      }),
    );
    return { steps, overall: counts[counts.length - 1] / first, biggest };
  }

  /** 参与计算的各步人数（只在没有空行与红字时有意义）。 */
  private get counts(): number[] {
    return this.parsed.slice(0, this.used).map((p) => (p.kind === 'ok' ? p.value : 0));
  }

  /**
   * 流失率最高的那一段（设计稿：并列取前面的；变多的那一段不算流失；这一步没人的那一段没有流失率，不参与）。
   * @returns 段的起点下标；没有可比的为 null
   */
  private static biggestDrop(counts: readonly number[]): number | null {
    let biggest: number | null = null;
    let rate = -1;
    for (let i = 0; i < counts.length - 1; i += 1) {
      const count = counts[i];
      const next = counts[i + 1];
      if (!count || next > count) continue;
      const drop = (count - next) / count;
      if (drop <= rate) continue;
      rate = drop;
      biggest = i;
    }
    return biggest;
  }

  private static transition(count: number, next: number, biggest: boolean): FunnelCalcTransition {
    const lost = count - next;
    const grew = next > count;
    const drop_rate = count ? lost / count : null;
    return {
      lost,
      grew,
      drop_rate,
      went_on: count ? next / count : null,
      heavy: !grew && drop_rate !== null && drop_rate > FunnelMath.HEAVY_DROP,
      biggest,
    };
  }
}
