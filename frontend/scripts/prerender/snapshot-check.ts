import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import { ShareCard } from '@/core/site/share-card';
import { SiteUrl } from '@/core/site/site-url';
import en from '@/locales/en';
import { messages as zh } from '@/locales/zh';
import { PngSize } from '@root/scripts/og/png-size';
import { type CapturedPage, type CheckIssue, type PrerenderRoute, PrerenderSettings } from './domain';

/**
 * 预渲染出的每一页的构建检查（照 museify 的 `SnapshotCheck`，去掉了它那几条只属于它的业务检查）：有一条 error 就整个构建失败、
 * 一个文件都不写（`PostBuild`）。这是「SEO / GEO 前置」（全局 CLAUDE.md）里机械查得了的那几条；选词、意图、首段直接回答这些人工过。
 *
 * 必须有：恰好一个 `<h1>`（按路由的 `h1` 规则）、`<html lang>`、一个非空 `<title>`、一条非空 meta description、
 * canonical = `SiteUrl.canonical(path)`、og:url 同 canonical、指向 `.md` 的 alternate、robots `index, follow`、Markdown 恰好一个 `# `。
 * 不能有：登录后的入口（「Open console」：公开页是游客视角，登录态只能在浏览器接管后出现）、没有 `alt` 属性的 `<img>`、已作废的说法（{@link retracted}，`llms.txt` 的手写要点同查）。
 * 警告：meta description 超过 `PrerenderSettings.DESCRIPTION_MAX`。跨页：除首页外每页至少有一个别的公开页链进来（{@link orphans}）。
 * 2026-12-07 i18n 第 2 期加：`<html lang>` 是这一页的语言、hreflang 与 `PageLanguage.hreflangs` 逐条相同、跨页双向（{@link reciprocal}）。
 * 2026-12-08 分享卡（设计稿 W6）加：每页的 og:image / 宽高 / alt / `summary_large_image`（{@link shareCardMeta}），构建后一步另查卡片文件的真实尺寸（{@link shareCards}）。
 */
export class SnapshotCheck {
  /**
   * 登录后才有的文字（`layouts/PublicLayout/EntryLink` 的 `signedIn`）；出现在预渲染里说明有人把登录态带进了服务端渲染。
   * 每种语言一条，取自语言包（2026-12-07 i18n 第 2 期起中文页查「进入控制台」），不手抄译文。
   */
  private static readonly SIGNED_IN_MARKERS: readonly string[] = [en, zh].map((messages) => messages['shell.entry.openConsole']);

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

    // `<html lang>` 要是这一页的语言（2026-12-07 i18n 第 2 期：`/zh/…` 是 `zh-CN`，英文页仍是 `en`）
    const lang = html.match(/^\s*(?:<!DOCTYPE[^>]*>\s*)?<html\b[^>]*\blang="([^"]+)"/i)?.[1];
    const expectedLang = LocaleTags.html(PageLanguage.ofPath(route.path));
    if (lang !== expectedLang) error(`expected <html lang="${expectedLang}">, found ${lang ? `"${lang}"` : 'none'}`);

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

    issues.push(...SnapshotCheck.shareCardMeta(route.path, head));

    const robots = SnapshotCheck.tags(head, 'meta', 'name', 'robots');
    if (robots.length !== 1 || SnapshotCheck.attrOf(robots[0], 'content') !== 'index, follow') {
      error('expected one robots meta with "index, follow" (does the route head() use PublicHead.of?)');
    }

    // hreflang：与 `PageLanguage.hreflangs` 推出的那一组逐条相同（各语言含自己、`x-default`），不多不少。各页都按同一条规则写，
    // 所以 A 列了 B、B 也一定列了 A；目标页确实存在、且回指本页由 {@link reciprocal} 跨页再核一遍
    const hreflangs = SnapshotCheck.hreflangsOf(head);
    const wanted = PageLanguage.hreflangs(route.path).map(({ hreflang, path }) => `${hreflang} ${SiteUrl.canonical(path)}`);
    const missing = wanted.filter((one) => !hreflangs.includes(one));
    const extra = hreflangs.filter((one) => !wanted.includes(one));
    if (missing.length > 0 || extra.length > 0) {
      error(`hreflang links differ from PageLanguage.hreflangs: missing [${missing.join(', ')}], unexpected [${extra.join(', ')}]`);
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
   * 分享卡的 meta（设计稿 W6，2026-12-08；正式站巡检报过全部公开页没有 og:image）：og:image 是绝对地址、宽高与 `ShareCard` 一致、
   * 有替代文字；X 用大图卡且 twitter:image 与 og:image 同一张。不要求是默认那张：以后某页可以有自己的卡。
   */
  private static shareCardMeta(path: string, head: string): CheckIssue[] {
    const problems: string[] = [];
    const meta = (key: 'name' | 'property', value: string) =>
      SnapshotCheck.tags(head, 'meta', key, value).map((element) => SnapshotCheck.attrOf(element, 'content'));
    const images = meta('property', 'og:image');
    if (images.length !== 1 || !/^https:\/\//.test(images[0])) problems.push(`expected one absolute og:image, found [${images.join(', ')}]`);
    const width = meta('property', 'og:image:width')[0];
    const height = meta('property', 'og:image:height')[0];
    if (width !== String(ShareCard.WIDTH) || height !== String(ShareCard.HEIGHT)) {
      problems.push(`og:image:width / height must be ${ShareCard.WIDTH} / ${ShareCard.HEIGHT}, found ${width ?? 'none'} / ${height ?? 'none'}`);
    }
    if (!meta('property', 'og:image:alt')[0] || !meta('name', 'twitter:image:alt')[0]) problems.push('og:image:alt and twitter:image:alt must not be empty');
    if (meta('name', 'twitter:card')[0] !== 'summary_large_image') problems.push('twitter:card must be summary_large_image');
    if (meta('name', 'twitter:image')[0] !== images[0]) problems.push('twitter:image must be the same as og:image');
    return problems.map((message) => ({ path, level: 'error' as const, message: `share card: ${message}` }));
  }

  /**
   * 分享卡文件本身（构建后一步，对 `dist/client` 里随站发布的那份）：每种语言一张、真实尺寸（PNG 头）与 meta 写的 1200 × 630 一致、
   * 不超过 `ShareCard.MAX_BYTES`。图由 `bun run og:cards` 拍好入库，这里只防被换成别的尺寸或漏提交。
   * @param clientDir `dist/client` 的绝对路径
   */
  static shareCards(clientDir: string): CheckIssue[] {
    return ShareCard.languages().flatMap((language) => {
      const path = ShareCard.path(language);
      const file = join(clientDir, path);
      const error = (message: string) => [{ path, level: 'error' as const, message }];
      if (!existsSync(file)) return error('share card missing (run `bun run og:cards` and commit public/og)');
      const { width, height } = PngSize.read(file);
      if (width !== ShareCard.WIDTH || height !== ShareCard.HEIGHT) {
        return error(`share card is ${width} × ${height}, expected ${ShareCard.WIDTH} × ${ShareCard.HEIGHT}`);
      }
      const bytes = statSync(file).size;
      return bytes > ShareCard.MAX_BYTES ? error(`share card is ${bytes} bytes, over ${ShareCard.MAX_BYTES}`) : [];
    });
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

  /**
   * hreflang 双向（Google 的要求：A 指 B 而 B 不指回 A，两条都被忽略）：每页 `<head>` 里每条 hreflang 指向的页都在这次构建里，
   * 且那一页的 hreflang 也指回这一页。
   */
  static reciprocal(pages: readonly CapturedPage[]): CheckIssue[] {
    const byUrl = new Map(pages.map((page) => [SiteUrl.canonical(page.path), page]));
    return pages.flatMap((page) => {
      const self = SiteUrl.canonical(page.path);
      const head = page.html.slice(0, page.html.indexOf('</head>'));
      return SnapshotCheck.hreflangsOf(head).flatMap((entry) => {
        const target = entry.slice(entry.indexOf(' ') + 1);
        const other = byUrl.get(target);
        if (!other) return [{ path: page.path, level: 'error' as const, message: `hreflang points to ${target}, which is not a prerendered page` }];
        const back = SnapshotCheck.hreflangsOf(other.html.slice(0, other.html.indexOf('</head>'))).some((one) => one.endsWith(` ${self}`));
        return back ? [] : [{ path: page.path, level: 'error' as const, message: `hreflang points to ${target}, which does not point back` }];
      });
    });
  }

  /** `<head>` 里的 hreflang，每条写成「值 地址」。 */
  private static hreflangsOf(head: string): string[] {
    return [...head.matchAll(/<link\b[^>]*>/g)]
      .map((match) => match[0])
      .filter((element) => SnapshotCheck.attrOf(element, 'rel') === 'alternate' && SnapshotCheck.attrOf(element, 'hreflang'))
      .map((element) => `${SnapshotCheck.attrOf(element, 'hreflang')} ${SnapshotCheck.attrOf(element, 'href')}`);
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

  /**
   * `html` 里某个属性等于某值的全部 `<tag …>` 开始标签（线上巡检 `scripts/seo` 也用，读同一种 HTML 用同一种读法）。
   * @param tag 标签名，如 `meta`
   * @param key 属性名，如 `property`
   * @param value 属性值，如 `og:image`
   */
  static tags(html: string, tag: string, key: string, value: string): string[] {
    return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))]
      .map((match) => match[0])
      .filter((element) => SnapshotCheck.attrOf(element, key) === value);
  }

  /** 开始标签里某个属性的值（只解 `&amp;`；没有这个属性给空串）。线上巡检也用。 */
  static attrOf(element: string, name: string): string {
    // 属性名不分大小写（HTML 本来如此）：React 把 `hrefLang` 原样写成 `hrefLang="…"`
    const match = element.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
    return match ? match[1].replace(/&amp;/g, '&') : '';
  }
}
