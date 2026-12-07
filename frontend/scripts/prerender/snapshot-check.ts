import { SiteUrl } from '@/core/site/site-url';
import { type CapturedPage, type CheckIssue, type PrerenderRoute, PrerenderSettings } from './domain';

/**
 * 预渲染出的每一页的构建检查（照 museify 的 `SnapshotCheck`，去掉了它那几条只属于它的业务检查）：有一条 error 就整个构建失败、
 * 一个文件都不写（`PostBuild`）。这是「SEO / GEO 前置」（全局 CLAUDE.md）里机械查得了的那几条；选词、意图、首段直接回答这些人工过。
 *
 * 必须有：恰好一个 `<h1>`（按路由的 `h1` 规则）、`<html lang>`、一个非空 `<title>`、一条非空 meta description、
 * canonical = `SiteUrl.canonical(path)`、og:url 同 canonical、指向 `.md` 的 alternate、robots `index, follow`、Markdown 恰好一个 `# `。
 * 不能有：登录后的入口（「Open console」：公开页是游客视角，登录态只能在浏览器接管后出现）、没有 `alt` 属性的 `<img>`、已作废的说法（{@link retracted}，`llms.txt` 的手写要点同查）。
 * 警告：meta description 超过 `PrerenderSettings.DESCRIPTION_MAX`。跨页：除首页外每页至少有一个别的公开页链进来（{@link orphans}）。
 */
export class SnapshotCheck {
  /** 登录后才有的文字（`pages/Home/sections/EntryLink` 的 `signedIn`）；出现在预渲染里说明有人把登录态带进了服务端渲染。 */
  private static readonly SIGNED_IN_MARKERS: readonly string[] = ['Open console'];

  /**
   * 已经作废、任何公开产物（页面 Markdown、`llms.txt` 的要点）里都不能再出现的说法，及其出处。
   * 为什么做成机械检查：2026-12-03 定了不做自托管（`docs/product.md`），首页当天改了，`llms.txt` 手写的要点却一直留着
   * 「Self-hosted: runs on your own Cloudflare account」到 2026-12-07 才被发现——人工对照漏得掉。
   */
  private static readonly RETRACTED: ReadonlyArray<readonly [RegExp, string]> = [
    [/self[- ]?host/i, 'self-hosting is not offered (docs/product.md, 2026-12-03)'],
    [/your own Cloudflare account/i, 'Uvmeter does not run on the customer’s Cloudflare account (docs/product.md, 2026-12-03)'],
    // 2026-12-07 用户「AdSense 先不提，等我们把功能上了」（`docs/product.md`）：广告防护上线前公开页与 llms.txt 都不提。
    // 这一条是「暂不提」而不是「永远作废」：广告防护上线、出了新设计稿时删掉它
    [/adsense|ad guard/i, 'AdSense / the ad guard are not mentioned until the feature ships (docs/product.md, 2026-12-07)'],
  ];

  /**
   * `text` 里有没有作废的说法；页面与 `llms.txt` 共用。
   * @param path 报错时标出的位置（页面路径，或 `/llms.txt`）
   * @param text 要查的纯文本 / Markdown
   */
  static retracted(path: string, text: string): CheckIssue[] {
    return SnapshotCheck.RETRACTED.filter(([pattern]) => pattern.test(text)).map(([pattern, why]) => ({
      path,
      level: 'error' as const,
      message: `retracted claim ${pattern}: ${why}`,
    }));
  }

  static run(route: PrerenderRoute, page: CapturedPage): CheckIssue[] {
    const issues: CheckIssue[] = [];
    const error = (message: string) => issues.push({ path: route.path, level: 'error', message });
    const { html } = page;
    const headEnd = html.indexOf('</head>');
    const head = html.slice(0, headEnd);
    const body = html.slice(headEnd);

    const h1 = SnapshotCheck.count(body, /<h1\b/g);
    if (h1 !== 1) {
      issues.push({ path: route.path, level: route.h1 === 'required' ? 'error' : 'warn', message: `expected exactly one <h1>, found ${h1}` });
    }

    if (!/^\s*(<!DOCTYPE[^>]*>\s*)?<html\b[^>]*\blang="[^"]+"/i.test(html)) error('expected <html lang="…">');

    const titles = SnapshotCheck.count(head, /<title\b/g);
    if (titles !== 1 || !page.title.trim()) error(`expected one non-empty <title> in <head>, found ${titles}`);

    const descriptions = SnapshotCheck.tags(head, 'meta', 'name', 'description');
    if (descriptions.length !== 1 || !SnapshotCheck.attrOf(descriptions[0], 'content')) {
      error(`expected one non-empty meta description, found ${descriptions.length}`);
    }

    const expected = SiteUrl.canonical(route.path);
    const canonicals = SnapshotCheck.tags(head, 'link', 'rel', 'canonical');
    if (canonicals.length !== 1) error(`expected one canonical link, found ${canonicals.length}`);
    else if (SnapshotCheck.attrOf(canonicals[0], 'href') !== expected) {
      error(`canonical is ${SnapshotCheck.attrOf(canonicals[0], 'href')}, expected ${expected}`);
    }

    const ogUrl = SnapshotCheck.tags(head, 'meta', 'property', 'og:url')[0];
    if (!ogUrl || SnapshotCheck.attrOf(ogUrl, 'content') !== expected) error(`og:url must be ${expected}`);

    const markdownUrl = SiteUrl.markdown(route.path);
    const alternates = SnapshotCheck.tags(head, 'link', 'type', 'text/markdown');
    if (alternates.length !== 1 || SnapshotCheck.attrOf(alternates[0], 'href') !== markdownUrl) {
      error(`expected one <link rel="alternate" type="text/markdown" href="${markdownUrl}">`);
    }
    const markdownH1 = SnapshotCheck.count(page.markdown, /^# /gm);
    if (markdownH1 !== 1) error(`the Markdown version should have exactly one "# " heading, found ${markdownH1}`);

    const robots = SnapshotCheck.tags(head, 'meta', 'name', 'robots');
    if (robots.length !== 1 || SnapshotCheck.attrOf(robots[0], 'content') !== 'index, follow') {
      error('expected one robots meta with "index, follow" (does the route head() use PublicHead.of?)');
    }

    for (const marker of SnapshotCheck.SIGNED_IN_MARKERS) {
      if (body.includes(marker)) error(`the HTML contains signed-in markup ("${marker}")`);
    }
    issues.push(...SnapshotCheck.retracted(route.path, page.markdown));
    // 没有 alt 的图：读屏、图片搜索、转出的 Markdown 都读不到它。装饰图写 `alt=""`（有意的「不用读」），不算缺
    const noAlt = SnapshotCheck.count(body, /<img\b(?![^>]*\salt=)[^>]*>/g);
    if (noAlt > 0) error(`${noAlt} <img> without an alt attribute (decorative images use alt="")`);
    if (page.description.length > PrerenderSettings.DESCRIPTION_MAX) {
      issues.push({
        path: route.path,
        level: 'warn',
        message: `meta description is ${page.description.length} characters (search results cut at about ${PrerenderSettings.DESCRIPTION_MAX})`,
      });
    }
    return issues;
  }

  /**
   * 孤儿页：除首页外，没有任何**别的**公开页链到它（站内链接、页头页脚都算；sitemap 不算）。
   * 只靠 sitemap 才找得到的页，爬虫给的权重低，AI 搜索顺着链接读也读不到。
   */
  static orphans(pages: readonly CapturedPage[]): CheckIssue[] {
    return pages
      .filter((page) => page.path !== '/')
      .filter((page) => !pages.some((other) => other !== page && SnapshotCheck.linksTo(other.html, page.path)))
      .map((page) => ({
        path: page.path,
        level: 'error' as const,
        message: 'no other public page links here (add it to the header / footer / a related page)',
      }));
  }

  /** `html` 里有没有指向 `path` 的链接（站内相对或正式站绝对地址；允许带查询串或锚点）。 */
  private static linksTo(html: string, path: string): boolean {
    const target = `(?:${SnapshotCheck.escape(SiteUrl.canonical(path))}|${SnapshotCheck.escape(path)})`;
    return new RegExp(`\\shref="${target}(?:[?#][^"]*)?"`).test(html);
  }

  private static escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private static count(html: string, pattern: RegExp): number {
    return [...html.matchAll(pattern)].length;
  }

  private static tags(html: string, tag: string, key: string, value: string): string[] {
    return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))]
      .map((match) => match[0])
      .filter((element) => SnapshotCheck.attrOf(element, key) === value);
  }

  private static attrOf(element: string, name: string): string {
    const match = element.match(new RegExp(`\\s${name}="([^"]*)"`));
    return match ? match[1].replace(/&amp;/g, '&') : '';
  }
}
