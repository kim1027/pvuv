import type { CrawlerCategory } from '@/core/tools/domain';

/**
 * 爬虫类别的取值表（core `CrawlerCategory`，2026-12-07）。wasm 与名录快照（JSON）给的都是字符串，类型上只是 `string`，
 * 在这里收窄成 {@link CrawlerCategory}：core 多了一个前端不认识的类别时，`make wasm` 导出快照那一步与页面加载就直接报错，
 * 不会悄悄把它画进错的分组。
 *
 * 单独一个文件、不放进 `CrawlerCheck`：导出快照的脚本（`scripts/wasm/crawler-catalog.ts`）也要用它，而 `CrawlerCheck` 在模块加载时
 * 就读旧的快照，脚本引它会在重新生成之前先被旧快照绊倒。
 */
export class CrawlerCategories {
  /** 全部类别，按 core 枚举的顺序（也是工具页名录表的分组顺序，设计稿 T4：搜索引擎 · AI · SEO 工具 · 链接预览，其它垫底）。 */
  static readonly ALL: readonly CrawlerCategory[] = ['search_engine', 'ai', 'seo_tool', 'link_preview', 'other'];

  /**
   * @param value wasm / 快照里的类别字符串
   * @throws 不是已知的类别（core 与前端不同步）
   */
  static parse(value: string): CrawlerCategory {
    const known = CrawlerCategories.ALL.find((category) => category === value);
    if (!known) throw new Error(`unknown crawler category "${value}": update CrawlerCategory in core/tools/domain.ts`);
    return known;
  }
}
