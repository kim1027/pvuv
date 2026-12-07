import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { ToolCatalog } from '@/core/tools/tool-catalog';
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
 *   BreadcrumbList「Uvmeter › Funnel calculator」。
 *
 * title（56 字符）/ H1 / description（151 字符）在语言包 `tools.funnel.seo.*`；`head()` 按地址取语言（`AppLocale.forPage`）。
 */
export class ToolFunnelCalculatorSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
  static readonly PATH = ToolCatalog.FUNNEL_CALCULATOR.path;

  /** 唯一的 H1（页面首屏用）。 */
  static h1(intl: IntlShape): string {
    return intl.formatMessage({ id: 'tools.funnel.seo.h1' });
  }

  /** 面包屑里的名字（与页脚同一个短名）。不叫 `name`：类的静态成员 `name` 与 `Function.name` 冲突。 */
  static navName(intl: IntlShape): string {
    return intl.formatMessage(ToolCatalog.FUNNEL_CALCULATOR.nav);
  }

  static head() {
    const path = ToolFunnelCalculatorSeo.PATH;
    const intl = AppLocale.forPage(path);
    const brand = { brand: SiteConfig.NAME };
    const name = ToolFunnelCalculatorSeo.navName(intl);
    const description = intl.formatMessage({ id: 'tools.funnel.seo.description' }, brand);
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'tools.funnel.seo.title' }, brand),
      description,
      jsonLd: [
        StructuredData.webApplication(path, intl.formatMessage({ id: 'tools.funnel.seo.appName' }, brand), description),
        StructuredData.faqPage(ToolFunnelCalculatorContent.faq(intl, SiteConfig.NAME)),
        StructuredData.breadcrumb([{ name, path }]),
      ],
    });
  }
}
