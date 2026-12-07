import type { AnyRouter, LinkComponentProps, RegisteredRouter } from '@tanstack/react-router';
import type React from 'react';

/** 项目自己的 `Link` 比 TanStack 的多出的那一项。 */
export interface LocalizeOption {
  /**
   * 按当前语言改写地址（缺省 true：中文页上指向公开页的链接自动变成 `/zh/…`，规则在 `PageLanguage.localize`）。
   * 只有**故意指向另一种语言**的链接写 false（语言切换那类），`to` 照原样用。
   */
  readonly localize?: boolean;
}

/**
 * `core/router` 的 `Link` 的类型：与 TanStack 的 `LinkComponent<'a'>` 同样的泛型签名（`to` / `params` / `search` 照旧按路由树做类型检查），
 * 外加 {@link LocalizeOption}。
 */
export type LocalizedLinkComponent = <
  TRouter extends AnyRouter = RegisteredRouter,
  const TFrom extends string = string,
  const TTo extends string | undefined = undefined,
  const TMaskFrom extends string = TFrom,
  const TMaskTo extends string = '',
>(
  props: LinkComponentProps<'a', TRouter, TFrom, TTo, TMaskFrom, TMaskTo> & LocalizeOption,
) => React.ReactElement;
