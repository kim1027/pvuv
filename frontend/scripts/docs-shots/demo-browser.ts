import type { Browser, BrowserContext, Page } from 'playwright-core';
import type { DocShotLang, DocShotTheme } from '@/core/docs/doc-shots';
import { LocaleTags } from '@/core/locale/locale-tags';
import { ThemeDocument } from '@/core/theme/theme-document';
import { type DemoSite, DocsShotsSettings } from '@root/scripts/docs-shots/domain';
import type { ShotText } from '@root/scripts/docs-shots/shot-text';

/**
 * 以演示账号打开本地控制台：一种主题一个浏览器上下文（会话 cookie + 主题偏好在页面脚本跑之前就位）。
 *
 * - 会话：`uvmeter_session`（`SessionCookie::NAME`），HttpOnly、localhost、路径 `/`，与后端下发的一致；前端经同源 `/api`（Vite 代理）带上它。
 * - 主题：写 `localStorage['uvmeter-theme']`（`ThemeDocument.STORAGE_KEY`，`<head>` 启动脚本首屏前读它），同时设
 *   `prefers-color-scheme`，两条路给的是同一个主题。
 * - 语言（2026-12-08 中文控制台上线）：控制台按「账号 `locale` → localStorage `uvmeter-locale` → 浏览器语言」判定（`AppLocale`）。
 *   账号那一条由入口在每种语言开拍前设好（`DemoAccount.setLocale`）；这里把后两条也给成同一种语言（`LocaleTags.STORAGE_KEY` +
 *   上下文的 `locale`）：账号语言要等 `/auth/me` 回来才知道，登录守卫与它并行先按本机的选择猜一次，三条一致就不会先闪一下别的语言。
 * - `reducedMotion: 'reduce'`：截图时不会正好截在过渡动画的半路。
 */
export class DemoBrowser {
  /** 会话 cookie 名（`crates/uvmeter-server/src/modules/auth/session_cookie.rs` 的 `SessionCookie::NAME`）。 */
  private static readonly SESSION_COOKIE = 'uvmeter_session';

  constructor(
    private readonly browser: Browser,
    private readonly site: DemoSite,
  ) {}

  /** @returns 已登录、已定好主题与语言的上下文与一个页面 */
  async open(theme: DocShotTheme, lang: DocShotLang): Promise<{ context: BrowserContext; page: Page }> {
    const context = await this.browser.newContext({
      viewport: DocsShotsSettings.VIEWPORT,
      deviceScaleFactor: DocsShotsSettings.DEVICE_SCALE,
      colorScheme: theme,
      reducedMotion: 'reduce',
      // `navigator.language(s)` 与 `Accept-Language`：英文仍是原来的 en-US，中文 zh-CN（`LocaleTags.intl`，与控制台的 react-intl locale 同一个写法）
      locale: LocaleTags.intl(lang),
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
      (entries) => {
        for (const [key, value] of entries) window.localStorage.setItem(key, value);
      },
      [
        [ThemeDocument.STORAGE_KEY, theme],
        [LocaleTags.STORAGE_KEY, lang],
      ] as const,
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

  /**
   * 关掉保存后的通知（`GlobalToast`，压在页头上方）：照用户的做法点 ✕，不等它自己消失。按通知的字认是哪一条，免得关错。
   * @param message 通知文字的语言包 key（如 `funnels.toast.added`）
   */
  static async closeToast(page: Page, text: ShotText, message: 'funnels.toast.added' | 'goals.toast.added'): Promise<void> {
    await page
      .getByRole('status')
      .filter({ hasText: text.t(message) })
      .getByRole('button', { name: text.t('common.close') })
      .click();
  }

  /** 登出（软删这次的会话），与控制台「Sign out」打的是同一个接口。 */
  static async signOut(context: BrowserContext): Promise<void> {
    await context.request.post(`${DocsShotsSettings.FRONTEND_ORIGIN}/api/auth/logout`);
  }
}
