import { injectable } from '@uvmeter/ioc';
import { makeAutoObservable } from 'mobx';
import type { FunnelCalcStep } from '@/core/tools/domain';
import { FunnelMath } from '@/core/tools/funnel-math';

/**
 * 公开工具页 `/conversion-funnel-calculator` 的漏斗计算器状态（页面级，有 `dispose`；设计稿 T2 `FunnelCalcCard`，2026-12-07）。
 * 只存用户敲的字；算法在 `FunnelMath`（纯算术、不发请求，什么都不出浏览器）。
 *
 * 公开页是预渲染的访客版：服务端渲染时这里永远是两行空的初始状态；改值只由用户操作触发（`set` / `fill` 只在浏览器里被调用）。
 */
@injectable()
export class FunnelCalcStore {
  /** 初始与「Clear」：两行空的（最少两步，`FunnelMath.MIN_STEPS`）。 */
  private static readonly EMPTY: readonly FunnelCalcStep[] = [
    { name: '', count: '' },
    { name: '', count: '' },
  ];

  steps: readonly FunnelCalcStep[] = FunnelCalcStore.EMPTY;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get math(): FunnelMath {
    return new FunnelMath(this.steps);
  }

  /**
   * 改一行的一个框。
   * @param index 行下标，从 0 数
   */
  set(index: number, key: keyof FunnelCalcStep, value: string): void {
    this.steps = this.steps.map((step, i) => (i === index ? { ...step, [key]: value } : step));
  }

  /** 末尾加一行空的（「+ Add step」）；八步时不加（按钮已变暗，`aria-disabled` 的按钮仍点得到）。 */
  add(): void {
    if (this.math.full) return;
    this.steps = [...this.steps, { name: '', count: '' }];
  }

  /** 删一行；只剩两行时不删（同上）。 */
  remove(index: number): void {
    if (!this.math.canRemove) return;
    this.steps = this.steps.filter((_, i) => i !== index);
  }

  /** 整组换掉：「Try an example」与正文四个漏斗的「Try these numbers in the calculator ↑」。 */
  fill(steps: readonly FunnelCalcStep[]): void {
    this.steps = steps;
  }

  clear(): void {
    this.steps = FunnelCalcStore.EMPTY;
  }

  dispose(): void {
    this.clear();
  }
}
