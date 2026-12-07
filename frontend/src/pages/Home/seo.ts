import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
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
 * - 结构化数据：SoftwareApplication + FAQPage（与页面同一份 `HomeContent.faq`）。SoftwareApplication **不写 offers**：
 *   设计稿写了「offers: Free, from $9」，但价格的 Offer 只在定价页出一份（`StructuredData.softwareApplication` 的约定，
 *   数字只在 `PlanCatalog`），首页不重复。
 *
 * title / description 在语言包 `home.seo.*`（2026-12-07 i18n 第 1 期）；`head()` 里读不到 `IntlProvider`，按地址取语言（`AppLocale.forPage`）。
 */
export class HomeSeo {
  static readonly PATH = '/';

  /** `<title>`。 */
  static title(intl: IntlShape): string {
    return intl.formatMessage({ id: 'home.seo.title' }, { brand: SiteConfig.NAME });
  }

  /** meta description；`scripts/prerender/llms-txt.ts` 的引用块也用这一句。 */
  static description(intl: IntlShape): string {
    return intl.formatMessage({ id: 'home.seo.description' }, { brand: SiteConfig.NAME });
  }

  /** @param language 这一页的语言（`/` 是英文、`/zh` 是中文，由路由文件给） */
  static head(language: ContentLanguage = PageLanguage.DEFAULT) {
    const path = PageLanguage.pathIn(language, HomeSeo.PATH);
    const intl = AppLocale.forPage(path);
    const description = HomeSeo.description(intl);
    return PublicHead.of({
      path,
      title: HomeSeo.title(intl),
      description,
      jsonLd: [StructuredData.softwareApplication(path, description), StructuredData.faqPage(HomeContent.faq(intl))],
    });
  }
}
