import { SiteConfig } from '@/core/site/config';

/** Cloudflare Turnstile 浏览器 API 里用到的部分（`window.turnstile`，脚本 `api.js?render=explicit` 提供）。 */
interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Turnstile 脚本的加载（整页只加载一次，几个表单共用）。显式渲染（`render=explicit`）：由组件决定什么时候、渲染到哪。
 * 脚本加载失败（被拦截插件挡掉、断网）时 promise 回 null，表单照样能提交，后端回 02j「没通过」并给出处理办法。
 */
export class TurnstileScript {
  private static readonly SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  private static loading: Promise<TurnstileApi | null> | null = null;

  static load(): Promise<TurnstileApi | null> {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!TurnstileScript.loading) {
      TurnstileScript.loading = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = TurnstileScript.SRC;
        script.async = true;
        script.onload = () => resolve(window.turnstile ?? null);
        script.onerror = () => {
          // 失败不缓存：下次进页面再试一次
          TurnstileScript.loading = null;
          resolve(null);
        };
        document.head.appendChild(script);
      });
    }
    return TurnstileScript.loading;
  }
}

/**
 * 各表单交给 Turnstile 的 `action`（Cloudflare 面板与后端日志按它区分）：是代码值，不是界面文字，不进语言包；
 * 写成常量而不是 JSX 字面量（`no-hardcoded-jsx-text` 拦组件 `action` 属性的字面量，2026-12-07 i18n 第 1 期）。
 */
export class TurnstileAction {
  static readonly SIGN_IN = 'sign-in';
  static readonly SIGN_UP = 'sign-up';
  static readonly FORGOT = 'forgot';
}

/**
 * 一个表单的 Turnstile 令牌（2026-12-05 用户「注意接入 cloudflare 的防刷机制」，设计稿 02s）。
 *
 * 令牌一次性、5 分钟有效：每次提交前 `token()` 取当前的（还没到就等它到），提交后 `reset()` 让小部件重新签一个。
 * 小部件是「interaction-only」：几乎所有人看不见它，Cloudflare 要人确认时它才出现在按钮上方（02s），这时 `token()` 一直等到人点完。
 * 没配站点密钥、脚本加载失败、小部件报错时给空串：交给后端判（回 02j 或 02e），不在前端卡死表单。
 */
export class TurnstileHandle {
  private api: TurnstileApi | null = null;
  private widgetId: string | null = null;
  private current: string | null = null;
  private failed = false;
  /** 第几次挂载（见 `mount`）。 */
  private generation = 0;
  private waiters: Array<(token: string) => void> = [];

  /**
   * 把小部件渲染进容器（组件挂载时调）。没配站点密钥时什么都不做。
   * 等脚本加载期间组件可能已经卸载又挂上（React 开发模式会这样跑两遍 effect）：按「第几次挂载」认，过时的那次不渲染，
   * 否则一个容器里会出现两个小部件。
   */
  async mount(container: HTMLElement, action: string, theme: 'light' | 'dark'): Promise<void> {
    const generation = ++this.generation;
    if (!SiteConfig.TURNSTILE_SITE_KEY) {
      this.fail();
      return;
    }
    const api = await TurnstileScript.load();
    if (generation !== this.generation) return;
    if (!api || !container.isConnected) {
      this.fail();
      return;
    }
    this.api = api;
    this.widgetId = api.render(container, {
      sitekey: SiteConfig.TURNSTILE_SITE_KEY,
      // 后端日志与 Cloudflare 面板按它区分是哪个表单（只许字母数字、- 和 _）
      action,
      theme,
      appearance: 'interaction-only',
      callback: (token: string) => this.receive(token),
      'expired-callback': () => {
        this.current = null;
      },
      'error-callback': () => {
        this.fail();
        // 返回 true 表示已处理，Cloudflare 不再往控制台抛错
        return true;
      },
      'unsupported-callback': () => this.fail(),
    });
  }

  /** 组件卸载时调。 */
  unmount(): void {
    this.generation += 1;
    if (this.api && this.widgetId) this.api.remove(this.widgetId);
    this.api = null;
    this.widgetId = null;
    this.current = null;
    this.flush('');
  }

  /** 当前可用的令牌；还没签好就等。 */
  token(): Promise<string> {
    if (this.failed) return Promise.resolve('');
    if (this.current) return Promise.resolve(this.current);
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  /** 用掉了（提交过一次）：重新签一个。 */
  reset(): void {
    this.current = null;
    // 没有小部件（没配密钥、脚本没加载上）时保持「失败」：否则下一次 `token()` 会一直等一个不会来的令牌
    if (!this.api || !this.widgetId) return;
    this.failed = false;
    this.api.reset(this.widgetId);
  }

  private receive(token: string): void {
    this.current = token;
    this.failed = false;
    this.flush(token);
  }

  private fail(): void {
    this.failed = true;
    this.flush('');
  }

  private flush(token: string): void {
    const waiters = this.waiters;
    this.waiters = [];
    for (const resolve of waiters) resolve(token);
  }
}
