import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';

/** 登录类各页 `<title>` 的语言包 key（`auth.documentTitle.*`）。 */
export type AuthTitleKey = 'signIn' | 'signUp' | 'forgot' | 'reset' | 'verify' | 'oauth';

/**
 * 登录类路由（`/login`、`/signup`、`/forgot-password`、`/reset-password`、`/verify-email`、`/oauth/callback`）的 `head()`：
 * `<title>` 走语言包、一律 `noindex`。六个路由原来各写一遍同样的 meta，这里收成一处。
 * 这些页是 SPA，语言跟界面走，所以用 `AppLocale.intl()`（不是公开页的 `AppLocale.forPage`）。
 */
export class AuthDocumentTitle {
  /**
   * @param key 哪一页
   * @returns 给路由 `head()` 直接返回的 meta，如 `Sign in — Uvmeter` + `robots: noindex`
   */
  static head(key: AuthTitleKey) {
    const title = AppLocale.intl().formatMessage({ id: `auth.documentTitle.${key}` }, { brand: SiteConfig.NAME });
    return { meta: [{ title }, { name: 'robots', content: 'noindex' }] };
  }
}
