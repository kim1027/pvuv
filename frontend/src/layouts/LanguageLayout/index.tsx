import { Outlet } from '@tanstack/react-router';
import type React from 'react';
import { useEffect } from 'react';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';

/**
 * 非英文公开页（`/zh/…`，2026-12-07 i18n 第 2 期）的外壳：只多一件事——**打开这种语言的页 = 选了这种语言**，记下来
 * （`AppLocale.remember`，照 meme 的 `LanguageLayout`「打开过西语页的人，应用页就是西语」）。控制台什么时候真按它切，看
 * `AppLocale.APP_LANGUAGES`（中文控制台是第 3 期）。
 *
 * 页面本身照旧是英文那一组的页面组件（各自带 `PublicLayout` / `DocsLayout` / `ToolLayout`），文案由根路由的 `IntlProvider`
 * 按地址给中文（`AppIntlProvider`）。与 meme 的出入：meme 在这一层另包一个那种语言的 `IntlProvider` 并静态引入语言包；
 * 本仓根路由已按地址给语言，语言包由 `/zh` 路由的 `head()` 按需下载（理由见 `routes/zh.tsx`），这里不再包一层。
 *
 * 在 effect 里记：接管之后才写 localStorage，不影响服务端渲染与接管时的那一次渲染。
 */
export const LanguageLayout: React.FC<{ language: ContentLanguage }> = ({ language }) => {
  useEffect(() => AppLocale.remember(language), [language]);
  return <Outlet />;
};
