/**
 * 分享卡出图（`bun run og:cards`，`scripts/og`）的类型。
 */

/** 一张 PNG 的像素尺寸（读自文件头的 IHDR 块，`PngSize`）。 */
export interface PngDimensions {
  readonly width: number;
  readonly height: number;
}

/** 卡片用到的三套字体栈（`tailwind.css` 的 `@theme` 里 `--font-sans` / `--font-display` / `--font-mono` 的值）。 */
export interface FontStacks {
  readonly sans: string;
  readonly display: string;
  readonly mono: string;
}
