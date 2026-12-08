import published from '@/core/docs/doc-shots.json';

/** 截图的语言与主题（系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b：英文 / 中文控制台、浅色 / 深色各出一套）。 */
export type DocShotLang = 'en' | 'zh';
export type DocShotTheme = 'dark' | 'light';

/** 清单里的一张图：地址（站内绝对路径）与原始宽高（写进 `<img>`，免得加载时版面跳动）。 */
export interface DocShotFile {
  readonly path: string;
  readonly width: number;
  readonly height: number;
}

/** 一个步骤的一对图：两种主题各一张，按页面当前主题显示其中一张。 */
export interface DocShotPair {
  readonly dark: DocShotFile;
  readonly light: DocShotFile;
}

/**
 * 文档与工具页里操作步骤（W5 `HowToSteps`）的截图：地址约定与「这张图有没有」。
 *
 * 图由截图脚本在本地开发环境里对真实控制台截出（`frontend/scripts/docs-shots`，§4b；2026-12-08 起英文 + 中文），输出到
 * `frontend/public/docs/shots/<页面>/<步骤>-<语言>-<主题>.webp`，并把每张图的地址与宽高写进同目录的 `doc-shots.json`。
 * 页面按自己的语言取图（`HowToSteps` 按 `IntlProvider` 的 locale）。
 * 页面只认清单：**清单里没有的图不画截图框**（不放占位冒充截图）。为什么要清单而不是直接按约定拼地址：预渲染时不知道
 * `public/` 里有没有那张图，拼出来的地址可能 404；Vite 也不让 JS import `public/` 里的文件来探测。
 */
export class DocShots {
  /** 截图在站内的根目录（`public/docs/shots` 原样发布在这个路径下）。 */
  static readonly ROOT = '/docs/shots';

  private static readonly FILES: ReadonlyMap<string, DocShotFile> = new Map(
    (published as readonly DocShotFile[]).map((file) => [file.path, file]),
  );

  /**
   * @param page 页面目录名（如 `utm-builder`）
   * @param step 步骤名（如 `channels`）
   * @param lang 页面语言
   * @param theme 主题
   * @returns 按约定的站内地址
   */
  static path(page: string, step: string, lang: DocShotLang, theme: DocShotTheme): string {
    return `${DocShots.ROOT}/${page}/${step}-${lang}-${theme}.webp`;
  }

  /**
   * 这一步的一对图；两种主题缺一张就当没有（只有一种主题的图时，另一种主题下会显示错色的截图）。
   * @returns 两张都在清单里时给出；否则 null，调用方不画截图框
   */
  static find(page: string, step: string, lang: DocShotLang): DocShotPair | null {
    const dark = DocShots.FILES.get(DocShots.path(page, step, lang, 'dark'));
    const light = DocShots.FILES.get(DocShots.path(page, step, lang, 'light'));
    if (!dark || !light) return null;
    return { dark, light };
  }
}
