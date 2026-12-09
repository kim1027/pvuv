import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useRouterState } from '@tanstack/react-router';
import type React from 'react';
import { useEffect } from 'react';
import appCss from '@root/tailwind.css?url';
import { AppIntlProvider } from '@/components/AppIntlProvider';
import { GlobalToast } from '@/components/GlobalToast';
import { LanguageBoot } from '@/core/locale/language-boot';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import { EmbedSnippet, SiteConfig } from '@/core/site/config';
import { ThemeDocument } from '@/core/theme/theme-document';
import type { RouterContext } from '@/routes/-domain';
import { StoreContext } from '@/stores';

/**
 * 根路由：整页 HTML 外壳与应用最外层（store 上下文 + 全站通知）。
 * 每页都一样的 `<head>`：字符集、视口、主题色（= 页面底色 ground）、图标、全站样式、浅色 / 深色启动脚本、本站自己的统计脚本（配了才有）。
 * 每页自己的标题与描述由各路由的 `head()` 给。
 *
 * 浅色 / 深色（2026-12-04）：HTML 里的 theme-color 是深色的，启动脚本在首屏前按访客的选择 / 设备改成对的那个（它要找得到这个 meta，
 * 所以 meta 必须在脚本之前——`HeadContent` 先出 meta 再出 scripts）。`color-scheme` 两种都声明：CSS 到之前浏览器按设备偏好画底。
 *
 * 语言启动脚本（2026-12-09，`LanguageBoot`）排在最前：访客上次选过中文时，英文公开页首屏前就跳到对应的 `/zh` 页，
 * 越早开始跳越不会先画出英文、也不会先跑起本站统计脚本给英文页记一次浏览。
 */
export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: ThemeDocument.THEME_COLOR.dark },
      { name: 'color-scheme', content: 'dark light' },
      { title: SiteConfig.NAME },
    ],
    links: [
      { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' },
      { rel: 'stylesheet', href: appCss },
    ],
    scripts: [{ children: LanguageBoot.script() }, { children: ThemeDocument.bootScript() }, ...EmbedSnippet.selfScripts()],
  }),
  shellComponent: Document,
  component: Root,
});

function Document({ children }: { children: React.ReactNode }) {
  // `<html lang>` 按地址（2026-12-07 i18n 第 2 期）：公开页是那一页的语言（`/zh/…` → `zh-CN`）；应用页（控制台、登录）与 SPA 外壳
  // 写 `en`——外壳在知道访客选哪种语言之前就已经是一份静态 HTML。第 3 期中文控制台：应用页的实际语言由 `AppIntlProvider` 在提交后补写
  // （为什么不在这里按界面语言写，见那里的注释）
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = LocaleTags.html(PageLanguage.ofPublicPage(pathname) ?? PageLanguage.DEFAULT);
  return (
    // suppressHydrationWarning：启动脚本在 React 接管前给 <html> 加了 data-theme，服务端 HTML 里没有，这是预期内的不一致（只管这一层）
    <html lang={lang} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Root() {
  const { stores } = Route.useRouteContext();
  // 接管后才读记住的主题选择（在构造器里读会让第一次渲染与预渲染 HTML 对不上），见 ThemeStore
  useEffect(() => stores.theme.start(), [stores]);
  return (
    <StoreContext.Provider value={stores}>
      <AppIntlProvider>
        <Outlet />
        <GlobalToast />
      </AppIntlProvider>
    </StoreContext.Provider>
  );
}
