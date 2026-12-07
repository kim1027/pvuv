import { PlanCatalog } from '@/core/billing/plan-catalog';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { PricingContent } from '@/pages/Pricing/content';

/**
 * 定价页的 `<head>`（设计稿 07 文件头；`docs/seo/2026-12-03-docs-pricing-serp.md`：品牌导航型页面）。
 *
 * - title 带类别词 bot-filtered web analytics，H1 就是「Uvmeter pricing」；description 137 字符，数字取 `PlanCatalog`；
 * - 结构化数据：SoftwareApplication，每个付费价（月 / 年）一条 Offer（价格已定，2026-12-03）+ FAQPage（计费问答只在这一页）。
 *
 * 字在语言包 `pricing.seo.*`（2026-12-07 i18n 第 1 期）；`head()` 里读不到 `IntlProvider`，按地址取语言（`AppLocale.forPage`）。
 * Offer 的价格是数（`priceUsd`），不经语言格式化。
 */
export class PricingSeo {
  static readonly PATH = '/pricing';
  /** 价格与规则最后一次改的日期（sitemap 的 lastmod）。 */
  static readonly UPDATED = '2026-12-03';

  /** @param language 这一页的语言（由路由文件给） */
  static head(language: ContentLanguage = PageLanguage.DEFAULT) {
    const path = PageLanguage.pathIn(language, PricingSeo.PATH);
    const intl = AppLocale.forPage(path);
    const description = intl.formatMessage(
      { id: 'pricing.seo.description' },
      {
        brand: SiteConfig.NAME,
        pageviews: PlanCatalog.pageviewsText(intl, PlanCatalog.free()),
        price: PlanCatalog.usd(intl, PlanCatalog.cheapestPaid().monthUsd),
      },
    );
    const offers = PlanCatalog.PLANS.filter((plan) => plan.monthUsd > 0).flatMap((plan) => [
      { name: intl.formatMessage({ id: 'pricing.seo.offer.monthly' }, { plan: plan.name }), priceUsd: plan.monthUsd },
      { name: intl.formatMessage({ id: 'pricing.seo.offer.yearly' }, { plan: plan.name }), priceUsd: plan.yearUsd },
    ]);
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'pricing.seo.title' }, { brand: SiteConfig.NAME }),
      description,
      jsonLd: [
        StructuredData.softwareApplication(path, description, offers),
        StructuredData.faqPage(PricingContent.faq(intl)),
        StructuredData.breadcrumb([{ name: intl.formatMessage({ id: 'pricing.seo.breadcrumb' }), path }]),
      ],
    });
  }
}
