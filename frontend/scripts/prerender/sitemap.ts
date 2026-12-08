import { SiteUrl } from '@/core/site/site-url';
import type { CheckIssue, PrerenderRoute } from './domain';

/**
 * `dist/client/sitemap.xml`（照 museify / meme）：公开路由清单（`PrerenderRoutes.ALL`）里的每一页，地址是正式站的 canonical。
 * `public/robots.txt` 指向它。原来是 `worker.ts` 现拼的一行首页；改成构建时从同一份清单写，加页时不用再改 Worker。
 *
 * 只写 `<loc>` 和（知道的话）`<lastmod>`：Google 不看 `changefreq` / `priority`；`lastmod` 不填构建日期 ——
 * 每次发版都「全站更新」的 lastmod 会被 Google 判为不可信、整份忽略。
 *
 * **不写 hreflang（`xhtml:link`）**（2026-12-08 照 meme，用户：「就不能参照 meme 项目的 sitemap 写一下」）：
 * 语言版本只在每页 `<head>` 里声明（`PublicHead`，`SnapshotCheck` 逐页核对、跨页查双向）。Google 认 `<head>` / sitemap / HTTP 头三选一，
 * 写两处还得保证两边一致。原来（i18n 第 2 期）sitemap 也写了一份，带了 XHTML 命名空间后 Chrome 不再用 XML 树查看器，网址和日期挤成一段
 * （v0.1.3 上线后用户发现）；先试过加 CSS 样式表补救，不如照 meme 去掉这一份干净。
 */
export class Sitemap {
  private static readonly LASTMOD = /^\d{4}-\d{2}-\d{2}$/;

  static render(routes: readonly PrerenderRoute[]): string {
    const urls = routes.map((route) => {
      const lastmod = route.lastmod ? `<lastmod>${route.lastmod}</lastmod>` : '';
      return `  <url><loc>${Sitemap.escape(SiteUrl.canonical(route.path))}</loc>${lastmod}</url>`;
    });
    return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
  }

  /**
   * 写之前查一遍渲染出的 sitemap（构建检查，有 error 就整次构建失败、什么都不写）：地址不重复、lastmod 是 `YYYY-MM-DD` 且不晚于今天
   * （填了未来日期或构建日期以外的怪值，Google 会整份不信 lastmod）。
   *
   * @param xml `render` 的结果
   * @returns 发现的问题，path 一律记成 `/sitemap.xml`
   */
  static check(xml: string): CheckIssue[] {
    const issues: CheckIssue[] = [];
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const duplicates = locs.filter((loc, index) => locs.indexOf(loc) !== index);
    if (duplicates.length > 0) issues.push({ path: '/sitemap.xml', level: 'error', message: `duplicate <loc>: ${duplicates.join(', ')}` });
    const today = new Date().toISOString().slice(0, 10);
    for (const [, lastmod] of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
      if (Sitemap.LASTMOD.test(lastmod) && lastmod <= today) continue;
      issues.push({ path: '/sitemap.xml', level: 'error', message: `<lastmod>${lastmod}</lastmod> is not a YYYY-MM-DD date on or before ${today}` });
    }
    return issues;
  }

  private static escape(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
}
