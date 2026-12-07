import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolPageSeo } from '@/core/tools/tool-page-seo';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';

/**
 * 免费工具页 `/conversion-funnel-calculator` 的 `<head>`（2026-12-07，设计稿 T2 `ToolFunnelCalculator` 文件头；选词存档
 * `docs/seo/2026-12-07-tool-pages-serp.md` §1）。
 *
 * - 主词 conversion funnel calculator（第一页是小工具站的计算器页，与我们的页面类型一致），同义词 funnel drop-off / drop-off rate
 *   放 title 后半与首段；
 * - 长尾「ecommerce checkout funnel / saas signup funnel / lead form funnel / blog to newsletter」是正文四个场景的 H2，不另开页；
 * - 与 `/docs/set-up-conversion-funnel`（主词 set up conversion funnel，讲 16 Funnels 怎么配）分工：这页是计算器 + 漏斗配方，两页互链；
 * - 结构化数据：WebApplication（免费，0 美元的 Offer）+ FAQPage（本页四条，与页面同一份 `ToolFunnelCalculatorContent.faq`）+
 *   BreadcrumbList「Uvmeter › Funnel calculator」（写法在 `ToolPageSeo`）。
 *
 * title（56 字符）/ H1 / description（151 字符）在语言包 `tools.funnel.seo.*`。
 */
export const ToolFunnelCalculatorSeo = new ToolPageSeo(
  {
    title: { id: 'tools.funnel.seo.title' },
    h1: { id: 'tools.funnel.seo.h1' },
    description: { id: 'tools.funnel.seo.description' },
    appName: { id: 'tools.funnel.seo.appName' },
  },
  ToolCatalog.FUNNEL_CALCULATOR,
  (intl) => ToolFunnelCalculatorContent.faq(intl),
);
