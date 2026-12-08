import { DocsCatalog } from '@/core/docs/docs-catalog';
import { DocShots } from '@/core/docs/doc-shots';
import type { DocsArticleMeta, DocsEntry } from '@/core/docs/domain';
import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';

/**
 * 一篇文档文章的 `<head>`：六篇文章（安装指南、2026-12-07 的四篇与 2026-12-08 的按钮点击）同一种写法，只差事实，所以合成一个类、每页一个实例。
 *
 * 结构化数据：TechArticle（headline = H1）+ BreadcrumbList「首页 › Docs › 本页」。`/docs` 总览 2026-12-07 有了自己的地址，
 * 面包屑才多出 Docs 一级（原来安装指南只有两级：BreadcrumbList 每级都要一个地址）。
 * **不加 FAQPage**：各节是操作指南不是问答，且首页与定价页已各有一组问答（`docs/standards/seo-geo.md` 第 5 条）。
 *
 * 文字在语言包（2026-12-07 i18n 第 1 期）：`head()` 里读不到 `IntlProvider`，按这一页的地址取语言（`AppLocale.forPage`，§2）。
 * title / H1 / description 里的品牌名用 `{brand}`。
 */
export class DocsArticleSeo {
  /**
   * @param meta 这一页的 title / H1 / description（语言包 key）/ 更新日期
   * @param entry 这一页在文档目录里的条目（面包屑短名）
   */
  constructor(
    readonly meta: DocsArticleMeta,
    readonly entry: DocsEntry,
  ) {}

  /**
   * 这一页的 H1（页面上的 `<h1>` 与 TechArticle 的 headline 同一句）。
   * @param intl 页面里是 `useIntl()`，`head()` 里是 `AppLocale.forPage(path)`
   */
  h1(intl: IntlShape): string {
    return intl.formatMessage(this.meta.h1, { brand: SiteConfig.NAME });
  }

  /** @param language 这一页的语言（由路由文件给）；面包屑的「文档」一级跟着换成同一种语言的总览 */
  head(language: ContentLanguage = PageLanguage.DEFAULT) {
    const { updated, shot } = this.meta;
    // 取深色那张：预渲染的 HTML 里没有主题（JS 关掉时页面按深色画），与搜索引擎看到的页面一致
    const image = shot ? DocShots.find(shot.page, shot.step, language)?.dark.path : undefined;
    const path = PageLanguage.pathIn(language, this.meta.path);
    const intl = AppLocale.forPage(path);
    const title = intl.formatMessage(this.meta.title, { brand: SiteConfig.NAME });
    const description = intl.formatMessage(this.meta.description, { brand: SiteConfig.NAME });
    return PublicHead.of({
      path,
      title,
      description,
      jsonLd: [
        StructuredData.techArticle(path, this.h1(intl), description, updated, image),
        StructuredData.breadcrumb([
          { name: intl.formatMessage({ id: 'docs.layout.breadcrumb' }), path: PageLanguage.pathIn(language, DocsCatalog.HUB.path) },
          { name: intl.formatMessage(this.entry.nav), path },
        ]),
      ],
    });
  }
}
