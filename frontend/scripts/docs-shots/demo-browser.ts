import type { Browser, BrowserContext, Page } from 'playwright-core';
import type { DocShotLang, DocShotTheme } from '@/core/docs/doc-shots';
import { ThemeDocument } from '@/core/theme/theme-document';
import { type DemoSite, DocsShotsSettings } from './domain';

/**
 * 以演示账号打开本地控制台：一种主题一个浏览器上下文（会话 cookie + 主题偏好在页面脚本跑之前就位）。
 *
 * - 会话：`uvmeter_session`（`SessionCookie::NAME`），HttpOnly、localhost、路径 `/`，与后端下发的一致；前端经同源 `/api`（Vite 代理）带上它。
 * - 主题：写 `localStorage['uvmeter-theme']`（`ThemeDocument.STORAGE_KEY`，`<head>` 启动脚本首屏前读它），同时设
 *   `prefers-color-scheme`，两条路给的是同一个主题。
 * - 语言：控制台目前只有英文。中文控制台上线后在这里按 `lang` 切控制台语言（照那时的语言开关：存储键或地址），再给 `LANGS` 加 `zh`。
 * - `reducedMotion: 'reduce'`：截图时不会正好截在过渡动画的半路。
 */
export class DemoBrowser {
  /** 会话 cookie 名（`crates/uvmeter-server/src/modules/auth/session_cookie.rs` 的 `SessionCookie::NAME`）。 */
  private static readonly SESSION_COOKIE = 'uvmeter_session';

  constructor(
    private readonly browser: Browser,
    private readonly site: DemoSite,
  ) {}

  /** @returns 已登录、已定好主题的上下文与一个页面 */
  async open(theme: DocShotTheme, _lang: DocShotLang): Promise<{ context: BrowserContext; page: Page }> {
    const context = await this.browser.newContext({
      viewport: DocsShotsSettings.VIEWPORT,
      deviceScaleFactor: DocsShotsSettings.DEVICE_SCALE,
      colorScheme: theme,
      reducedMotion: 'reduce',
      locale: 'en-US',
      timezoneId: 'UTC',
    });
    await context.addCookies([
      {
        name: DemoBrowser.SESSION_COOKIE,
        value: this.site.sessionToken,
        domain: new URL(DocsShotsSettings.FRONTEND_ORIGIN).hostname,
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);
    await context.addInitScript(
      ({ key, value }) => {
        window.localStorage.setItem(key, value);
      },
      { key: ThemeDocument.STORAGE_KEY, value: theme },
    );
    return { context, page: await context.newPage() };
  }

  /**
   * 等页面静下来：网络空闲、字体就绪、没有骨架（`aria-busy`）与「计算中」（16c 的 `role="status"` 卡）。
   */
  static async settle(page: Page): Promise<void> {
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.locator('[aria-busy="true"]').first().waitFor({ state: 'detached', timeout: 30_000 });
    await page.locator('[data-screen-label="16c Computing"]').first().waitFor({ state: 'detached', timeout: 60_000 });
    await page.waitForLoadState('networkidle');
  }

  /** 登出（软删这次的会话），与控制台「Sign out」打的是同一个接口。 */
  static async signOut(context: BrowserContext): Promise<void> {
    await context.request.post(`${DocsShotsSettings.FRONTEND_ORIGIN}/api/auth/logout`);
  }
}
