import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolPageSeo } from '@/core/tools/tool-page-seo';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/**
 * 免费工具页 `/utm-builder` 的 `<head>`（2026-12-07，设计稿 T1 `ToolUtmBuilder` 文件头；选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md`
 * §2.4、§3、§4.1 第 1 与第 4 条）。
 *
 * - 主词 utm builder（第一页全是小工具站的免费工具页，与我们的页面类型一致），同义词 utm link generator 放 title 后半与首段；
 * - 长尾「utm parameters for email / facebook ads / google ads / linkedin」是正文五个场景的 H2，不另开页（不与工具页互抢）；
 * - 与 `/docs/traffic-sources-report`（主词 traffic sources report、长尾 utm parameters channels report）分工：这页是工具 + 投放场景，
 *   那页讲报表怎么读，两页互链；
 * - 结构化数据：WebApplication（免费，0 美元的 Offer）+ FAQPage（本页四条，与页面同一份 `ToolUtmBuilderContent.faq`）+
 *   BreadcrumbList「Uvmeter › UTM builder」（写法在 `ToolPageSeo`）。
 *
 * title / H1 / description 在语言包 `tools.utm.seo.*`（2026-12-07 i18n 第 1 期）。
 */
export const ToolUtmBuilderSeo = new ToolPageSeo(
  {
    title: { id: 'tools.utm.seo.title' },
    h1: { id: 'tools.utm.seo.h1' },
    description: { id: 'tools.utm.seo.description' },
    appName: { id: 'tools.utm.seo.appName' },
  },
  ToolCatalog.UTM_BUILDER,
  (intl) => ToolUtmBuilderContent.faq(intl),
);
