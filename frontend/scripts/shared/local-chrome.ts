import { type Browser, chromium } from 'playwright-core';

/**
 * 宿主脚本共用的无头 Chrome（构建后一步 `scripts/prerender`、文档截图 `scripts/docs-shots` 都从这里起浏览器）。
 *
 * `playwright-core`（只有驱动、不带浏览器，版本钉死）+ 本机装的 Chrome（`channel: 'chrome'`）。机器上没装 Chrome 时这里直接失败，
 * 装上即可；不改成下载 Playwright 自带的 Chromium（多一百多 MB 的下载，也多一个要跟着升级的东西）。
 * 2026-12-07 从 `prerender/index.ts` 抽出：截图脚本要同一种启动方式，两处各写一份迟早会改漏一边。
 */
export class LocalChrome {
  /** @returns 已启动的无头 Chrome；用完由调用方 `close()` */
  static launch(): Promise<Browser> {
    return chromium.launch({ channel: 'chrome', headless: true });
  }
}
