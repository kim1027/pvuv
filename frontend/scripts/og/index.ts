import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { Page } from 'playwright-core';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { LocaleBundles } from '@/core/locale/locale-bundles';
import { ShareCard } from '@/core/site/share-card';
import { ShareCardHtml } from '@root/scripts/og/card-html';
import { PngSize } from '@root/scripts/og/png-size';
import { SiteStyle } from '@root/scripts/og/site-style';
import { LocalChrome } from '@root/scripts/shared/local-chrome';

/**
 * 拍全站默认分享卡（设计稿 W6，2026-12-08）：`bun run og:cards`，在 frontend 目录下、**宿主上跑**（要本机装的 Chrome，`LocalChrome`）。
 *
 * 每种语言一张（`ShareCard.languages()`），写到 `public/<ShareCard.path>`（`public/og/default.png`、`public/og/zh/default.png`），
 * **入库**、随前端发布，页面 `<head>` 的 og:image 由 `PublicHead` 指向它们。改了卡片上的字（语言包 `shell.ogCard.*`，alt 同时改
 * `shell.ogImageAlt`）、令牌、字体或 `Logo` 之后重跑一遍、提交两张图。不放进 `bun run build`：图要人看过再提交，构建机也不必每次重拍。
 *
 * 拍之前逐张自查，任一项不过就退出码 1、不写这张图：站点字体真加载上了（没加载时 Chrome 用回退字体照样拍得出来）、
 * Logo 有描边（`ShareCardHtml.logoCss` 的类名与 `Logo` 对得上）、字没有溢出卡片；写完再查真实尺寸与文件大小（`ShareCard.MAX_BYTES`）。
 */
class OgCardsRun {
  private readonly root = process.cwd();
  private readonly card = new ShareCardHtml(new SiteStyle(this.root));

  static main(): void {
    new OgCardsRun().run().then(
      () => process.exit(0),
      (error: unknown) => {
        console.error('[og] failed:', error);
        process.exit(1);
      },
    );
  }

  async run(): Promise<void> {
    const browser = await LocalChrome.launch();
    try {
      // 1 倍像素：og:image 的宽高 meta 写的是 1200 × 630，图就得正好这么大（2 倍图会被当成 2400 × 1260）
      const page = await browser.newPage({ viewport: { width: ShareCard.WIDTH, height: ShareCard.HEIGHT }, deviceScaleFactor: 1 });
      for (const language of ShareCard.languages()) await this.shoot(page, language);
    } finally {
      await browser.close();
    }
  }

  private async shoot(page: Page, language: ContentLanguage): Promise<void> {
    await LocaleBundles.ensure(language);
    await page.setContent(this.card.document(language, AppLocale.intl(language)), { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const problems = await this.problems(page);
    if (problems.length > 0) throw new Error(`${language} card: ${problems.join('; ')}`);

    const file = join(this.root, 'public', ShareCard.path(language));
    const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: ShareCard.WIDTH, height: ShareCard.HEIGHT } });
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, png);

    const size = PngSize.read(file);
    if (size.width !== ShareCard.WIDTH || size.height !== ShareCard.HEIGHT) {
      throw new Error(`${file} is ${size.width} × ${size.height}, expected ${ShareCard.WIDTH} × ${ShareCard.HEIGHT}`);
    }
    if (png.length > ShareCard.MAX_BYTES) throw new Error(`${file} is ${png.length} bytes, over ${ShareCard.MAX_BYTES}`);
    console.log(`[og] ${language}: public${ShareCard.path(language)} (${Math.round(png.length / 1024)} KB)`);
  }

  /** 在页面里查字体、Logo 描边与溢出；返回问题清单（空 = 可以拍）。 */
  private problems(page: Page): Promise<string[]> {
    return page.evaluate((families) => {
      const found: string[] = [];
      const loaded = new Set(
        [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replace(/^['"]|['"]$/g, '')),
      );
      for (const family of families) if (!loaded.has(family)) found.push(`font "${family}" not loaded`);
      const strokes = [...document.querySelectorAll('.brand svg circle, .brand svg path')];
      if (strokes.length === 0 || strokes.some((shape) => getComputedStyle(shape).stroke === 'none')) {
        found.push('logo has no stroke (do the Logo classes still match ShareCardHtml.logoCss?)');
      }
      const card = document.querySelector('.card');
      if (!card || card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth) found.push('content overflows the card');
      return found;
    }, this.card.families());
  }
}

OgCardsRun.main();
