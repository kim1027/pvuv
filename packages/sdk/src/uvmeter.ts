import { SdkConfig } from './config';
import { IdentityStore } from './identity';
import { SignalCollector } from './signals';
import { Tracker } from './tracker';
import { Transport } from './transport';
import type { EventProps, TrackOptions } from './wire';

/**
 * 挂在 `window.uvmeter` 上的公开 API：
 *
 * ```js
 * uvmeter.track('signup', { plan: 'free' });
 * uvmeter.track('purchase', { revenue: 29, currency: 'USD' }, { key: 'order_1042' });
 * uvmeter.identify('user_123');
 * uvmeter.reset();
 * ```
 *
 * 只暴露这三个方法，内部对象不外泄：站长代码依赖的只有这里，内部怎么改都不会破坏他们的集成。
 * 全局名 2026-12-02 随产品改名由 `humanmeter` 改为 `uvmeter`（当时 insight.js 尚未上线，没有站长在用旧名，故不保留别名）。
 */
export class Uvmeter {
  private constructor(private readonly tracker: Tracker) {}

  /** 读配置、装配、启动；配置无效时什么都不做（宿主页面不受影响）。重复引入脚本时只启动第一次。 */
  static boot(script: HTMLScriptElement | null): void {
    const host = window as unknown as { uvmeter?: Uvmeter };
    if (host.uvmeter) {
      return;
    }
    const config = SdkConfig.fromScript(script);
    if (!config) {
      return;
    }
    const tracker = new Tracker(config, new IdentityStore(), new SignalCollector(), new Transport(config.endpoint));
    host.uvmeter = new Uvmeter(tracker);
    tracker.start();
  }

  /**
   * 记一个自定义事件。
   *
   * @param name - 事件名，最长 64 字
   * @param props - 属性，只收标量
   * @param options - `{ key }`：去重键（如订单号），同名同键的事件在报表里只算一次（2026-12-07）
   */
  track(name: string, props?: EventProps, options?: TrackOptions): void {
    this.tracker.track(name, props, options);
  }

  identify(userId: string): void {
    this.tracker.identify(userId);
  }

  reset(): void {
    this.tracker.reset();
  }
}
