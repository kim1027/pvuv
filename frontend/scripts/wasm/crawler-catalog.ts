import { readFileSync, writeFileSync } from 'node:fs';
import { CrawlerCategories } from '@/core/tools/crawler-category';
import type { CrawlerCatalogRow } from '@/core/tools/domain';
import { Crawlers, initSync } from '@/core/wasm/uvmeter_wasm';

/**
 * 把 core 的爬虫关键词与名录导出成 `src/core/wasm/crawler-catalog.json`（`make wasm` 的最后一步，在 frontend 目录下由 bun 跑）。
 *
 * 为什么要这份 JSON：工具页 T4 的关键词与名录表格（设计稿 `ToolCrawlerAgents`「How does Uvmeter decide…」「Which crawlers does Uvmeter
 * know by name?」）要进预渲染的 HTML 与 `.md`，而 wasm 只在浏览器里懒加载，服务端渲染（构建时预渲染、Worker 实时 SSR）拿不到。
 * 两份清单从**刚编好的 wasm** 里读出来，不是手抄，所以仍只有 core 那一份；与 wasm 一起入库，过期检查同一个 `make wasm-check`。
 */
class CrawlerCatalogDump {
  private static readonly WASM = 'src/core/wasm/uvmeter_wasm_bg.wasm';
  private static readonly OUT = 'src/core/wasm/crawler-catalog.json';

  static run(): void {
    initSync({ module: readFileSync(CrawlerCatalogDump.WASM) });
    const catalog: CrawlerCatalogRow[] = Crawlers.catalog().map((entry) => {
      // 类别在这里就收窄：core 多了前端不认识的类别，`make wasm` 当场失败，而不是写出一份页面加载时才报错的快照
      const row = { needle: entry.needle, name: entry.name, operator: entry.operator, category: CrawlerCategories.parse(entry.category) };
      entry.free();
      return row;
    });
    const needles = Crawlers.needles();
    writeFileSync(CrawlerCatalogDump.OUT, `${JSON.stringify({ needles, catalog }, null, 2)}\n`);
    console.log(`${CrawlerCatalogDump.OUT}: ${needles.length} 个关键词、${catalog.length} 个名字`);
  }
}

CrawlerCatalogDump.run();
