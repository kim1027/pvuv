import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolPageSeo } from '@/core/tools/tool-page-seo';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';

/**
 * 免费工具页 `/conversion-rate-calculator` 的 `<head>`（2026-12-07，设计稿 T3 `ToolConversionRate` 文件头；选词存档
 * `docs/seo/2026-12-07-tool-pages-serp.md` §2）。
 *
 * - 主词 conversion rate calculator，同义词 conversion rate formula 放首段与 `#formula` 的 H2（精选摘要摘公式）；
 * - 长尾「ecommerce conversion rate / revenue per visitor / signup conversion rate / lead form conversion rate」是正文四个场景的 H2；
 * - 与 `/docs/track-conversion-goals`（讲 15 Goals 怎么配）分工：这页是计算器 + 目标配方，两页互链；
 * - 结构化数据：WebApplication + FAQPage（本页四条）+ BreadcrumbList「Uvmeter › Conversion rate calculator」（写法在 `ToolPageSeo`）。
 *
 * title（58 字符）/ H1 / description（151 字符）在语言包 `tools.rate.seo.*`。
 */
export const ToolConversionRateSeo = new ToolPageSeo(
  {
    title: { id: 'tools.rate.seo.title' },
    h1: { id: 'tools.rate.seo.h1' },
    description: { id: 'tools.rate.seo.description' },
    appName: { id: 'tools.rate.seo.appName' },
  },
  ToolCatalog.RATE_CALCULATOR,
  (intl) => ToolConversionRateContent.faq(intl),
);
