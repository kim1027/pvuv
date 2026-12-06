import { makeAutoObservable } from 'mobx';

/**
 * 「Send again in 0:48」的倒计时（设计稿 02l / 02p）。后端同一邮箱 60 秒内只发一封（`AuthThrottle::RESEND_GAP_MS`），
 * 倒计时与它一致：时间没到点了也是白点（后端照样回「收到了」，但不会发信）。
 *
 * 页面用 `useState(() => new ResendCooldown())` 持有一个，卸载时 `stop()`。
 */
export class ResendCooldown {
  private static readonly SECONDS = 60;
  /** 还剩几秒，0 = 可以再发。 */
  left = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    makeAutoObservable<ResendCooldown, 'timer'>(this, { timer: false }, { autoBind: true });
  }

  /** 刚发了一封：开始倒数。 */
  start(): void {
    this.stop();
    this.left = ResendCooldown.SECONDS;
    this.timer = setInterval(this.tick, 1000);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** 「0:48」这种写法。 */
  get label(): string {
    const minutes = Math.floor(this.left / 60);
    const seconds = String(this.left % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  private tick(): void {
    this.left = Math.max(0, this.left - 1);
    if (this.left === 0) this.stop();
  }
}
