import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteUrl } from '@/core/site/site-url';
import type { CheckIssue, PrerenderRoute } from './domain';

/**
 * `dist/client/sitemap.xml`（照 museify）：公开路由清单（`PrerenderRoutes.ALL`）里的每一页，地址是正式站的 canonical。
 * `public/robots.txt` 指向它。原来是 `worker.ts` 现拼的一行首页；改成构建时从同一份清单写，加页时不用再改 Worker。
 *
 * 只写 `<loc>` 和（知道的话）`<lastmod>`：Google 不看 `changefreq` / `priority`；`lastmod` 不填构建日期 ——
 * 每次发版都「全站更新」的 lastmod 会被 Google 判为不可信、整份忽略。
 *
 * 各语言版本（2026-12-07 i18n 第 2 期）：每条 `<url>` 带上这一页全部的 `xhtml:link rel="alternate"`（与页面 `<head>` 同一份，
 * `PageLanguage.hreflangs`；Google 要求每种语言的那条都列齐、含自己）。只有一种语言已发布时不写，`<urlset>` 也不声明 xhtml 命名空间。
 *
 * 浏览器里的排版（2026-12-08）：带了 `xhtml:link` 之后 Chrome 不再用 XML 树查看器，网址和日期挤成一段（v0.1.3 上线后用户发现）。
 * 第二行引用 `public/sitemap.css` 给人看；搜索引擎忽略样式表。用 CSS 不用 XSL 的理由见那个文件的开头。
 */
export class Sitemap {
  private static readonly XHTML_NS = 'http://www.w3.org/1999/xhtml';

  /** 浏览器排版用的样式表，`public/` 里的静态文件（vite 原样拷进产物）。 */
  private static readonly STYLESHEET = '/sitemap.css';

  private static readonly LASTMOD = /^\d{4}-\d{2}-\d{2}$/;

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
    const stylesheet = `<?xml-stylesheet type="text/css" href="${Sitemap.STYLESHEET}"?>`;
    return ['<?xml version="1.0" encoding="UTF-8"?>', stylesheet, urlset, ...urls, '</urlset>', ''].join('\n');
  }

  /**
   * 写之前查一遍渲染出的 sitemap（构建检查，有 error 就整次构建失败、什么都不写）。这几条都是线上出过、或人工核对时容易漏的：
   * 样式表文件在不在产物里（没有它浏览器里又挤成一段）、地址不重复、每条 hreflang 指向的地址自己也在 sitemap 里
   * （Google 要求互相引用的页都可收录）、lastmod 是 `YYYY-MM-DD` 且不晚于今天。
   *
   * @param xml `render` 的结果
   * @param clientDir 产物目录 `dist/client`
   * @returns 发现的问题，path 一律记成 `/sitemap.xml`
   */
  static check(xml: string, clientDir: string): CheckIssue[] {
    const issues: CheckIssue[] = [];
    const error = (message: string): void => {
      issues.push({ path: '/sitemap.xml', level: 'error', message });
    };
    if (!existsSync(join(clientDir, Sitemap.STYLESHEET))) {
      error(`stylesheet ${Sitemap.STYLESHEET} is missing from the build (public/${Sitemap.STYLESHEET.slice(1)})`);
    }
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const unique = new Set(locs);
    if (unique.size !== locs.length) error(`duplicate <loc>: ${locs.filter((loc, index) => locs.indexOf(loc) !== index).join(', ')}`);
    for (const [, href] of xml.matchAll(/<xhtml:link [^>]*href="([^"]+)"/g)) {
      if (!unique.has(href)) error(`hreflang alternate ${href} is not a <loc> in the sitemap`);
    }
    const today = new Date().toISOString().slice(0, 10);
    for (const [, lastmod] of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
      if (!Sitemap.LASTMOD.test(lastmod) || lastmod > today) error(`<lastmod>${lastmod}</lastmod> is not a YYYY-MM-DD date on or before ${today}`);
    }
    return issues;
  }

  private static escape(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
}
