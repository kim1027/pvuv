import { useRouterState } from '@tanstack/react-router';
import { useRef } from 'react';
import { useIntl } from 'react-intl';
import { AppLocale } from '@/core/locale';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';
import { Link } from '@/core/router';

/**
 * 页脚的语言切换（设计稿 W1「W1 Language switch」，2026-12-07 i18n 第 2 期）：底部一行右侧，原生 `<details>` 披露、向上展开
 * （页脚在页面最底，向下会出屏）。
 *
 * - 每一项都是**真链接**，指向**同一页的另一种语言**（`/pricing` ⇄ `/zh/pricing`），带 `hreflang` 与 `lang`。`<details>` 收起时链接也在
 *   SSR HTML 里，爬虫能沿着走到另一种语言（hreflang 之外的第二条路，系统设计 §2）。所以不用 ThemeToggle 那种「打开才进 DOM」的菜单。
 * - 语言名各用自己的文字写（`LocaleTags.autonym`），当前项打勾、`aria-current="page"`。
 * - 点了记下选择（`AppLocale.remember`）：将来控制台有中文时按它切（第 3 期）。打开中文页本身也会记（`LanguageLayout`），这里补上「切回英文」。
 * - 不按 IP / 浏览器语言自动跳转（系统设计 §1：只给入口，不强跳）。
 * - 不是有各语言版本的公开页（或只有一种语言已发布）时不画。
 */
const LanguageSwitch = () => {
  const intl = useIntl();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const details = useRef<HTMLDetailsElement>(null);
  const alternates = PageLanguage.alternates(pathname);
  if (alternates.length < 2) return null;

  const current = PageLanguage.ofPublicPage(pathname) ?? PageLanguage.DEFAULT;
  const label = intl.formatMessage({ id: 'shell.footer.language' });
  return (
    <details ref={details} className="relative">
      <summary
        aria-label={label}
        className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-btn border border-line px-3 text-[13px] text-body hover:border-field hover:text-ink [&::-webkit-details-marker]:hidden"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span lang={LocaleTags.html(current)}>{LocaleTags.autonym(current)}</span>
        <span aria-hidden="true" className="text-[10px] text-muted">
          ▲
        </span>
      </summary>
      <nav
        aria-label={label}
        className="absolute right-0 bottom-[calc(100%+6px)] z-20 flex min-w-[180px] flex-col gap-0.5 rounded-btn border border-line bg-surface p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.28)]"
      >
        {alternates.map(({ language, path }) => {
          const on = language === current;
          const tag = LocaleTags.html(language);
          return (
            <Link
              key={language}
              // 故意指向另一种语言：不按当前语言改写（`LocalizeOption`）。加了前缀的地址也在路由树里，只是类型上算不出来
              localize={false}
              to={path as '/'}
              hrefLang={tag}
              lang={tag}
              aria-current={on ? 'page' : undefined}
              onClick={() => {
                AppLocale.remember(language);
                details.current?.removeAttribute('open');
              }}
              className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm text-ink no-underline hover:bg-raised"
            >
              <span className="flex-auto">{LocaleTags.autonym(language)}</span>
              {on ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="text-brand-text"
                >
                  <path d="M5 12l5 5 9-10" />
                </svg>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </details>
  );
};

export default LanguageSwitch;
