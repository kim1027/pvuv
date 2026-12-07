import type { MessageDescriptor } from 'react-intl';
import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';
import { type SitePageKey, SitePages } from '@/core/site/site-pages';

/**
 * 控制台各页的 `<title>`：「页名 — Uvmeter」（语言包 `console.documentTitle`）。控制台路由的 `head()` 都从这里取，不各拼一遍。
 * 控制台是 SPA、语言跟界面走，所以用 `AppLocale.intl()`（不是公开页的 `AppLocale.forPage`）。
 */
export class ConsoleDocumentTitle {
  /**
   * @param page 页名的语言包 key
   * @returns 如 `Plan & usage — Uvmeter`
   */
  static of(page: MessageDescriptor): string {
    const intl = AppLocale.intl();
    return intl.formatMessage({ id: 'console.documentTitle' }, { page: intl.formatMessage(page), brand: SiteConfig.NAME });
  }

  /**
   * 站点下的一页：页名与侧栏、面包屑同一个（`SitePages`）。
   * @param key 站点页面
   */
  static ofSitePage(key: SitePageKey): string {
    return ConsoleDocumentTitle.of(SitePages.of(key).label);
  }
}
