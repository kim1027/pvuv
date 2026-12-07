import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';

/**
 * 文档总览 `/docs` 的 `<head>`（设计稿 06h，2026-12-07）。选词见 `docs/seo/2026-12-07-docs-guides-serp.md` §1「文档总览」：
 * 「web analytics documentation」第一页全是大厂文档首页，**不选词**，这一页是品牌导航 + 站内互链（页头「Docs」落在这里）。
 * title 品牌在前（导航页，搜的人搜的是品牌）。
 *
 * 结构化数据：CollectionPage + ItemList（五篇文档）+ BreadcrumbList（首页 › Docs）。不加 FAQPage、不加 TechArticle（它不是文章）。
 */
export class DocsHubSeo {
  static readonly TITLE = `${SiteConfig.NAME} Docs: Install, Goals, Funnels and Reports`;
  static readonly H1 = `${SiteConfig.NAME} docs`;
  static readonly DESCRIPTION = `Guides for ${SiteConfig.NAME}: add the script, track goals and revenue, set up funnels, follow signed-in users and read your traffic and bot reports.`;
  /** 与页面「Updated」、sitemap lastmod 一致 */
  static readonly UPDATED = '2026-12-07';

  static head() {
    const path = DocsCatalog.HUB.path;
    return PublicHead.of({
      path,
      title: DocsHubSeo.TITLE,
      description: DocsHubSeo.DESCRIPTION,
      jsonLd: [
        StructuredData.collectionPage(
          path,
          DocsHubSeo.H1,
          DocsHubSeo.DESCRIPTION,
          DocsCatalog.ARTICLES.map((entry) => ({ name: entry.nav, path: entry.path })),
        ),
        StructuredData.breadcrumb([{ name: 'Docs', path }]),
      ],
    });
  }
}
