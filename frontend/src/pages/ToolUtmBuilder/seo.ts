import { SiteConfig } from '@/core/site/config';
import { PublicHead } from '@/core/site/public-head';
import { StructuredData } from '@/core/site/structured-data';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/**
 * 免费工具页 `/utm-builder` 的 `<head>`（2026-12-07，设计稿 T1 `ToolUtmBuilder` 文件头；选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md`
 * §2.4、§3、§4.1 第 1 与第 4 条）。
 *
 * - 主词 utm builder（第一页全是小工具站的免费工具页，与我们的页面类型一致），同义词 utm link generator 放 title 后半与首段；
 * - 长尾「utm parameters for email / facebook ads / google ads / linkedin」是正文五个场景的 H2，不另开页（不与工具页互抢）；
 * - 与 `/docs/traffic-sources-report`（主词 traffic sources report、长尾 utm parameters channels report）分工：这页是工具 + 投放场景，
 *   那页讲报表怎么读，两页互链；
 * - 结构化数据：WebApplication（免费，0 美元的 Offer）+ FAQPage（本页四条，与页面同一份 `ToolUtmBuilderContent.FAQ`）+
 *   BreadcrumbList「Uvmeter › UTM builder」。
 */
export class ToolUtmBuilderSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
  static readonly PATH = ToolCatalog.UTM_BUILDER.path;
  /** 47 字符。 */
  static readonly TITLE = `Free UTM Builder & UTM Link Generator — ${SiteConfig.NAME}`;
  /** 唯一的 H1。 */
  static readonly H1 = 'Free UTM builder that shows which channel a link lands in';
  /** 150 字符。 */
  static readonly DESCRIPTION = `Build UTM links for email, social and ads, copy the tagged URL, and see which channel ${SiteConfig.NAME} counts the visit in: Paid, Email, Social, AI or Referral.`;
  /** 面包屑与 WebApplication 里的名字（与页脚同一个短名）。 */
  static readonly NAME = ToolCatalog.UTM_BUILDER.nav;

  static head() {
    return PublicHead.of({
      path: ToolUtmBuilderSeo.PATH,
      title: ToolUtmBuilderSeo.TITLE,
      description: ToolUtmBuilderSeo.DESCRIPTION,
      jsonLd: [
        StructuredData.webApplication(ToolUtmBuilderSeo.PATH, `${SiteConfig.NAME} ${ToolUtmBuilderSeo.NAME}`, ToolUtmBuilderSeo.DESCRIPTION),
        StructuredData.faqPage(ToolUtmBuilderContent.FAQ),
        StructuredData.breadcrumb([{ name: ToolUtmBuilderSeo.NAME, path: ToolUtmBuilderSeo.PATH }]),
      ],
    });
  }
}
