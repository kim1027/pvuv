/** 用量所处的档：设计稿 10（ok）· 10a 到 80%（near，琥珀）· 10b 超过 100%（over，红）。状态色，不借判定色。 */
export type UsageLevel = 'ok' | 'near' | 'over';

/**
 * 本月用量相对套餐量的进度（侧栏套餐块与 Plan & usage 的进度条共用）。只在**有上限**时用：内测期间没有上限，界面只报数。
 *
 * 刻意没有「paused」：200% 暂停是 Phase 4 在边缘执行的事实，得由后端告诉前端「已暂停」，前端按百分比自己推断会在暂停
 * 还没实现（或已被升级解除）时说假话。
 */
export class UsageMeter {
  /** 到这个百分比转琥珀（同时也是后端发 80% 提醒的点）。 */
  private static readonly NEAR_PCT = 80;

  /**
   * @param used 本月真人 pageview
   * @param limit 套餐每月包含的量
   */
  constructor(
    readonly used: number,
    readonly limit: number,
  ) {}

  /** 整数百分比。 */
  get pct(): number {
    return this.limit > 0 ? Math.round((this.used / this.limit) * 100) : 0;
  }

  get level(): UsageLevel {
    if (this.pct >= 100) return 'over';
    return this.pct >= UsageMeter.NEAR_PCT ? 'near' : 'ok';
  }

  /** 进度条宽度（超过 100% 也只画满）。 */
  get width(): string {
    return `${Math.min(this.pct, 100)}%`;
  }
}
