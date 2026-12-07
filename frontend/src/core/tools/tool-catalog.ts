import type { MessageDescriptor } from 'react-intl';

/** 免费工具页的地址：字面量联合，TanStack `Link` 的 `to` 要静态可知的地址。发布后永不改（`docs/standards/seo-geo.md` 第 2 条）。 */
export type ToolPath = '/utm-builder';

/** 一张工具页在页脚 TOOLS 栏与面包屑里的短名（语言包 `tools.catalog.*`，读的地方 `intl.formatMessage(entry.nav)`，同 `DocsEntry.nav`）。 */
export interface ToolEntry {
  readonly path: ToolPath;
  readonly nav: MessageDescriptor;
}

/**
 * 免费工具页的目录（2026-12-07 用户「4 做，其他的按建议」：按流量先后 `/utm-builder` → `/conversion-funnel-calculator` →
 * `/conversion-rate-calculator` → `/crawler-user-agents`）。**只列已上线的**：还没做的不链、不预告（设计稿 T1「Deliberately not done」）。
 * 页脚 TOOLS 栏（设计稿 W1，2026-12-07）与各工具页的 SEO 都从这里读，加一张只改这里（外加三处登记）。
 * 放在 core：页脚在 `layouts/`，不该去 import 某个 page。
 */
export class ToolCatalog {
  static readonly UTM_BUILDER: ToolEntry = { path: '/utm-builder', nav: { id: 'tools.catalog.utmBuilder.nav' } };

  static readonly ALL: readonly ToolEntry[] = [ToolCatalog.UTM_BUILDER];
}
