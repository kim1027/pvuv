/**
 * 菜单里「当前项」的勾（设计稿 W2 主题菜单、W1 页脚语言切换、W0 账号菜单的 Language 共用同一个：16px、2.4 描边、brandText 色）。
 * 只是装饰（`aria-hidden`）：选中状态由所在按钮的 `aria-pressed` / 链接的 `aria-current` 告诉读屏。
 *
 * 2026-12-07 i18n 第 3 期抽出来：原来 `ThemeToggle` 与 `LanguageSwitch` 各写一份同样的 SVG，账号菜单是第三处。
 * 输出的标记与原来逐字相同（页脚的语言切换在预渲染的公开页里，不能多出差异）。
 */
export const CheckMark = () => (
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
);
