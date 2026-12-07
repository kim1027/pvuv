import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';

/**
 * 免费工具页 `/crawler-user-agents` 的 `<head>`（2026-12-07，设计稿 T4 `ToolCrawlerAgents` 文件头；选词存档 `docs/seo/2026-12-07-tool-pages-serp.md` §3）。
 *
 * - 主词 crawler user agent list（第一页是名录与检查器，与我们的页面类型一致）；长尾 ai crawler user agents · gptbot / googlebot user agent ·
 *   user agent bot checker 是正文的 H2 与首段，不另开按爬虫一页的程序化页（每页会太薄，存档 §3「不做」）；
 * - 与 `/docs/traffic-sources-report`（判定只作定义）分工：这页是检查器 + 名录 + 诚实边界，那页讲报表怎么读，两页互链；
 * - 结构化数据：WebApplication（免费，0 美元的 Offer；名字照设计稿「Uvmeter crawler user agent checker」）+ FAQPage（本页四条，与页面同一份
 *   `ToolCrawlerAgentsContent.faq`）+ BreadcrumbList「Uvmeter › Crawler user agents」。名录表是正文（进 `.md`），检查器卡 `LlmsMarkup.SKIP`。
 *
 * title / H1 / description 在语言包 `tools.crawlers.seo.*`；description 里的名录条数从 core 名录数（`ToolCrawlerAgentsContent.NAMED`）。
 * `head()` 按地址取语言（`AppLocale.forPage`）。
 */
export class ToolCrawlerAgentsSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
  static readonly PATH = ToolCatalog.CRAWLER_AGENTS.path;

  /** 唯一的 H1（页面首屏用）。 */
  static h1(intl: IntlShape): string {
    return intl.formatMessage({ id: 'tools.crawlers.seo.h1' });
  }

  /** 面包屑里的名字（与页脚同一个短名）。不叫 `name`：类的静态成员 `name` 与 `Function.name` 冲突。 */
  static navName(intl: IntlShape): string {
    return intl.formatMessage(ToolCatalog.CRAWLER_AGENTS.nav);
  }

  static head() {
    const path = ToolCrawlerAgentsSeo.PATH;
    const intl = AppLocale.forPage(path);
    const brand = { brand: SiteConfig.NAME };
    const description = intl.formatMessage({ id: 'tools.crawlers.seo.description' }, { ...brand, count: ToolCrawlerAgentsContent.NAMED });
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'tools.crawlers.seo.title' }, brand),
      description,
      jsonLd: [
        StructuredData.webApplication(path, intl.formatMessage({ id: 'tools.crawlers.seo.appName' }, brand), description),
        StructuredData.faqPage(ToolCrawlerAgentsContent.faq(intl)),
        StructuredData.breadcrumb([{ name: ToolCrawlerAgentsSeo.navName(intl), path }]),
      ],
    });
  }
}
