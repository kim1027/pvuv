/**
 * 控制台外壳的文案：侧栏、顶条、通知条、新建站点（`layouts/ConsoleLayout`）、站点下的页面清单（`core/site/site-pages.ts`）、
 * 路由守卫的提示（`routes/-guards.ts`）。公开页的页头页脚在 `shell` 模块。
 */
export default {
  // 游客进控制台（设计稿 Main），toast 后送去登录页
  'console.guard.signIn': 'Sign in to see your sites',

  // ---- 站点下的页面（`core/site/site-pages.ts`，设计稿 MainV2 的 SITE_PAGES）：侧栏、面包屑、报表标题；purpose 是标题下「站点名 · purpose」----
  'console.sitePage.overview': 'Overview',
  'console.sitePage.pages': 'Pages',
  'console.sitePage.pages.purpose': 'which pages people read, where they land and where they leave',
  'console.sitePage.sources': 'Sources',
  'console.sitePage.sources.purpose': 'where human visitors come from, by channel, site and campaign',
  'console.sitePage.audience': 'Audience',
  'console.sitePage.audience.purpose': 'where people are and what they read on',
  'console.sitePage.quality': 'Traffic quality',
  'console.sitePage.quality.purpose': 'how much of the traffic is human, where the rest comes from and why it was caught',
  'console.sitePage.goals': 'Goals',
  'console.sitePage.goals.purpose': 'what counts as a conversion, how many humans convert, and which sources bring them',
  'console.sitePage.goals.action': '+ New goal',
  'console.sitePage.funnels': 'Funnels',
  'console.sitePage.funnels.purpose': 'the steps to a conversion and where people drop out',
  'console.sitePage.funnels.action': '+ New funnel',
  'console.sitePage.retention': 'Retention',
  'console.sitePage.retention.purpose': 'whether people come back, and which sources bring the ones who do',
  'console.sitePage.settings': 'Settings & code',

  // ---- 控制台各页的 `<title>`（`layouts/ConsoleLayout/document-title.ts`）：`{page}` 是页名，与侧栏、面包屑同一个 ----
  'console.documentTitle': '{page} — {brand}',

  // ---- 进控制台时等身份确认的进度条（`ConsolePending`）给读屏的名字 ----
  'console.loading': 'Loading the console',
  // 站点列表没加载出来（外壳顶部的提示条，正文是后端那句话）
  'console.sitesLoadFailed': 'Couldn’t load your sites',

  // ---- 顶条（设计稿 W0 Top strip）：面包屑与账号。Plan & usage 不属于哪个站点：面包屑是「Account › Plan & usage」（设计稿 10）----
  'console.crumb.label': 'Breadcrumb',
  'console.crumb.allSites': 'All sites',
  'console.crumb.account': 'Account',
  'console.crumb.billing': 'Plan & usage',
  'console.signOut': 'Sign out',
  'console.signedOut': 'Signed out',
  // 顶条账号菜单的 Language 一组（`AccountMenu`，设计稿 W0「账号菜单 + 语言」，2026-12-07 i18n 第 3 期）；语言名不进语言包（`LocaleTags.autonym`）
  'console.language.label': 'Language',
  'console.language.note': 'Saved to your account, on every device.',

  // ---- 侧栏（设计稿 W0 Sidebar / SidebarV2）。Flow v2：Help 改成 Contact support（没有帮助中心，就是一封邮件）----
  'console.sidebar.newSite': 'New site',
  'console.sidebar.navLabel': 'Console',
  'console.sidebar.yourSites': 'YOUR SITES',
  'console.sidebar.noSites': 'No sites yet',
  'console.sidebar.analytics': 'ANALYTICS',
  'console.sidebar.conversions': 'CONVERSIONS',
  'console.sidebar.installGuide': 'Install guide',
  'console.sidebar.contactSupport': 'Contact support',
  // 中间可滚动的站点区（SidebarV2 2026-12-08 `sitesNav`）的 aria-label
  'console.sidebar.sitesNavLabel': 'Your sites',
  // 「Find a site」筛选框（Notes OPEN 25，2026-12-08 用户「确认」：10 个站点起出现）。`{query}` 是去掉首尾空格后的输入
  'console.sidebar.findSite': 'Find a site',
  'console.sidebar.findClear': 'Clear search',
  'console.sidebar.findNoMatch': 'No sites match “{query}”',
  'console.sidebar.findReset': 'Clear',

  // ---- 侧栏底部的套餐块（`PlanBlock`，设计稿 W0 SidebarV2 / 10j / 10k）。`{used}` 是格式化好的数字，`{plan}` 是套餐名（不译）----
  'console.plan.beta': 'Beta',
  'console.plan.betaUsed': '{used} human pageviews this month',
  // 通知期（10k）：控制台通知条被关掉以后，日期仍然在这里
  'console.plan.betaEnds': 'Beta ends {date}, then Free',
  'console.plan.betaNoLimits': 'No limits during the beta',
  'console.plan.name': '{plan} plan',
  'console.plan.meterLabel': 'Human pageviews this month',
  // 矮窗口（< 720px）时收成一行的套餐块右侧（Notes OPEN 26，2026-12-08）：完整的句子挪进 title
  'console.plan.betaNoLimitsShort': 'No limits',
  'console.plan.betaEndsShort': 'Ends {date}',

  // ---- 内测通知期的通知条（`BetaNoticeStrip`，设计稿 10k · console strip；2026-12-04 产品负责人「提前一个月告诉用户」+「不发邮件」）----
  // `{after}` 是 `FreeBeta.afterText`（按套餐说之后怎样）；`<blue>` 是蓝色加粗
  'console.betaStrip.text': '<blue>The free beta ends on {date}.</blue> After that {after}.',
  'console.betaStrip.link': 'What changes →',
  'console.betaStrip.hide': 'Hide this notice',

  // ---- 新建站点弹窗（`NewSiteDialog`，设计稿 03c–03g）：1 名称 + 域名 → 2 嵌入代码 ----
  'console.newSite.formKicker': 'New site · step 1 of 2',
  'console.newSite.formTitle': 'Add a site',
  // 边缘发布失败（后端 50202，库已回滚，03f）：按钮改成「Try again」
  'console.newSite.edgeTitle': 'Couldn’t publish the site to the edge',
  'console.newSite.edgeBody':
    'Nothing was saved, so you can simply try again. If it keeps failing, check the server’s Cloudflare settings.',
  'console.newSite.otherTitle': 'Couldn’t add the site',
  // `{message}` 是后端那句话
  'console.newSite.otherBody': '{message} Nothing was saved.',
  'console.newSite.namePlaceholder': 'Recipe Corner',
  'console.newSite.domainsPlaceholder': 'recipes.example',
  // 子域名自动包含：边缘按「自身或子域名」匹配
  'console.newSite.domainsHint': 'One per line. Subdomains are included: example.com also covers www.example.com.',
  'console.newSite.adding': 'Adding…',
  'console.newSite.add': 'Add site →',
  // 第二步（03g）：`{head}` 传字面的 `<head>`，`<mono>` 是等宽小字
  'console.newSite.createdKicker': 'Site added · step 2 of 2',
  'console.newSite.createdTitle': 'Paste this into every page',
  'console.newSite.createdBody': 'Put it inside <mono>{head}</mono>. The first visits show up on the dashboard within a minute.',
  'console.newSite.openDashboard': 'Open dashboard →',
};
