import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { HomeContent } from '@/pages/Home/content';

/**
 * 首页的 `<head>`（设计稿 01 Home 文件头，2026-12-07 改版；选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.3）。
 *
 * - 主词从「AdSense invalid traffic protection」（2026-12-02，`docs/seo/2026-12-02-serp.md`）改为 web analytics + conversion tracking：
 *   广告防护还没做，用户 2026-12-07「AdSense 先不提，等我们把功能上了」；title 用带「Without Bots」的那个（用户「4 做，其他的按建议」）；
 * - 次词：conversion analysis 进首段（不进 title：太长，它的第一页是指南）、privacy-friendly web analytics 作 H2、
 *   website analytics with bot detection 进机器人一节的导语；
 * - description 是设计稿那句（152 字符，≤ 160；title 58、H1 60）；与 H1 同一个说法开头，再说怎么做到；
 * - 通用的几项（canonical、og、robots、指向 `/index.md` 的 alternate）走 `PublicHead`；
 * - 结构化数据：SoftwareApplication + FAQPage（与页面同一份 `HomeContent.FAQ`）。SoftwareApplication **不写 offers**：
 *   设计稿写了「offers: Free, from $9」，但价格的 Offer 只在定价页出一份（`StructuredData.softwareApplication` 的约定，
 *   数字只在 `PlanCatalog`），首页不重复。
 */
export class HomeSeo {
  static readonly PATH = '/';
  static readonly TITLE = `Web Analytics & Conversion Tracking Without Bots — ${SiteConfig.NAME}`;
  static readonly DESCRIPTION = `Web analytics and conversion tracking that count only humans. ${SiteConfig.NAME} checks every pageview for bots, then tracks goals, revenue, funnels and retention.`;

  static head() {
    return PublicHead.of({
      path: HomeSeo.PATH,
      title: HomeSeo.TITLE,
      description: HomeSeo.DESCRIPTION,
      jsonLd: [StructuredData.softwareApplication(HomeSeo.PATH, HomeSeo.DESCRIPTION), StructuredData.faqPage(HomeContent.FAQ)],
    });
  }
}
