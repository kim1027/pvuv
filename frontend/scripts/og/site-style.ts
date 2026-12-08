import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FontStacks } from '@root/scripts/og/domain';

/**
 * 从 `frontend/tailwind.css` 读分享卡要的令牌与字体（照 meme 的 `ThemeTokens` + `CardPage.fontFaces`）。卡片在 tailwind 产物之外画
 * （一张独立的 HTML 在无头 Chrome 里拍），拿不到工具类与 CSS 变量，只能出图时把值读过来——**读，不手抄**：改了令牌或换了字体，
 * 重拍就跟着变。读不到就抛：宁可出图失败，也不要悄悄拍出一张错色、错字体的卡。
 *
 * - 颜色取**深色**那一块（`:root, .theme-dark`）：分享图不跟看图人的模式走，设计稿 W6 只画了深色（KitV2 01）。
 * - 字体栈取 `@theme` 的 `--font-sans` / `--font-display` / `--font-mono`（中文回退的苹方 → 冬青 → 微软雅黑 → 思源黑体也在里面）。
 * - 字体文件取 `tailwind.css` 顶上 `@import '@fontsource…'` 的那几份（站点自托管的同一套），woff2 内嵌成 data URI：
 *   卡片页面是 `setContent` 出来的，没有能相对引用的地址；用 file:// 引，Chrome 又按跨域拦字体。
 */
export class SiteStyle {
  /** 深色令牌所在的块（`tailwind.css` 里的写法；改了选择器这里会抛）。 */
  private static readonly DARK_BLOCK = /:root,\s*\.theme-dark\s*\{([^}]*)\}/;
  private static readonly THEME_BLOCK = /@theme\s*\{([^}]*)\}/;
  private static readonly FONT_IMPORT = /^@import '(@fontsource[^']+)';$/gm;

  private readonly css: string;

  /** @param root frontend 目录 */
  constructor(root: string) {
    this.css = readFileSync(join(root, 'tailwind.css'), 'utf-8');
  }

  /**
   * 一组深色令牌的值。
   * @param names 令牌名，如 `--uv-ground`
   * @returns 名 → 值（如 `#100e17`）
   */
  darkTokens<const N extends readonly string[]>(names: N): Record<N[number], string> {
    const block = this.block(SiteStyle.DARK_BLOCK, ':root, .theme-dark');
    return Object.fromEntries(names.map((name) => [name, SiteStyle.declaration(block, name)])) as Record<N[number], string>;
  }

  /** 站点的三套字体栈。 */
  fontStacks(): FontStacks {
    const block = this.block(SiteStyle.THEME_BLOCK, '@theme');
    return {
      sans: SiteStyle.declaration(block, '--font-sans'),
      display: SiteStyle.declaration(block, '--font-display'),
      mono: SiteStyle.declaration(block, '--font-mono'),
    };
  }

  /** 站点自托管字体的 `@font-face`（fontsource 的原样规则，字体文件换成 data URI；各 unicode-range 子集都带上）。 */
  fontFaces(): string {
    const specs = [...this.css.matchAll(SiteStyle.FONT_IMPORT)].map((match) => match[1]);
    if (specs.length === 0) throw new Error('[og] no @fontsource imports found in tailwind.css');
    return specs.map((spec) => SiteStyle.inlineFonts(fileURLToPath(import.meta.resolve(spec)))).join('\n');
  }

  private block(pattern: RegExp, label: string): string {
    const match = this.css.match(pattern);
    if (!match) throw new Error(`[og] block ${label} not found in tailwind.css`);
    return match[1];
  }

  private static declaration(block: string, name: string): string {
    const match = block.match(new RegExp(`(?:^|[\\s;])${name}:\\s*([^;]+);`));
    if (!match) throw new Error(`[og] token ${name} not found in tailwind.css`);
    return match[1].trim();
  }

  /** fontsource 的一份 CSS，`url(./files/x.woff2)` 换成内嵌的 data URI。 */
  private static inlineFonts(cssFile: string): string {
    const dir = dirname(cssFile);
    return readFileSync(cssFile, 'utf-8').replace(/url\((\.\/files\/[^)]+\.woff2)\)/g, (_, file: string) => {
      const data = readFileSync(join(dir, file)).toString('base64');
      return `url(data:font/woff2;base64,${data})`;
    });
  }
}
