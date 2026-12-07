import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { SiteUrl } from '@/core/site/site-url';
import type { ToolPath } from '@/core/tools/tool-catalog';

/** 一条问答：页面上画的与 FAQPage 结构化数据是同一份（`docs/standards/seo-geo.md` 第 5 条）。 */
export interface FaqItem {
  readonly question: string;
  /** 纯文本答案（结构化数据要纯文本）。 */
  readonly answer: string;
  /**
   * 答案里要做成站内链接的那几个字（必须原样出现在 `answer` 里）与去向；结构化数据里仍是纯文本。
   * 去向 2026-12-07 加上工具页（T2 第三问链到转化率计算器）。
   */
  readonly link?: { readonly text: string; readonly to: '/privacy' | '/terms' | '/docs/install-analytics-script' | '/pricing' | ToolPath };
}

/**
 * 公开页的结构化数据（JSON-LD）构造。各页的 `seo.ts` 只给自己的文字，形状在这里写一次：
 * 首页与定价页都要 FAQPage，指南、条款、隐私都要 BreadcrumbList，免得每页各拼一遍、拼出不一样的结构。
 */
export class StructuredData {
  private static readonly CONTEXT = 'https://schema.org';

  /**
   * 页面级类型（SoftwareApplication、WebApplication、CollectionPage、TechArticle）的 `inLanguage`，按这一页的地址推
   * （系统设计 `docs/design/2026-12-07-i18n-zh.md` §4「中文 inLanguage: zh-CN」，2026-12-07 第 2 期）。
   * **英文页不写**：英文页的结构化数据与第 1 期逐字一致（第 2 期的验收是英文产物只多 hreflang 一类），没有这一项时
   * 搜索引擎按页面语言判断，英文页本来就判得对。
   */
  private static inLanguage(path: string): { inLanguage?: string } {
    const language = PageLanguage.ofPath(path);
    return language === PageLanguage.DEFAULT ? {} : { inLanguage: LocaleTags.html(language) };
  }

  /**
   * FAQPage。同一组问答全站只标一处：首页标首页的、定价页标计费的、工具页标各自工具的，互不重叠。
   * @param items 页面上画的那一份问答
   */
  static faqPage(items: readonly FaqItem[]) {
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'FAQPage',
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    };
  }

  /**
   * BreadcrumbList（内页加，`docs/standards/seo-geo.md` 第 5 条）。第一项总是首页——同一种语言的首页（中文页是 `/zh`，按最后一级的地址推）。
   * @param trail 首页之后的各级：名字与站内路径（中文页传带 `/zh` 的地址）
   */
  static breadcrumb(trail: ReadonlyArray<{ name: string; path: string }>) {
    const language = PageLanguage.ofPath(trail.at(-1)?.path ?? '/');
    const items = [{ name: SiteConfig.NAME, path: PageLanguage.pathIn(language, '/') }, ...trail];
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: SiteUrl.canonical(item.path),
      })),
    };
  }

  /**
   * SoftwareApplication。`offers` 只在价格定下来的页面给（定价页）；首页不重复写价格。
   * @param path 这一页的站内路径（`url` 用正式地址）
   * @param description 与 meta description 同一句
   * @param offers 每个付费价一条 Offer；不给就不写 offers
   */
  static softwareApplication(path: string, description: string, offers?: ReadonlyArray<{ name: string; priceUsd: number }>) {
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'SoftwareApplication',
      name: SiteConfig.NAME,
      url: SiteUrl.canonical(path),
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description,
      ...(offers
        ? { offers: offers.map((offer) => ({ '@type': 'Offer', name: offer.name, price: offer.priceUsd.toFixed(2), priceCurrency: 'USD' })) }
        : {}),
      ...StructuredData.inLanguage(path),
    };
  }

  /**
   * WebApplication（免费工具页，2026-12-07 `/utm-builder` 起，设计稿 T1 文件头）：工具本身免费是定了的事，所以写一条 0 美元的 Offer
   * 与 `isAccessibleForFree`；这里不写任何套餐价格（价格只在定价页的结构化数据里）。
   * @param path 这一页的站内路径
   * @param name 工具名（如「Uvmeter UTM builder」）
   * @param description 与 meta description 同一句
   */
  static webApplication(path: string, name: string, description: string) {
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'WebApplication',
      name,
      url: SiteUrl.canonical(path),
      description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: SiteConfig.NAME, url: SiteUrl.canonical('/') },
      ...StructuredData.inLanguage(path),
    };
  }

  /**
   * CollectionPage + ItemList（文档总览 `/docs`，设计稿 06h 提议、2026-12-07 定）：告诉搜索与 AI 这一页是几篇文档的目录、各篇是什么。
   * @param path 这一页的站内路径
   * @param name 与 H1 同一句
   * @param description 与 meta description 同一句
   * @param items 列出的各篇：名字与站内路径，按页面上的顺序
   */
  static collectionPage(path: string, name: string, description: string, items: ReadonlyArray<{ name: string; path: string }>) {
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'CollectionPage',
      name,
      description,
      url: SiteUrl.canonical(path),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          url: SiteUrl.canonical(item.path),
        })),
      },
      ...StructuredData.inLanguage(path),
    };
  }

  /**
   * TechArticle（各篇文档）。
   * @param path 这一页的站内路径
   * @param headline 与 H1 同一句
   * @param description 与 meta description 同一句
   * @param dateModified 最后更新日期（ISO，`YYYY-MM-DD`），与页面上写的「Updated」一致
   * @param image 文章的首张操作截图（站内地址；系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b「TechArticle 带首张图」）；没有截图的文章不传
   */
  static techArticle(path: string, headline: string, description: string, dateModified: string, image?: string) {
    return {
      '@context': StructuredData.CONTEXT,
      '@type': 'TechArticle',
      headline,
      description,
      url: SiteUrl.canonical(path),
      ...(image ? { image: SiteUrl.absolute(image) } : {}),
      dateModified,
      publisher: { '@type': 'Organization', name: SiteConfig.NAME, url: SiteUrl.canonical('/') },
      ...StructuredData.inLanguage(path),
    };
  }
}
