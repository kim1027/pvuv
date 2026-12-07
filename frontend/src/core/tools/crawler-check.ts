import { CrawlerCategories } from '@/core/tools/crawler-category';
import type { CrawlerCatalogRow, CrawlerCheckOutcome } from '@/core/tools/domain';
import catalogSnapshot from '@/core/wasm/crawler-catalog.json';

/** 生成的 wasm 胶水模块（`make wasm` 产出，入库在 `src/core/wasm/`）。只在这里出现，页面不直接碰 wasm。 */
type CrawlerWasm = typeof import('@/core/wasm/uvmeter_wasm');

/**
 * 工具页 T4 `/crawler-user-agents` 的爬虫检查器（设计稿 `CrawlerCheckCard`，2026-12-07）：判定与名录都来自 `uvmeter-core` 的
 * `CrawlerMatcher` / `CrawlerCatalog`，经 `crates/uvmeter-wasm` 编成 wasm 在浏览器里跑（用户 2026-12-07「只有一份名单，绝不手抄第三份」）。
 * 这里只做三件事：懒加载 wasm、整理输入（去 `User-Agent:` 前缀）、把 wasm 对象换成普通只读对象（并及时释放 wasm 侧内存）。
 *
 * 用法：`const checker = await CrawlerCheck.load(); checker.check(text)`。名录表格（要进预渲染 HTML）用同步的 {@link CrawlerCheck.CATALOG}。
 */
export class CrawlerCheck {
  /**
   * 名录全表，按判定顺序。是 `make wasm` 从刚编好的 wasm 里导出的快照（`scripts/wasm/crawler-catalog.ts`），不是手抄：
   * 服务端渲染（预渲染、Worker 实时 SSR）不加载 wasm，表格又必须进 HTML。与 wasm 同一个过期检查（`make wasm-check`）。
   * JSON 里的类别只是字符串，加载时收窄（`CrawlerCategories.parse`）。
   */
  static readonly CATALOG: readonly CrawlerCatalogRow[] = catalogSnapshot.catalog.map((row) => ({
    ...row,
    category: CrawlerCategories.parse(row.category),
  }));

  /** 「算不算爬虫」的关键词（core `CrawlerMatcher`），按判定顺序；同一份快照，理由同 {@link CrawlerCheck.CATALOG}。 */
  static readonly NEEDLES: readonly string[] = catalogSnapshot.needles;

  /** 粘贴整行请求头时带的字段名（设计稿 T4e）：`User-Agent:`，不分大小写、冒号前后可有空白。 */
  private static readonly HEADER_NAME = /^user-agent\s*:\s*/i;

  /** 同一页面里只加载一次；失败时清掉，下次调用重试（网络抖动不该让检查器永久失效）。 */
  private static loading: Promise<CrawlerCheck> | null = null;

  private constructor(private readonly wasm: CrawlerWasm) {}

  /**
   * 加载 wasm（约 46 KB，gzip 后约 18 KB）。只能在浏览器里调：胶水按 `import.meta.url` 取同目录的 `.wasm`，由 Vite 作为静态资源产出。
   * @returns 可同步调用 {@link CrawlerCheck.check} 的实例
   */
  static load(): Promise<CrawlerCheck> {
    CrawlerCheck.loading ??= CrawlerCheck.instantiate().catch((error: unknown) => {
      CrawlerCheck.loading = null;
      throw error;
    });
    return CrawlerCheck.loading;
  }

  private static async instantiate(): Promise<CrawlerCheck> {
    const wasm = await import('@/core/wasm/uvmeter_wasm');
    await wasm.default();
    return new CrawlerCheck(wasm);
  }

  /**
   * 判定一段输入是不是爬虫、是名录里的哪一个、该高亮哪段字。
   * @param input 用户粘贴的原文；首尾空白与开头的 `User-Agent:` 会去掉（判定规则本身不管这些，属于检查器的输入整理）
   */
  check(input: string): CrawlerCheckOutcome {
    const trimmed = input.trim();
    const header_removed = CrawlerCheck.HEADER_NAME.test(trimmed);
    const user_agent = header_removed ? trimmed.replace(CrawlerCheck.HEADER_NAME, '') : trimmed;

    const result = this.wasm.Crawlers.check(user_agent);
    try {
      const span = result.matched;
      const known = result.known;
      const outcome: CrawlerCheckOutcome = {
        user_agent,
        header_removed,
        is_crawler: result.is_crawler,
        matched: span ? { start: span.start, end: span.end } : null,
        known: known ? { name: known.name, operator: known.operator, category: CrawlerCategories.parse(known.category) } : null,
      };
      // getter 每次返回 wasm 侧的一个新拷贝，读完就释放（不等 FinalizationRegistry）
      span?.free();
      known?.free();
      return outcome;
    } finally {
      result.free();
    }
  }
}
