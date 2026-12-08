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

  // ---- 分享卡（设计稿 W6，2026-12-08）：`public/og/default.png` 上的字与它的替代文字（og:image:alt / twitter:image:alt）----
  // 卡片上的字放语言包、不写在出图脚本里：中英两张同一套版式只差字，译文与英文在同一处对照、过同一个 `locales:check`；alt 是卡片那句话（meme 的规则），
  // 三条挨着放，改了卡片上的字就同时改 alt，再 `bun run og:cards` 重拍。标题与首页 H1 现在同一句，但不引用 `home.hero.title`：
  // H1 跟着选词改，卡片跟着设计稿改（中文 H1 就已经和中文卡片不是一句）。`<em>` 是标成 brand-text 色的那一段（出图脚本处理，见 `scripts/og`）。
  'shell.ogImageAlt': '{brand}: web analytics and conversion tracking that count only humans.',
  'shell.ogCard.title': 'Web analytics and conversion tracking that <em>count only humans</em>',
  'shell.ogCard.lead': 'Every pageview is checked for bots and crawlers. Goals, revenue, funnels and retention come from real visitors only.',

  // ---- 主题切换（设计稿 W2 ThemeToggle）：`{choice}` 是当前选项名；`{mode}` 是 System 此刻解析成的 light / dark ----
  'shell.theme.button': 'Theme: {choice}',
  'shell.theme.legend': 'Theme',
  'shell.theme.system': 'System',
  'shell.theme.light': 'Light',
  'shell.theme.dark': 'Dark',
  'shell.theme.systemNow': 'System follows your device — {mode, select, light {light} other {dark}} right now.',
};
