import type { IntlShape } from 'react-intl';
import { AppLocale } from '@/core/locale';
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
 * - 结构化数据：WebApplication（免费，0 美元的 Offer）+ FAQPage（本页四条，与页面同一份 `ToolUtmBuilderContent.faq`）+
 *   BreadcrumbList「Uvmeter › UTM builder」。
 *
 * title / H1 / description 在语言包 `tools.utm.seo.*`（2026-12-07 i18n 第 1 期）；`head()` 按地址取语言（`AppLocale.forPage`）。
 */
export class ToolUtmBuilderSeo {
  /** 地址发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
  static readonly PATH = ToolCatalog.UTM_BUILDER.path;

  /** 唯一的 H1（页面首屏用）。 */
  static h1(intl: IntlShape): string {
    return intl.formatMessage({ id: 'tools.utm.seo.h1' });
  }

  /** 面包屑与 WebApplication 里的名字（与页脚同一个短名）。不叫 `name`：类的静态成员 `name` 与 `Function.name` 冲突。 */
  static navName(intl: IntlShape): string {
    return intl.formatMessage(ToolCatalog.UTM_BUILDER.nav);
  }

  static head() {
    const path = ToolUtmBuilderSeo.PATH;
    const intl = AppLocale.forPage(path);
    const brand = { brand: SiteConfig.NAME };
    const name = ToolUtmBuilderSeo.navName(intl);
    const description = intl.formatMessage({ id: 'tools.utm.seo.description' }, brand);
    return PublicHead.of({
      path,
      title: intl.formatMessage({ id: 'tools.utm.seo.title' }, brand),
      description,
      jsonLd: [
        StructuredData.webApplication(path, intl.formatMessage({ id: 'tools.utm.seo.appName' }, { ...brand, name }), description),
        StructuredData.faqPage(ToolUtmBuilderContent.faq(intl)),
        StructuredData.breadcrumb([{ name, path }]),
      ],
    });
  }
}
