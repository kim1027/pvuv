import { injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { CrawlerCheck } from '@/core/tools/crawler-check';
import type { CrawlerCheckOutcome } from '@/core/tools/domain';

/** 检查器（wasm）的加载状态：没开始 · 在加载 · 好了 · 失败（网络或浏览器不支持 WebAssembly）。 */
type CheckerState = 'idle' | 'loading' | 'ready' | 'failed';

/**
 * 公开工具页 `/crawler-user-agents` 的爬虫检查器状态（页面级，有 `dispose`；设计稿 T4 `CrawlerCheckCard`，2026-12-07）。
 *
 * 判定在浏览器里跑 core 编成的 wasm（`CrawlerCheck`，名单只有 core 一份），什么都不发给后端。页面挂上后 `load()` 先把 wasm 拉下来，
 * 用户粘贴时就能当场出结果；结果是输入的纯函数（`outcome`，MobX 缓存，同一段输入不重复判）。
 *
 * 公开页是预渲染的访客版：服务端渲染时这里永远是空输入、不加载 wasm（`load` 只在浏览器的 `useEffect` 里调）。
 * 正文五个示例的「Check this user agent ↑」与卡片里的一键示例都走 `fill`，所以放在 store 里而不是卡片的局部状态。
 */
@injectable()
export class CrawlerCheckStore {
  /** 输入框里的原文（未去空白、未去 `User-Agent:`，整理在 `CrawlerCheck.check` 里做）。 */
  input = '';
  checker: CheckerState = 'idle';
  private instance: CrawlerCheck | null = null;

  constructor() {
    makeAutoObservable<CrawlerCheckStore, 'instance'>(this, { instance: false }, { autoBind: true });
  }

  /** 输入是不是空的（去掉首尾空白后）：空着时结果区显示等待说明、「Copy result」变暗。 */
  get blank(): boolean {
    return this.input.trim() === '';
  }

  /** 这段输入的判定；空输入、或 wasm 还没好时为 null。 */
  get outcome(): CrawlerCheckOutcome | null {
    if (this.blank || this.checker !== 'ready' || !this.instance) return null;
    return this.instance.check(this.input);
  }

  /** 加载 wasm。重复调用无害（`CrawlerCheck.load` 本身只加载一次）；失败后再调会重试。 */
  async load(): Promise<void> {
    if (this.checker === 'ready' || this.checker === 'loading') return;
    this.checker = 'loading';
    try {
      const instance = await CrawlerCheck.load();
      runInAction(() => {
        this.instance = instance;
        this.checker = 'ready';
      });
    } catch {
      runInAction(() => {
        this.checker = 'failed';
      });
    }
  }

  set(input: string): void {
    this.input = input;
  }

  /** 整段换掉：一键示例、正文示例的「Check this user agent ↑」。 */
  fill(userAgent: string): void {
    this.input = userAgent;
  }

  /** 「Use my browser’s user agent」：只在浏览器里会被点到。不叫 `useBrowser`：`use` 开头会被当成 React hook 去查调用位置。 */
  fillFromBrowser(): void {
    this.input = navigator.userAgent;
  }

  clear(): void {
    this.input = '';
  }

  /** 离开页面时清掉输入；已加载的 wasm 留着（同一页面再进来不用重新下载，`CrawlerCheck` 里缓存着）。 */
  dispose(): void {
    this.input = '';
  }
}
