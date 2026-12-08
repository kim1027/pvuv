import { readFileSync } from 'node:fs';
import type { PngDimensions } from '@root/scripts/og/domain';

/**
 * 读 PNG 的真实像素尺寸（文件头：8 字节签名 + 第一个块 IHDR，宽高是其中两个大端 32 位整数）。
 * 出图脚本拍完自查一遍，构建后一步（`SnapshotCheck.shareCards`）再对 `dist/client` 里随站发布的那份查一遍：
 * 页面 meta 里写的是 1200 × 630，图要是被换成别的尺寸，抓取器会按 meta 排版、把图拉变形。不为这一件事引一个图片库。
 */
export class PngSize {
  private static readonly SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  /**
   * @param file PNG 文件路径
   * @returns 宽高（像素）
   * @throws 不是 PNG（签名或第一个块不对）
   */
  static read(file: string): PngDimensions {
    const head = readFileSync(file).subarray(0, 24);
    if (head.length < 24 || !head.subarray(0, 8).equals(PngSize.SIGNATURE) || head.toString('ascii', 12, 16) !== 'IHDR') {
      throw new Error(`${file} is not a PNG`);
    }
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  }
}
