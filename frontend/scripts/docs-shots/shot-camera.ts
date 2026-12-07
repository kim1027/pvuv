import type { Browser, Page } from 'playwright-core';
import { DocsShotsSettings, type ShotClip } from './domain';

/** 编码好的一张 WebP。 */
interface EncodedShot {
  readonly bytes: Buffer;
  readonly width: number;
  readonly height: number;
  readonly quality: number;
}

/**
 * 截图与编码：Chrome 截 PNG（按 `DEVICE_SCALE` 的像素），再在同一个 Chrome 里把 PNG 画进 canvas、`toDataURL('image/webp', q)` 转 WebP。
 * 不为编码引入 sharp 之类的原生依赖：Chrome 本来就在，编出来的 WebP 浏览器都认。
 * 质量从高往低试（`WEBP_QUALITIES`），第一档不超过 `MAX_BYTES` 的就用（图会入库，单张尽量 ~150 KB 内）。
 */
export class ShotCamera {
  private constructor(private readonly encoder: Page) {}

  /** 开一个空白页专门编码（不在被截的页面里做，免得碰到页面的脚本与 CSP）。 */
  static async open(browser: Browser): Promise<ShotCamera> {
    return new ShotCamera(await browser.newPage());
  }

  /**
   * 截页面的一块。
   * @param clip 整页坐标里的范围（CSS 像素）
   */
  async shoot(page: Page, clip: ShotClip): Promise<EncodedShot> {
    // 移开指针：刚点过的行 / 按钮还停在 hover 态，截出来像是被选中
    await page.mouse.move(0, 0);
    const png = await page.screenshot({ clip, fullPage: true, animations: 'disabled', caret: 'hide' });
    return this.encode(png);
  }

  async close(): Promise<void> {
    await this.encoder.close();
  }

  private async encode(png: Buffer): Promise<EncodedShot> {
    let last: EncodedShot | null = null;
    for (const quality of DocsShotsSettings.WEBP_QUALITIES) {
      last = await this.webp(png, quality);
      if (last.bytes.length <= DocsShotsSettings.MAX_BYTES) return last;
    }
    if (!last) throw new Error('no WebP quality configured');
    console.warn(`[docs-shots] ${Math.round(last.bytes.length / 1024)} KB even at quality ${last.quality}`);
    return last;
  }

  private async webp(png: Buffer, quality: number): Promise<EncodedShot> {
    const encoded = await this.encoder.evaluate(
      async ({ data, q }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d')?.drawImage(image, 0, 0);
        return { url: canvas.toDataURL('image/webp', q), width: canvas.width, height: canvas.height };
      },
      { data: png.toString('base64'), q: quality },
    );
    const prefix = 'data:image/webp;base64,';
    // 浏览器不支持某种格式时 toDataURL 会悄悄退回 PNG：查前缀，别把 PNG 存成 .webp
    if (!encoded.url.startsWith(prefix)) throw new Error('this Chrome cannot encode WebP');
    return { bytes: Buffer.from(encoded.url.slice(prefix.length), 'base64'), width: encoded.width, height: encoded.height, quality };
  }
}
