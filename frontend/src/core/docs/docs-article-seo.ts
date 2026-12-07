import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsArticleMeta, DocsEntry } from '@/core/docs/domain';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';

/**
 * 一篇文档文章的 `<head>`：五篇文章（安装指南与 2026-12-07 的四篇）同一种写法，只差事实，所以合成一个类、每页一个实例。
 *
 * 结构化数据：TechArticle（headline = H1）+ BreadcrumbList「首页 › Docs › 本页」。`/docs` 总览 2026-12-07 有了自己的地址，
 * 面包屑才多出 Docs 一级（原来安装指南只有两级：BreadcrumbList 每级都要一个地址）。
 * **不加 FAQPage**：各节是操作指南不是问答，且首页与定价页已各有一组问答（`docs/standards/seo-geo.md` 第 5 条）。
 */
export class DocsArticleSeo {
  /**
   * @param meta 这一页的 title / H1 / description / 更新日期
   * @param entry 这一页在文档目录里的条目（面包屑短名）
   */
  constructor(
    readonly meta: DocsArticleMeta,
    readonly entry: DocsEntry,
  ) {}

  head() {
    const { path, title, description, h1, updated, image } = this.meta;
    return PublicHead.of({
      path,
      title,
      description,
      jsonLd: [
        StructuredData.techArticle(path, h1, description, updated, image),
        StructuredData.breadcrumb([
          { name: 'Docs', path: DocsCatalog.HUB.path },
          { name: this.entry.nav, path },
        ]),
      ],
    });
  }
}
