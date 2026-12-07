import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { type FaqItem, StructuredData } from '@/core/site/structured-data';
import type { ToolPageMeta } from '@/core/tools/domain';
import type { ToolEntry, ToolPath } from '@/core/tools/tool-catalog';

/**
 * 一张免费工具页的 `<head>`：四张工具页同一种写法、只差事实，所以合成一个类、每页一个实例（同 `DocsArticleSeo`；2026-12-07 从四份
 * 各自的 `seo.ts` 合并，选词与分工的说明仍留在各页 `seo.ts`）。
 *
 * 结构化数据：WebApplication（免费，0 美元的 Offer）+ FAQPage（本页问答，与页面同一份 `faq`）+ BreadcrumbList「Uvmeter › 目录短名」。
 * `head()` 里读不到 `IntlProvider`，按这一页的地址取语言（`AppLocale.forPage`）。
 */
export class ToolPageSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）；取自工具目录。 */
  readonly path: ToolPath;

  /**
   * @param meta 这一页的 title / H1 / description / WebApplication 名（语言包 key）
   * @param entry 这一页在工具目录里的条目（地址与面包屑短名）
   * @param faq 本页问答（各页 `content.ts` 的 `faq`），页面与 FAQPage 同一份
   * @param descriptionValues description 除 `{brand}` 外要的参数（爬虫页的名录条数）
   */
  constructor(
    private readonly meta: ToolPageMeta,
    private readonly entry: ToolEntry,
    private readonly faq: (intl: IntlShape) => readonly FaqItem[],
    private readonly descriptionValues: Readonly<Record<string, string | number>> = {},
  ) {
    this.path = entry.path;
  }

  /** 唯一的 H1（页面首屏用）。 */
  h1(intl: IntlShape): string {
    return intl.formatMessage(this.meta.h1, { brand: SiteConfig.NAME });
  }

  /** 面包屑与 WebApplication 里的名字（与页脚同一个短名）。 */
  navName(intl: IntlShape): string {
    return intl.formatMessage(this.entry.nav);
  }

  /** @param language 这一页的语言（`/utm-builder` 英文、`/zh/utm-builder` 中文，由路由文件给） */
  head(language: ContentLanguage = PageLanguage.DEFAULT) {
    const path = PageLanguage.pathIn(language, this.path);
    const intl = AppLocale.forPage(path);
    const brand = { brand: SiteConfig.NAME };
    const name = this.navName(intl);
    const description = intl.formatMessage(this.meta.description, { ...brand, ...this.descriptionValues });
    return PublicHead.of({
      path,
      title: intl.formatMessage(this.meta.title, brand),
      description,
      jsonLd: [
        StructuredData.webApplication(path, intl.formatMessage(this.meta.appName, { ...brand, name }), description),
        StructuredData.faqPage(this.faq(intl)),
        StructuredData.breadcrumb([{ name, path }]),
      ],
    });
  }
}
