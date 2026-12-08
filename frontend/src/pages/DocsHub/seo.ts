import type { IntlShape } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';

/**
 * 文档总览 `/docs` 的 `<head>`（设计稿 06h，2026-12-07）。选词见 `docs/seo/2026-12-07-docs-guides-serp.md` §1「文档总览」：
 * 「web analytics documentation」第一页全是大厂文档首页，**不选词**，这一页是品牌导航 + 站内互链（页头「Docs」落在这里）。
 * title 品牌在前（导航页，搜的人搜的是品牌）。
 *
 * 结构化数据：CollectionPage + ItemList（各篇文档，2026-12-08 起六篇）+ BreadcrumbList（首页 › Docs）。不加 FAQPage、不加 TechArticle（它不是文章）。
 * title / H1 / description 在语言包 `docs.hub.*`（2026-12-07 i18n 第 1 期）；`head()` 按地址取语言（`AppLocale.forPage`）。
 */
export class DocsHubSeo {
  static readonly PATH = DocsCatalog.HUB.path;
  /** 与页面「Updated」、sitemap lastmod 一致（2026-12-08 加了第六篇「按钮点击与表单」，卡片与篇数变了） */
  static readonly UPDATED = '2026-12-08';

  /** 唯一的 H1（页面上与 CollectionPage 的 name 同一句）。 */
  static h1(intl: IntlShape): string {
    return intl.formatMessage({ id: 'docs.hub.h1' }, { brand: SiteConfig.NAME });
  }

  /** @param language 这一页的语言（由路由文件给）；各篇与面包屑的地址跟着换成同一种语言的 */
  static head(language: ContentLanguage = PageLanguage.DEFAULT) {
    const path = PageLanguage.pathIn(language, DocsHubSeo.PATH);
    const intl = AppLocale.forPage(path);
    const description = intl.formatMessage({ id: 'docs.hub.description' }, { brand: SiteConfig.NAME });
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'docs.hub.title' }, { brand: SiteConfig.NAME }),
      description,
      jsonLd: [
        StructuredData.collectionPage(
          path,
          DocsHubSeo.h1(intl),
          description,
          DocsCatalog.ARTICLES.map((entry) => ({ name: intl.formatMessage(entry.nav), path: PageLanguage.pathIn(language, entry.path) })),
        ),
        StructuredData.breadcrumb([{ name: intl.formatMessage({ id: 'docs.layout.breadcrumb' }), path }]),
      ],
    });
  }
}
