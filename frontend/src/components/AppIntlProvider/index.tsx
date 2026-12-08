import { useRouterState } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect } from 'react';
import { IntlProvider } from 'react-intl';
import { RichText } from '@/components/RichText';
import { AppLocale } from '@/core/locale';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';

/**
 * 全站的 react-intl 上下文（根路由包在最外层，2026-12-07 i18n 第 1 期，系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：
 *
 * - **公开页按地址**（`PageLanguage.ofPublicPage`）：预渲染的就是那种语言，接管时必须一致；访客选了别的界面语言也不换这一页；
 * - **应用页按访客选的界面语言**（`AppLocale.current()`，渲染前 `RouteGuards` 已 `prepare` 好，不闪英文）。
 *
 * observer：`AppLocale.current()` 是 MobX 可观察的，切语言时这一层跟着换文案。全站通用的富文本标签（`<b>`、`<code>`…）在 `RichText`。
 * 照 meme 的 `AppShell` 里那一层 `IntlProvider`；meme 的英文公开页固定英文、别的语言另包一层，本仓第 2 期的 `/zh` 页直接按地址在这一层给中文。
 */
export const AppIntlProvider: React.FC<{ children: React.ReactNode }> = observer(({ children }) => {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const language = PageLanguage.ofPublicPage(pathname) ?? AppLocale.current();

  // `<html lang>` 跟着这一层的语言（2026-12-07 i18n 第 3 期，中文控制台）：中文排版规则挂在 `:lang(zh)` 上（`tailwind.css`），
  // 读屏与浏览器翻译也按它判断。根路由的 `Document` 只按地址写（应用页写 `en`）——它是服务端渲染、浏览器接管的那份外壳，
  // 应用页的语言在接管前后才定（`RouteGuards` 里 `AppLocale.prepare`），在那里按界面语言写会与服务端的 HTML 对不上，而 `<html>` 上
  // 的 `suppressHydrationWarning` 会让 React 留着服务端的值、之后也不再改。所以在提交之后补写：依赖带上地址，`Document` 换页时
  // 按地址改回 `en` 的那一下（如从中文公开页进控制台）也会被这里改正。
  useEffect(() => {
    document.documentElement.lang = LocaleTags.html(language);
  }, [language, pathname]);

  return (
    <IntlProvider
      locale={LocaleTags.intl(language)}
      defaultLocale={LocaleTags.intl(LocaleTags.FALLBACK)}
      messages={AppLocale.messages(language)}
      defaultRichTextElements={RichText.TAGS}
    >
      {children}
    </IntlProvider>
  );
});
