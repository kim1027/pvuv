import { readFileSync, writeFileSync } from 'node:fs';
import type { CrawlerCatalogRow } from '@/core/tools/domain';
import { Crawlers, initSync } from '@/core/wasm/uvmeter_wasm';

/**
 * 把 core 的爬虫名录导出成 `src/core/wasm/crawler-catalog.json`（`make wasm` 的最后一步，在 frontend 目录下由 bun 跑）。
 *
 * 为什么要这份 JSON：工具页 T4 的名录表格（设计稿 `ToolCrawlerAgents`「Which crawlers does Uvmeter know by name?」）要进预渲染的
 * HTML 与 `.md`，而 wasm 只在浏览器里懒加载，服务端渲染（构建时预渲染、Worker 实时 SSR）拿不到。名录从**刚编好的 wasm** 里读出来，
 * 不是手抄，所以仍只有 core 那一份；与 wasm 一起入库，过期检查同一个 `make wasm-check`。
 */
class CrawlerCatalogDump {
  private static readonly WASM = 'src/core/wasm/uvmeter_wasm_bg.wasm';
  private static readonly OUT = 'src/core/wasm/crawler-catalog.json';

  static run(): void {
    initSync({ module: readFileSync(CrawlerCatalogDump.WASM) });
    const rows: CrawlerCatalogRow[] = Crawlers.catalog().map((entry) => {
      const row = { needle: entry.needle, name: entry.name, operator: entry.operator, ai: entry.ai };
      entry.free();
      return row;
    });
    writeFileSync(CrawlerCatalogDump.OUT, `${JSON.stringify(rows, null, 2)}\n`);
    console.log(`${CrawlerCatalogDump.OUT}: ${rows.length} 条`);
  }
}

CrawlerCatalogDump.run();
