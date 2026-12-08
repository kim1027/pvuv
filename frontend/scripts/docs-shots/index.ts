import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type DocShotTheme, DocShots } from '@/core/docs/doc-shots';
import { DemoAccount } from '@root/scripts/docs-shots/demo-account';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import { DemoTraffic } from '@root/scripts/docs-shots/demo-traffic';
import { DevStack } from '@root/scripts/docs-shots/dev-stack';
import { type DemoSite, DocsShotsSettings, type ShotPage } from '@root/scripts/docs-shots/domain';
import { LocalGuard } from '@root/scripts/docs-shots/local-guard';
import { ShotCamera } from '@root/scripts/docs-shots/shot-camera';
import { ShotManifest } from '@root/scripts/docs-shots/shot-manifest';
import { FunnelCalculatorShots } from '@root/scripts/docs-shots/shot-pages/conversion-funnel-calculator';
import { ConversionRateShots } from '@root/scripts/docs-shots/shot-pages/conversion-rate-calculator';
import { CrawlerAgentsShots } from '@root/scripts/docs-shots/shot-pages/crawler-user-agents';
import { FunnelDocShots } from '@root/scripts/docs-shots/shot-pages/set-up-conversion-funnel';
import { ClickGoalShots } from '@root/scripts/docs-shots/shot-pages/track-button-clicks';
import { UtmBuilderShots } from '@root/scripts/docs-shots/shot-pages/utm-builder';
import { ShotText } from '@root/scripts/docs-shots/shot-text';
import { LocalChrome } from '@root/scripts/shared/local-chrome';

/**
 * 文档与工具页的操作截图（`bun run docs:shots`，在 `frontend/` 下、宿主上跑；系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b）。
 *
 * **只对本地开发环境**（`make up-d` 起的 compose 项目 `uvmeter-dev`），开跑先过 `LocalGuard`。一次运行：
 *
 * 1. 演示账号 `demo@example.com` + 新的演示站点「Sample app」+ 一小时的会话（`DemoAccount`，直接写本地库，原因见那里）；
 * 2. 生成近 7 天与之前 7 天的演示访问（`DemoTraffic`），在 backend 容器里 `uvmeter consume --from-file` 灌进去；
 * 3. 本机 Chrome（`LocalChrome`）以演示账号打开控制台，每种语言（账号语言先设成它，2026-12-08 起 en + zh）、每种主题按 `ShotPage`
 *    的步骤真点一遍、截内容区（`ShotCamera`，WebP）；
 * 4. 写 `public/docs/shots/<page>/<step>-<lang>-<theme>.webp`，整份重写 `src/core/docs/doc-shots.json`；账号语言恢复原样，登出。
 *
 * 任何一步失败就退出码 1、不写清单（已写出的图留着也不会被页面用到：页面只认清单）。界面改了就重跑一遍，图与产品不会对不上。
 * 只加了一页或只改了一页时用 `--only <page>`（如 `bun run docs:shots --only track-button-clicks`）：只拍这几页，清单里别的页原样保留
 * （`ShotManifest.forPages`），旧图不会被重新编码一遍。
 */
class DocsShotsRun {
  /** 这次要拍的页面；新的一组截图在 `shot-pages/` 加一个，再登记在这里。 */
  private static readonly PAGES: readonly ShotPage[] = [
    UtmBuilderShots.PAGE,
    FunnelDocShots.PAGE,
    CrawlerAgentsShots.PAGE,
    FunnelCalculatorShots.PAGE,
    ConversionRateShots.PAGE,
    ClickGoalShots.PAGE,
  ];

  static main(): void {
    Promise.resolve()
      .then(() => DocsShotsRun.fromArgs(process.argv).run())
      .then(
      () => process.exit(0),
      (error: unknown) => {
        console.error('[docs-shots] failed:', error);
        process.exit(1);
      },
    );
  }

  /** @param plans 这次要拍的页：缺省全部（`PAGES`），`--only a,b` 时只拍这几页 */
  constructor(private readonly plans: readonly ShotPage[] = DocsShotsRun.PAGES) {}

  /**
   * 命令行里的 `--only <page>[,<page>…]`（`ShotPage.page`，即截图目录名）。没写就是整套；写了不认识的页直接报错，
   * 免得拼错名字时什么都没拍却以为拍过了。
   * @param argv `process.argv`
   */
  static fromArgs(argv: readonly string[]): DocsShotsRun {
    const at = argv.indexOf('--only');
    if (at < 0) return new DocsShotsRun();
    const wanted = (argv[at + 1] ?? '').split(',').filter(Boolean);
    if (wanted.length === 0) throw new Error('--only needs a page, e.g. --only track-button-clicks');
    const plans = wanted.map((name) => {
      const plan = DocsShotsRun.PAGES.find((candidate) => candidate.page === name);
      if (!plan) throw new Error(`--only: unknown page "${name}" (known: ${DocsShotsRun.PAGES.map((p) => p.page).join(', ')})`);
      return plan;
    });
    return new DocsShotsRun(plans);
  }

  async run(): Promise<void> {
    await LocalGuard.check();
    const site = DemoAccount.prepare();
    console.log(`[docs-shots] demo site ${site.siteId} (${DocsShotsSettings.SITE_NAME}) for ${DocsShotsSettings.DEMO_EMAIL}`);
    this.seed(site);
    await this.shoot(site);
  }

  /** 生成演示数据并灌进本地库；临时的 jsonl 用完就删。 */
  private seed(site: DemoSite): void {
    const file = join(tmpdir(), `uvmeter-docs-shots-${site.siteId}.jsonl`);
    try {
      const { lines, humans } = new DemoTraffic(site.siteId, Date.now()).write(file);
      console.log(`[docs-shots] ${lines} events, ${humans} human visitors in the last 7 days; consuming…`);
      DevStack.consume(file, site.siteId);
    } finally {
      rmSync(file, { force: true });
    }
  }

  /**
   * 按语言 → 页面 → 主题拍。语言在最外层：账号语言一种语言只设一次（`DemoAccount.setLocale`），拍完（含中途失败）恢复成开跑前的值，
   * 演示账号在本地手动登录看时还是原来的语言。
   */
  private async shoot(site: DemoSite): Promise<void> {
    const browser = await LocalChrome.launch();
    const camera = await ShotCamera.open(browser);
    const demo = new DemoBrowser(browser, site);
    const manifest =
      this.plans === DocsShotsRun.PAGES
        ? new ShotManifest(process.cwd())
        : await ShotManifest.forPages(
            process.cwd(),
            this.plans.map((plan) => plan.page),
          );
    const accountLocale = DemoAccount.locale();
    try {
      for (const lang of DocsShotsSettings.LANGS) {
        DemoAccount.setLocale(lang);
        const text = await ShotText.of(lang);
        for (const plan of this.plans) {
          for (const theme of DocsShotsSettings.THEMES) {
            await this.shootPage(demo, camera, manifest, site, plan, text, theme);
          }
        }
      }
      await manifest.save();
      console.log(`[docs-shots] wrote ${DocsShotsSettings.MANIFEST}`);
    } finally {
      DemoAccount.setLocale(accountLocale);
      const { context } = await demo.open('dark', 'en');
      await DemoBrowser.signOut(context);
      await context.close();
      await camera.close();
      await browser.close();
    }
  }

  /** 一页、一种语言、一种主题：一个新的浏览器上下文，按步骤真点一遍、每步一张。 */
  private async shootPage(
    demo: DemoBrowser,
    camera: ShotCamera,
    manifest: ShotManifest,
    site: DemoSite,
    plan: ShotPage,
    text: ShotText,
    theme: DocShotTheme,
  ): Promise<void> {
    const { context, page } = await demo.open(theme, text.lang);
    try {
      await plan.before?.(page, site);
      await page.goto(`${DocsShotsSettings.FRONTEND_ORIGIN}${plan.start(site)}`);
      await DemoBrowser.settle(page);
      for (const step of plan.steps) {
        await step.act(page, text);
        const shot = await camera.shoot(page, await step.clip(page, text));
        const path = DocShots.path(plan.page, step.id, text.lang, theme);
        await manifest.add(path, shot.bytes, shot.width, shot.height);
        console.log(`[docs-shots] ${path} ${shot.width}×${shot.height} ${Math.round(shot.bytes.length / 1024)} KB (q ${shot.quality})`);
      }
      await plan.after?.(page, site);
    } finally {
      await context.close();
    }
  }
}

DocsShotsRun.main();
