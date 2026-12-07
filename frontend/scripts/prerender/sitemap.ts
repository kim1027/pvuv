import { PageLanguage } from '@/core/locale/page-language';
import { SiteUrl } from '@/core/site/site-url';
import type { PrerenderRoute } from './domain';

/**
 * `dist/client/sitemap.xml`（照 museify）：公开路由清单（`PrerenderRoutes.ALL`）里的每一页，地址是正式站的 canonical。
 * `public/robots.txt` 指向它。原来是 `worker.ts` 现拼的一行首页；改成构建时从同一份清单写，加页时不用再改 Worker。
 *
 * 只写 `<loc>` 和（知道的话）`<lastmod>`：Google 不看 `changefreq` / `priority`；`lastmod` 不填构建日期 ——
 * 每次发版都「全站更新」的 lastmod 会被 Google 判为不可信、整份忽略。
 *
 * 各语言版本（2026-12-07 i18n 第 2 期）：每条 `<url>` 带上这一页全部的 `xhtml:link rel="alternate"`（与页面 `<head>` 同一份，
 * `PageLanguage.hreflangs`；Google 要求每种语言的那条都列齐、含自己）。只有一种语言已发布时不写，`<urlset>` 也不声明 xhtml 命名空间。
 */
export class Sitemap {
  private static readonly XHTML_NS = 'http://www.w3.org/1999/xhtml';

  static render(routes: readonly PrerenderRoute[]): string {
    const urls = routes.map((route) => {
      const lastmod = route.lastmod ? `<lastmod>${route.lastmod}</lastmod>` : '';
      const alternates = PageLanguage.hreflangs(route.path)
        .map(({ hreflang, path }) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${Sitemap.escape(SiteUrl.canonical(path))}"/>`)
        .join('');
      return `  <url><loc>${Sitemap.escape(SiteUrl.canonical(route.path))}</loc>${lastmod}${alternates}</url>`;
    });
    const multilingual = routes.some((route) => PageLanguage.hreflangs(route.path).length > 0);
    const urlset = multilingual
      ? `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="${Sitemap.XHTML_NS}">`
      : '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    return ['<?xml version="1.0" encoding="UTF-8"?>', urlset, ...urls, '</urlset>', ''].join('\n');
  }

  private static escape(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
}
