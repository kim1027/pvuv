import { type LinkComponentProps, Link as RouterLink } from '@tanstack/react-router';
import { useIntl } from 'react-intl';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import type { LocalizedLinkComponent, LocalizeOption } from '@/core/router/domain';

/**
 * 站内链接的唯一出口（系统设计 `docs/design/2026-12-07-i18n-zh.md` §2「站内链接」，2026-12-07 i18n 第 1 期）：页面与组件只认这里的
 * `Link`，不直接用 `@tanstack/react-router` 的（ast-grep `no-direct-router-link` 拦）。
 *
 * 它就是 TanStack 的 `Link`（同样的 `<a href>`、预加载、`activeProps`，`to` 照旧按路由树检查类型），只多一件事：目标是有各语言版本的
 * 公开页时，按**这一页在用的语言**加前缀（`/pricing` → `/zh/pricing`，规则在 `PageLanguage.localize`）。页面里照旧写英文路径，不各处拼 `/zh`。
 * 这一页的语言读最近的 `IntlProvider`（根路由按地址 / 界面语言给），服务端渲染与浏览器接管读的是同一层，`href` 两边一致。
 * 第 1 期中文还是草稿，所以地址一律原样。
 *
 * 与 meme 的出入：meme 的 `Link` 是自己画的 `<a>` + `navigate({ href })`（它的地址是带查询串的字符串，从 umi 迁来）；本仓的调用点
 * 本来就是 TanStack 的类型化 `to` + `params`，所以包一层 TanStack 的 `Link`，只改 `to`，类型与行为都不变。
 */
const LocalizedLink = ({ localize = true, to, ...rest }: LinkComponentProps<'a'> & LocalizeOption) => {
  const language = LocaleTags.normalize(useIntl().locale) ?? PageLanguage.DEFAULT;
  // 加了前缀的地址（`/zh/pricing`）同样是路由树里的地址（第 2 期的 `src/routes/zh/*`），只是类型上算不出来，所以断言回 `to` 的类型
  const target = localize && typeof to === 'string' ? (PageLanguage.localize(to, language) as typeof to) : to;
  return <RouterLink {...rest} to={target} />;
};

/** 见 {@link LocalizedLink}。类型断言只为把 TanStack 的泛型签名（按路由树检查 `to` / `params`）原样接回来。 */
export const Link = LocalizedLink as LocalizedLinkComponent;
