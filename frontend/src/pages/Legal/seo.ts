import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { LegalContent, type LegalDoc } from '@/pages/Legal/content';

/**
 * 条款 / 隐私的 `<head>`（设计稿 08 / 09 文件头）：title「Terms of Service — Uvmeter」「Privacy Policy — Uvmeter」；
 * description = 页面第一段（一句话说清这份文件管什么）；结构化数据只有 BreadcrumbList，不加 FAQPage。
 * `head()` 里读不到 `IntlProvider`，按地址取语言（`AppLocale.forPage`，2026-12-07 i18n 第 1 期）。
 */
export class LegalSeo {
  /**
   * @param doc 哪一份文件
   * @param language 这一页的语言（由路由文件给）
   */
  static head(doc: LegalDoc, language: ContentLanguage = PageLanguage.DEFAULT) {
    const path = PageLanguage.pathIn(language, LegalContent.path(doc));
    const intl = AppLocale.forPage(path);
    const legal = LegalContent.of(intl, doc);
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'legal.seo.title' }, { doc: legal.title, brand: SiteConfig.NAME }),
      description: legal.intro,
      jsonLd: [StructuredData.breadcrumb([{ name: legal.title, path }])],
    });
  }
}
