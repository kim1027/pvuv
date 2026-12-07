import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolPageSeo } from '@/core/tools/tool-page-seo';
import { ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';

/**
 * 免费工具页 `/crawler-user-agents` 的 `<head>`（2026-12-07，设计稿 T4 `ToolCrawlerAgents` 文件头；选词存档 `docs/seo/2026-12-07-tool-pages-serp.md` §3）。
 *
 * - 主词 crawler user agent list（第一页是名录与检查器，与我们的页面类型一致）；长尾 ai crawler user agents · gptbot / googlebot user agent ·
 *   user agent bot checker 是正文的 H2 与首段，不另开按爬虫一页的程序化页（每页会太薄，存档 §3「不做」）；
 * - 与 `/docs/traffic-sources-report`（判定只作定义）分工：这页是检查器 + 名录 + 诚实边界，那页讲报表怎么读，两页互链；
 * - 结构化数据：WebApplication（免费，0 美元的 Offer；名字照设计稿「Uvmeter crawler user agent checker」）+ FAQPage（本页四条，与页面同一份
 *   `ToolCrawlerAgentsContent.faq`）+ BreadcrumbList「Uvmeter › Crawler user agents」（写法在 `ToolPageSeo`）。名录表是正文（进 `.md`），
 *   检查器卡 `LlmsMarkup.SKIP`。
 *
 * title / H1 / description 在语言包 `tools.crawlers.seo.*`；description 里的名录条数从 core 名录数（`ToolCrawlerAgentsContent.NAMED`）。
 */
export const ToolCrawlerAgentsSeo = new ToolPageSeo(
  {
    title: { id: 'tools.crawlers.seo.title' },
    h1: { id: 'tools.crawlers.seo.h1' },
    description: { id: 'tools.crawlers.seo.description' },
    appName: { id: 'tools.crawlers.seo.appName' },
  },
  ToolCatalog.CRAWLER_AGENTS,
  (intl) => ToolCrawlerAgentsContent.faq(intl),
  { count: ToolCrawlerAgentsContent.NAMED },
);
