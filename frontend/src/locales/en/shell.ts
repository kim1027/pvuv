/**
 * 公开页外壳的文案：页头（`layouts/PublicLayout/SiteHeader`）、页脚（`SiteFooter`）、进入控制台的入口（`EntryLink` 的两种说法）、
 * 主题切换（`components/ThemeToggle`，公开页页头与控制台顶条共用）。控制台外壳在 `console` 模块。
 */
export default {
  // ---- 页头（设计稿 W1）：Product · Docs · Pricing；法律页只从页脚链出 ----
  'shell.header.navLabel': 'Main',
  'shell.header.homeLabel': '{brand} home',
  'shell.header.product': 'Product',
  'shell.header.docs': 'Docs',
  'shell.header.pricing': 'Pricing',
  'shell.header.getStarted': 'Get started →',
  // 访客看到「Sign in」；已登录换成「Open console」（设计稿写死了文字、只换了去向，这里不照抄：已登录还写 Sign in 说不通）
  'shell.entry.signIn': 'Sign in',
  'shell.entry.openConsole': 'Open console',

  // ---- 页脚（设计稿 W1，2026-12-07 版本 `1796628523-cca9`）----
  // 一句话随首页新定位改写（同日），广告防护上线前不提（用户「AdSense 先不提，等我们把功能上了」）
  'shell.footer.tagline': 'Web analytics and conversion tracking that count only humans. Bots and crawlers are listed apart, never mixed in.',
  'shell.footer.product': 'Product',
  'shell.footer.home': 'Home',
  'shell.footer.pricing': 'Pricing',
  'shell.footer.docs': 'Docs',
  'shell.footer.allDocs': 'All docs',
  'shell.footer.tools': 'Tools',
  'shell.footer.legal': 'Legal',
  'shell.footer.terms': 'Terms of Service',
  'shell.footer.privacy': 'Privacy Policy',
  'shell.footer.contact': 'Contact',
  // 页脚语言切换的名字（2026-12-07 i18n 第 2 期，设计稿 W1）；各语言的名字本身不进语言包（`LocaleTags.autonym`）
  'shell.footer.language': 'Language',

  // ---- 主题切换（设计稿 W2 ThemeToggle）：`{choice}` 是当前选项名；`{mode}` 是 System 此刻解析成的 light / dark ----
  'shell.theme.button': 'Theme: {choice}',
  'shell.theme.legend': 'Theme',
  'shell.theme.system': 'System',
  'shell.theme.light': 'Light',
  'shell.theme.dark': 'Dark',
  'shell.theme.systemNow': 'System follows your device — {mode, select, light {light} other {dark}} right now.',
};
