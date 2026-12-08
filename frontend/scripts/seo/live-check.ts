import type { CapturedPage, CheckIssue, PrerenderRoute } from '@root/scripts/prerender/domain';
import { PrerenderRoutes } from '@root/scripts/prerender/routes';
import { SnapshotCheck } from '@root/scripts/prerender/snapshot-check';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteDomain } from '@/core/site/domain';
import { SiteUrl } from '@/core/site/site-url';
import type { LengthRange, LiveResponse } from './domain';
import { KeywordCheck } from './keyword-check';
import { KeywordPlan } from './keyword-plan';
import { PageText } from './page-text';

/**
 * `bun run seo:live [--origin https://uvmeter.ai]`：线上站的 SEO 巡检，**发版后跑**（`docs/standards/seo-geo.md`「验收」）。
 * 照 meme 的 `scripts/seo/live-check.ts` 移植（2026-12-08），行为照抄、组织方式按本仓：
 *
 * - 只发公开页的 GET：sitemap 里的每个地址、它的 `.md`、它带尾斜杠的写法，加 robots.txt / llms.txt / llms-full.txt。
 *   **不登录、不碰接口**，不跟随跳转（跳转本身就是要查的）。一次约 90 个请求，请求之间隔 {@link GAP_MS}。
 * - 构建检查（`SnapshotCheck`）管「发出去之前对不对」，这里管「发出去之后还对不对」（Worker、DNS、Cloudflare 规则改了也能发现）。
 *
 * 每页查（level 是 error，除非注明 warn）：
 *
 * 1. meme 那几项：直接回 200（不跳转）、没有 `X-Robots-Tag: noindex`、`.md` 回 200；
 * 2. **构建检查原样再跑一遍**（`SnapshotCheck.run` / `reciprocal` / `orphans`）：恰好一个 H1、`<html lang>`、title、description、
 *    canonical = sitemap 里的地址、og:url、robots `index, follow`、`.md` alternate、hreflang 四条且跨页双向、img alt、作废说法、孤儿页；
 * 3. 本仓加的：og:title / og:description / og:image / twitter:card 齐全；JSON-LD 能解析、含选词计划里写的类型；
 *    title / description 长度在建议范围里（warn，{@link LENGTHS}）；`.md` 与爬虫文件的响应头；带尾斜杠的地址 301 到不带的、查询串带着；
 * 4. **选词核对**（`KeywordCheck`，计划在 `keyword-plan.ts`）：计划里的每个词在要求的位置都出现了。
 *
 * 有 error 退出码 1。查不了的（还在不在索引里、标题有没有被 Google 改写）只有 Search Console 知道。
 *
 * 与 meme 的出入：
 * - meme 自己用正则查 title / H1 / canonical / robots，这里改为直接跑 `SnapshotCheck`：同一条规则只写一处，`PublicHead` 改了写法两边一起跟着变。
 *   代价是 robots 必须逐字是 `index, follow`（meme 只看开头，为的是它发版前后线上有过两种写法；本仓一直只有一种）。
 * - meme 读 `.md` 的地址取页面里的 alternate 链接，这里按 `SiteUrl.markdownPath` 算：alternate 写得对不对由 `SnapshotCheck` 单独查，
 *   两件事分开报，不会一个错连带另一个查不了。
 * - meme 的类型（`LivePageResult`）是每页一串问题字符串，这里沿用构建检查的 `CheckIssue`（带 error / warn），长度这类建议项只警告、不让退出码变红。
 * - meme 没有第 3、4 两项。
 */
class LiveCheck {
  /** 请求间隔：对自己的站也别一口气打满（照 meme）。 */
  private static readonly GAP_MS = 200;
  private static readonly TIMEOUT_MS = 15_000;
  private static readonly USER_AGENT = 'uvmeter-seo-live-check';

  /** sitemap 之外要在线的爬虫文件，及其响应头里 Content-Type 应含的写法（txt 不带 charset 时中文与弯引号按 Latin-1 猜会乱码）。 */
  private static readonly CRAWL_FILES: ReadonlyArray<readonly [string, string]> = [
    ['/robots.txt', 'charset=utf-8'],
    ['/llms.txt', 'charset=utf-8'],
    [SiteDomain.LLMS_FULL_PATH, 'charset=utf-8'],
  ];

  /** 社交分享卡片要的标签（og:url 由 `SnapshotCheck` 查，不在这里重复）。 */
  private static readonly SOCIAL_TAGS: ReadonlyArray<readonly ['name' | 'property', string]> = [
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:image'],
    ['name', 'twitter:card'],
    ['name', 'twitter:image'],
  ];

  /**
   * title / description 的建议长度（字符数，含后缀），超出只警告。英文按 Google 桌面约 600px 的截断：title 约 60、description 约 160；
   * 中文一个字约两个拉丁字符宽（`docs/seo/2026-12-07-zh-serp.md` §2：title 正文 ≈ 22 字、description ≈ 80 字），按字数约减半。
   * 英文 description 不写上限：构建检查（`SnapshotCheck`，这里也跑）已经按 `PrerenderSettings.DESCRIPTION_MAX` 报，不重复报两条。
   */
  private static readonly LENGTHS: Readonly<Record<ContentLanguage, { readonly title: LengthRange; readonly description: LengthRange }>> = {
    en: { title: { min: 30, max: 65 }, description: { min: 110 } },
    zh: { title: { min: 12, max: 40 }, description: { min: 40, max: 90 } },
  };

  /** 查尾斜杠跳转时带的查询串：跳过去要原样带着（301 只去掉尾斜杠，不丢 `?utm_…`）。 */
  private static readonly SLASH_PROBE_QUERY = '?seo-live=1';

  private readonly issues: CheckIssue[] = [];
  private readonly pages: CapturedPage[] = [];

  private constructor(private readonly origin: string) {}

  static async main(argv: readonly string[]): Promise<number> {
    const at = argv.indexOf('--origin');
    const origin = (at >= 0 ? argv[at + 1] : SiteDomain.CANONICAL_ORIGIN).replace(/\/+$/, '');
    return new LiveCheck(origin).run();
  }

  private async run(): Promise<number> {
    console.log(`seo:live ${this.origin}\n`);
    const sitemap = await this.get('/sitemap.xml');
    if (sitemap.status !== 200) {
      console.error(`sitemap.xml 回 ${sitemap.status} ${sitemap.error}`);
      return 1;
    }
    this.contentType('/sitemap.xml', sitemap, 'xml');
    this.report('/sitemap.xml', sitemap.status, '', 0);
    for (const [path, type] of LiveCheck.CRAWL_FILES) await this.crawlFile(path, type);

    const paths = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1].trim()).pathname);
    for (const path of paths) {
      await this.page(path);
      await new Promise((resolve) => setTimeout(resolve, LiveCheck.GAP_MS));
    }

    const before = this.issues.length;
    this.issues.push(...SnapshotCheck.reciprocal(this.pages), ...SnapshotCheck.orphans(this.pages));
    this.coverage(paths);
    if (this.issues.length > before) console.log('\n跨页：');
    for (const issue of this.issues.slice(before)) console.log(`    [${issue.level}] ${issue.path}: ${issue.message}`);

    const errors = this.issues.filter((issue) => issue.level === 'error').length;
    const warnings = this.issues.length - errors;
    console.log(`\nsitemap 里 ${paths.length} 页：${errors} 个 error，${warnings} 个 warn。`);
    return errors ? 1 : 0;
  }

  /** 一张公开页的全部检查，查完就打印（跑一遍约半分钟，边查边出）。 */
  private async page(path: string): Promise<void> {
    const before = this.issues.length;
    const response = await this.get(path);
    const robots = response.headers.get('x-robots-tag') ?? '';
    if (/noindex/i.test(robots)) this.add(path, 'error', `X-Robots-Tag: ${robots}`);
    if (response.status !== 200) {
      const location = response.headers.get('location');
      this.add(path, 'error', `HTTP ${response.status}${location ? ` → ${location}` : ''} ${response.error}`.trim());
      this.report(path, response.status, '', before);
      return;
    }
    const html = response.body;
    const zones = PageText.zones(html);
    const page: CapturedPage = { path, title: zones.title, description: zones.description, html, markdown: await this.markdown(path) };
    this.issues.push(...SnapshotCheck.run(this.routeOf(path), page));
    this.pages.push(page);
    this.lengths(path, zones.title, zones.description);
    for (const [key, value] of LiveCheck.SOCIAL_TAGS) {
      if (!PageText.meta(html, key, value)) this.add(path, 'error', `no <meta ${key}="${value}">`);
    }
    this.structuredData(path, html);
    await this.trailingSlash(path);

    const plan = KeywordPlan.of(path);
    if (!plan) {
      this.add(path, 'error', 'not in the keyword plan (scripts/seo/keyword-plan.ts): decide its keywords, or write keywords: []');
      this.report(path, response.status, zones.title, before);
      return;
    }
    const keywords = KeywordCheck.run(plan, zones);
    this.issues.push(...keywords.issues);
    this.report(path, response.status, zones.title, before, keywords.lines);
  }

  /**
   * 这一页的 `.md`：回 200、`text/markdown`、`Link` 头指回 HTML 页的 canonical（`worker.ts` 的 `CrawlerFiles.markdown`）。
   * @returns 去掉 YAML 头的正文（`CapturedPage.markdown` 的约定）；取不到给空串
   */
  private async markdown(path: string): Promise<string> {
    const file = SiteUrl.markdownPath(path);
    const response = await this.get(file);
    if (response.status !== 200) {
      this.add(path, 'error', `${file} 回 HTTP ${response.status}`);
      return '';
    }
    this.contentType(path, response, 'text/markdown');
    const link = response.headers.get('link') ?? '';
    const expected = `<${SiteUrl.canonical(path)}>; rel="canonical"`;
    // 对本地 `wrangler dev --host uvmeter.ai` 巡检时，wrangler 把响应头里的正式源改写成了本地源（页面正文不改），两种都认
    const local = expected.replace(SiteDomain.CANONICAL_ORIGIN, this.origin);
    if (link !== expected && link !== local) this.add(path, 'error', `${file} Link header is "${link}", expected ${expected}`);
    return response.body.replace(/^---\n[\s\S]*?\n---\n/, '');
  }

  /** robots.txt / llms.txt / llms-full.txt：在线、编码对；llms.txt 开头是手写的，查一遍作废说法（同构建检查）。 */
  private async crawlFile(path: string, type: string): Promise<void> {
    const before = this.issues.length;
    const response = await this.get(path);
    if (response.status !== 200) this.add(path, 'error', `HTTP ${response.status} ${response.error}`.trim());
    else this.contentType(path, response, type);
    if (path === '/llms.txt') this.issues.push(...SnapshotCheck.retracted(path, response.body));
    this.report(path, response.status, '', before);
  }

  /** 正式站的 sitemap 页拿本地清单里的那条（H1 规则）；本地没有（本地落后于线上）就按最严的 `required` 查，并提示。 */
  private routeOf(path: string): PrerenderRoute {
    const route = PrerenderRoutes.ALL.find((one) => one.path === path);
    if (route) return route;
    this.add(path, 'warn', 'in the live sitemap but not in PrerenderRoutes (is this checkout behind production?)');
    return { path, h1: 'required' };
  }

  private lengths(path: string, title: string, description: string): void {
    const limits = LiveCheck.LENGTHS[PageLanguage.ofPath(path)];
    for (const [what, text, range] of [
      ['title', title, limits.title],
      ['meta description', description, limits.description],
    ] as const) {
      if (text.length >= range.min && (range.max === undefined || text.length <= range.max)) continue;
      const aim = range.max === undefined ? `at least ${range.min}` : `${range.min}–${range.max}`;
      this.add(path, 'warn', `${what} is ${text.length} characters (aim for ${aim})`);
    }
  }

  /** JSON-LD 能解析，且含选词计划里这一页该有的类型（`KeywordPlan.structuredDataOf`）。 */
  private structuredData(path: string, html: string): void {
    const { types, invalid } = PageText.jsonLdTypes(html);
    if (invalid > 0) this.add(path, 'error', `${invalid} JSON-LD block(s) are not valid JSON`);
    const expected = KeywordPlan.structuredDataOf(path);
    if (!expected) {
      this.add(path, 'error', 'no structured-data entry in scripts/seo/keyword-plan.ts');
      return;
    }
    const missing = expected.filter((type) => !types.has(type));
    if (missing.length === 0) return;
    this.add(path, 'error', `JSON-LD is missing ${missing.join(', ')} (has ${[...types].sort().join(', ') || 'none'})`);
  }

  /**
   * `/pricing/?q` 要 **301** 到 `/pricing?q`（`worker.ts` 的 `TrailingSlash`）。静态资源层自己给的是 307（临时），
   * 2026-12-08 正式站实测如此；canonical 一律不带尾斜杠，这是永久规则，用 301 才把带尾斜杠的外链权重并过去。首页没有这个问题。
   */
  private async trailingSlash(path: string): Promise<void> {
    if (path === '/') return;
    const response = await this.get(`${path}/${LiveCheck.SLASH_PROBE_QUERY}`);
    const location = response.headers.get('location') ?? '';
    const target = location ? new URL(location, this.origin) : null;
    const expected = `${path}${LiveCheck.SLASH_PROBE_QUERY}`;
    if (response.status === 301 && target && `${target.pathname}${target.search}` === expected) return;
    this.add(path, 'error', `${path}/${LiveCheck.SLASH_PROBE_QUERY} should 301 to ${expected}, got HTTP ${response.status}${location ? ` → ${location}` : ''}`);
  }

  /**
   * 线上 sitemap、本地页面清单、选词计划三份对一遍。线上有、计划没有的已在 {@link page} 报 error；
   * 本地有、线上没有的只警告：多半是还没发版的新页。
   */
  private coverage(livePaths: readonly string[]): void {
    const live = new Set(livePaths);
    for (const route of PrerenderRoutes.ALL) {
      if (!live.has(route.path)) this.add(route.path, 'warn', 'in PrerenderRoutes but not in the live sitemap (not released yet?)');
    }
    for (const plan of KeywordPlan.PAGES) {
      if (!live.has(plan.path)) this.add(plan.path, 'warn', 'in the keyword plan but not in the live sitemap');
    }
  }

  private contentType(path: string, response: LiveResponse, expected: string): void {
    const type = response.headers.get('content-type') ?? '';
    if (!type.includes(expected)) this.add(path, 'error', `Content-Type is "${type}", expected it to contain ${expected}`);
  }

  private add(path: string, level: CheckIssue['level'], message: string): void {
    this.issues.push({ path, level, message });
  }

  /** 打印一个地址：状态行、查它时（从下标 `since` 起）新加的问题、选词逐词结果。 */
  private report(path: string, status: number, title: string, since: number, keywordLines: readonly string[] = []): void {
    const mine = this.issues.slice(since);
    const mark = mine.some((issue) => issue.level === 'error') ? '✗' : '✓';
    console.log(`${mark} ${status} ${path}${title ? ` — ${title}` : ''}`);
    for (const issue of mine) console.log(`    [${issue.level}] ${issue.path === path ? '' : `${issue.path}: `}${issue.message}`);
    for (const line of keywordLines) console.log(`  ${line}`);
  }

  private async get(path: string): Promise<LiveResponse> {
    try {
      const response = await fetch(`${this.origin}${path}`, {
        redirect: 'manual',
        signal: AbortSignal.timeout(LiveCheck.TIMEOUT_MS),
        headers: { 'User-Agent': LiveCheck.USER_AGENT },
      });
      return { status: response.status, body: response.status === 200 ? await response.text() : '', headers: response.headers, error: '' };
    } catch (error) {
      return { status: 0, body: '', headers: new Headers(), error: String(error) };
    }
  }
}

process.exit(await LiveCheck.main(process.argv.slice(2)));
