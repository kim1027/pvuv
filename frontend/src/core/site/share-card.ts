import type { ContentLanguage } from '@/core/locale/domain';
import { SiteUrl } from '@/core/site/site-url';

/**
 * 全站默认分享卡（og:image，设计稿 W6，2026-12-08）的事实：每种语言一张、地址、尺寸、替代文字的 key。
 * 页面 `<head>`（`PublicHead`）、出图脚本（`scripts/og`，`bun run og:cards`）、构建检查（`SnapshotCheck`）都从这里取，不各写一份。
 *
 * - **每种语言一张**（照 meme 的 `public/og/<语言>/default.png`，英文在根上）：中文页分享到中文聊天里显示中文卡。
 *   地址不走 `PageLanguage.pathIn`（那会得到 `/zh/og/default.png`）：图片目录与页面地址是两套规则，设计稿定的是 `/og/zh/`。
 * - **1200 × 630**：Open Graph / X（summary_large_image）通用的 1.91:1，抓取器按 meta 里的宽高先排版，所以与图的真实尺寸必须一致
 *   （构建后一步读 PNG 头核对，`SnapshotCheck.shareCards`）。
 * - 替代文字是卡片上那句话（meme 的规则），在语言包 `shell.ogImageAlt`（`PublicHead` 里写字面 key，`locales:check` 才查得到它存在）；
 *   图上的标题与副句也在语言包（`shell.ogCard.*`），三条挨着放，改一条时看得见另外两条。
 */
export class ShareCard {
  static readonly WIDTH = 1200;
  static readonly HEIGHT = 630;

  /** 文件大小上限：分享抓取器对大图会放弃（照 meme 的 300 KB）。出图脚本拍完查、构建后一步再查。 */
  static readonly MAX_BYTES = 300 * 1024;

  /** 各语言的卡片在站内的路径（文件在 `frontend/public` 下同一路径，随前端发布）。按语言穷举：加语言时这里不补就是 typecheck 错误。 */
  private static readonly PATHS: Readonly<Record<ContentLanguage, string>> = {
    en: '/og/default.png',
    zh: '/og/zh/default.png',
  };

  /** 有卡片的全部语言（出图脚本逐个拍，构建检查逐个核对尺寸）。 */
  static languages(): readonly ContentLanguage[] {
    return Object.keys(ShareCard.PATHS) as ContentLanguage[];
  }

  /** @returns 这种语言的卡片的站内路径，如 `/og/zh/default.png` */
  static path(language: ContentLanguage): string {
    return ShareCard.PATHS[language];
  }

  /** @returns 这种语言的卡片的正式站绝对地址（og:image 必须是绝对地址；预览站上也指向正式站，同 canonical） */
  static url(language: ContentLanguage): string {
    return SiteUrl.absolute(ShareCard.path(language));
  }
}
