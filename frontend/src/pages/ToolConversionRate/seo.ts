import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';

/**
 * 免费工具页 `/conversion-rate-calculator` 的 `<head>`（2026-12-07，设计稿 T3 `ToolConversionRate` 文件头；选词存档
 * `docs/seo/2026-12-07-tool-pages-serp.md` §2）。
 *
 * - 主词 conversion rate calculator，同义词 conversion rate formula 放首段与 `#formula` 的 H2（精选摘要摘公式）；
 * - 长尾「ecommerce conversion rate / revenue per visitor / signup conversion rate / lead form conversion rate」是正文四个场景的 H2；
 * - 与 `/docs/track-conversion-goals`（讲 15 Goals 怎么配）分工：这页是计算器 + 目标配方，两页互链；
 * - 结构化数据：WebApplication + FAQPage（本页四条）+ BreadcrumbList「Uvmeter › Conversion rate calculator」。
 *
 * title（58 字符）/ H1 / description（151 字符）在语言包 `tools.rate.seo.*`。
 */
export class ToolConversionRateSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
  static readonly PATH = ToolCatalog.RATE_CALCULATOR.path;

  /** 唯一的 H1。 */
  static h1(intl: IntlShape): string {
    return intl.formatMessage({ id: 'tools.rate.seo.h1' });
  }

  /** 面包屑里的名字（与页脚同一个短名）。 */
  static navName(intl: IntlShape): string {
    return intl.formatMessage(ToolCatalog.RATE_CALCULATOR.nav);
  }

  static head() {
    const path = ToolConversionRateSeo.PATH;
    const intl = AppLocale.forPage(path);
    const brand = { brand: SiteConfig.NAME };
    const name = ToolConversionRateSeo.navName(intl);
    const description = intl.formatMessage({ id: 'tools.rate.seo.description' }, brand);
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'tools.rate.seo.title' }, brand),
      description,
      jsonLd: [
        StructuredData.webApplication(path, intl.formatMessage({ id: 'tools.rate.seo.appName' }, brand), description),
        StructuredData.faqPage(ToolConversionRateContent.faq(intl, SiteConfig.NAME)),
        StructuredData.breadcrumb([{ name, path }]),
      ],
    });
  }
}
