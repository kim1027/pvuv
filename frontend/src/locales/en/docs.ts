/**
 * 文档的共用部分：目录（`core/docs/docs-catalog.ts`，导航、总览卡片、文末「Related」、页头页脚都读）、文档外壳（`layouts/DocsLayout`）、
 * 文档总览 `/docs`（`pages/DocsHub`）与安装指南（`pages/Docs`）。四篇功能文档各在 `docs-*.ts`。
 *
 * 约定（2026-12-07 i18n 第 1 期）：`{brand}` 是原来用 `SiteConfig.NAME` 拼进去的品牌；正文里写死的「Uvmeter」照原样留字面。
 * 代码、路径、属性名、`<head>` 这类会被当成标签或参数的字不进文案，由调用处作参数传（`{head}`、`{placeholder}`、`{method}`）。
 */
export default {
  // ---- 文档外壳（`layouts/DocsLayout`，设计稿 06）----
  // 面包屑与结构化数据 BreadcrumbList 里文档总览那一级
  'docs.layout.breadcrumb': 'Docs',
  'docs.layout.breadcrumbAria': 'Breadcrumb',
  // 左栏 `<nav>` 的 aria-label 与「DOCS」目录的小标题
  'docs.layout.navAria': 'Docs',
  'docs.layout.navTitle': 'Docs',
  'docs.layout.onThisPage': 'On this page',
  'docs.layout.updated': 'Updated <time>{date}</time> · {minutes} min read',
  'docs.layout.related': 'Related',
  'docs.layout.relatedTitle': '{title} →',
  // 节标题旁的 SOON 标签（`DocSection` 的 `soon`）
  'docs.layout.soon': 'Soon',

  // ---- 「脚本加载完再调用」小注（`ScriptReadyNote`，四篇共用；措辞以安装指南那段为准）。`{method}` 是 track / identify ----
  'docs.scriptReady':
    'The script loads with <code>defer</code>, so call <code>uvmeter</code> from click handlers or after the page has loaded. In code that might run earlier, write <code>window.uvmeter?.{method}(…)</code>: before the script is ready, <code>uvmeter</code> doesn’t exist yet.',

  // ---- 操作步骤的截图框（`components/HowToSteps`，KitV2 08；文档与工具页共用）----
  'docs.howTo.sample': 'Sample',
  'docs.howTo.openFull': 'Open full size ↗',

  // ---- 结尾卡（`EndCta`，设计稿 06）：`{pageviews}` 是免费档额度（`PlanCatalog.pageviewsText`）----
  'docs.endCta.title': 'Ready to see your own traffic?',
  'docs.endCta.titleSignedIn': 'Your dashboard is one paste away',
  'docs.endCta.text': 'Free up to {pageviews} human pageviews a month. Bots are never billed.',
  'docs.endCta.start': 'Start free →',
  'docs.endCta.signedIn': 'Open your sites →',

  // ---- 目录（设计稿 06h `DocsHub.dc.html` 的 DOCS 清单，逐字）----
  'docs.catalog.hub.nav': 'Overview',
  'docs.catalog.hub.kicker': 'DOCS',
  'docs.catalog.hub.blurb': 'What you can measure in Uvmeter and where to start.',
  'docs.catalog.install.nav': 'Install guide',
  'docs.catalog.install.kicker': 'SETUP',
  'docs.catalog.install.blurb':
    'Add one script tag to your site, check that visits arrive, and send your first event. Also: single-page apps, keeping pages out, the honeypot link, your own domain and cookies.',
  // 第六篇（2026-12-08，设计稿 06c 与 MainV2 的 DOCS 清单）
  'docs.catalog.clicks.nav': 'Button clicks & forms',
  'docs.catalog.clicks.kicker': 'EVENTS',
  'docs.catalog.clicks.blurb': 'Send an event from a button or a form, see outbound link clicks without code, and turn any click into a goal.',
  'docs.catalog.goals.nav': 'Goals & revenue',
  'docs.catalog.goals.kicker': 'CONVERSIONS',
  'docs.catalog.goals.blurb':
    'Turn a page or an event into a goal, add revenue, and see which sources bring the people who convert. Conversions from bots are kept apart.',
  'docs.catalog.funnels.nav': 'Funnels',
  'docs.catalog.funnels.kicker': 'CONVERSIONS',
  'docs.catalog.funnels.blurb': 'Line up 2 to 8 steps, in one visit or within 7 days, and see where people drop off on the way.',
  'docs.catalog.users.nav': 'Signed-in users & retention',
  'docs.catalog.users.kicker': 'PEOPLE',
  'docs.catalog.users.blurb': 'Call identify() after sign-in and reset() after sign-out, then read weekly cohorts and who comes back.',
  'docs.catalog.traffic.nav': 'Traffic sources & quality',
  'docs.catalog.traffic.kicker': 'REPORTS',
  'docs.catalog.traffic.blurb':
    'Channels, UTM campaigns, entry and exit pages, your audience, the clean / suspect / bot / crawler split, the last 30 minutes, and filters.',

  // ---- 文档总览 `/docs`（`pages/DocsHub`，设计稿 06h）。title 品牌在前（导航页，不选词，见 `DocsHubSeo`）----
  'docs.hub.title': '{brand} Docs: Install, Goals, Funnels and Reports',
  'docs.hub.h1': '{brand} docs',
  'docs.hub.description':
    'Guides for {brand}: add the script, track goals and revenue, set up funnels, follow signed-in users and read your traffic and bot reports.',
  // 首段直接回答「能量什么、从哪开始」，首句带品牌（`docs/seo/2026-12-07-docs-guides-serp.md` §1）
  'docs.hub.lead':
    'In Uvmeter, you can measure how many real people visit your site, where they come from, what they convert on and whether they come back, with bots and crawlers counted apart. Start by adding the script to your site, then set up goals, funnels and signed-in users, and learn to read the reports.',
  'docs.hub.updated': 'Updated <time>{date}</time> · {count} guides',
  'docs.hub.guidesAria': 'Guides',
  'docs.hub.startHere': 'Start here',
  'docs.hub.read': 'Read →',
  'docs.hub.readAria': 'Read: {title}',

  // ---- 安装指南 `/docs/install-analytics-script`（`pages/Docs`，设计稿 06）----
  // 主词 add analytics script to website 进 title 与 H1（`docs/seo/2026-12-03-docs-pricing-serp.md`）；长尾各做一个问句 H2
  'docs.install.seo.title': 'How to Add an Analytics Script to Your Website — {brand}',
  'docs.install.seo.h1': 'Add the {brand} analytics script to your website',
  'docs.install.seo.description':
    'Add one script tag to count real visitors. {brand} labels every pageview clean, suspect, bot or crawler at the edge. Custom events, SPAs, exclusions.',
  'docs.install.lead':
    'To add Uvmeter to your website, paste one script tag into the {head} of every page. Within a minute your first visit shows up on the dashboard, already labelled clean, suspect, bot or crawler.',

  'docs.install.toc.paste': 'Paste the script',
  'docs.install.toc.check': 'Check it works',
  'docs.install.toc.events': 'Custom events',
  'docs.install.toc.spa': 'Single-page apps',
  'docs.install.toc.exclude': 'Exclude pages',
  'docs.install.toc.honeypot': 'Honeypot link',
  'docs.install.toc.domain': 'Your own domain',
  'docs.install.toc.cookies': 'Cookies',
  'docs.install.toc.reference': 'Reference',

  // #paste：访客看到占位符（`{placeholder}` = YOUR_SITE_ID），已登录填所选站点
  'docs.install.paste.title': 'Where do I paste the script?',
  'docs.install.paste.p1': 'Inside {head}, on every page you want counted. The tag is the same for every page; only the site ID changes between sites.',
  'docs.install.paste.showing': 'Showing the code for',
  'docs.install.paste.siteLabel': 'Site',
  'docs.install.paste.noSites': 'You have no sites yet. Add one to get a site ID, and the code below fills itself in.',
  'docs.install.paste.addSite': 'Add a site',
  // 代码框的等宽小标题；`{head}` 是大写的 <HEAD>
  'docs.install.paste.codeLabel': 'HTML · PASTE IN {head}',
  'docs.install.paste.copiedSite': 'Copied the code for {site}',
  'docs.install.paste.copiedPlaceholder': 'Copied. Replace {placeholder} before you paste it',
  'docs.install.paste.replace':
    'Replace <code>{placeholder}</code> with the 8-character ID from your site’s <bc>Settings & code</bc> page. <link>Sign in</link> and this page fills it in for you.',
  'docs.install.paste.card.html': 'Any HTML site',
  'docs.install.paste.card.html.text': 'Paste the tag into the shared header template, or into every page’s {head}.',
  'docs.install.paste.card.wordpress': 'WordPress',
  'docs.install.paste.card.wordpress.text':
    'Use a plugin that adds code to the header on every page, or your theme’s <code>header.php</code> (a child theme survives updates).',
  'docs.install.paste.card.apps': 'React, Vue and other apps',
  'docs.install.paste.card.apps.text':
    'Put it in the HTML shell every route shares (<code>index.html</code> or the root layout). Route changes are counted for you.',

  // #check：按顺序排查的五条；第 5 条是订阅的 200% 上限（2026-12-03「设置上限」）
  'docs.install.check.title': 'How do I know it’s working?',
  'docs.install.check.p1':
    'Open your site in an ordinary browser window, then open the site’s dashboard. The visit appears within about a minute. Nothing yet? Check these, in order:',
  'docs.install.check.tag': 'The tag is on the page: in your browser’s developer tools, the Network tab shows <code>insight.js</code> loading.',
  'docs.install.check.domain': 'The page’s domain is on the site’s list in <b>Settings & code</b>. Visits from other domains are dropped.',
  'docs.install.check.blocker': 'An ad blocker or privacy extension isn’t blocking the script. Try a window without extensions.',
  'docs.install.check.automated':
    'You aren’t testing with an automated browser. Those visits are counted as bots, so they won’t appear in the human numbers.',
  'docs.install.check.cap': 'Your account hasn’t reached twice its plan this month. At 200% collection pauses until the 1st; <b>Plan & usage</b> says so.',

  // #events（长尾 track custom events javascript）；末尾两句链到搬走的 Goals / Signed-in users 两篇
  // 2026-12-08 H2 带上 custom events（seo:live：这个词只在 description 里），仍问注册与购买（设计稿 SeoCopyReview）
  'docs.install.events.title': 'How do I track custom events, like signups and purchases?',
  'docs.install.events.p1':
    'Call <code>uvmeter.track</code> with an event name and, if you like, a few properties. Pageviews, time on page and clicks on links to other sites are recorded without any code.',
  'docs.install.events.limits':
    'Event names are up to 64 characters; properties up to 20, each a string, number, true/false or null. Events carry the same verdict as the visit they came from.',
  // 进第六篇的链接，锚文本是那一页的主词
  'docs.install.events.clicks': 'Tracking a button click or a form submission? See <link>how to track button clicks</link>.',
  'docs.install.events.goals': 'To count an event as a conversion, with revenue, see <link>conversion goals and revenue</link>.',
  'docs.install.events.users': 'To tie visits to the people signed in to your site, see <link>signed-in users and retention</link>.',

  'docs.install.spa.title': 'Does it count pageviews in single-page apps?',
  'docs.install.spa.p1':
    'Yes, by default. When your app changes the address without reloading, that counts as a new pageview, and time on the previous page is closed off. If your router already reloads pages, or you want to count views yourself, turn it off:',

  'docs.install.exclude.title': 'How do I keep pages out of my stats?',
  'docs.install.exclude.p1':
    'List their paths in <code>data-exclude</code>, separated by commas. <code>*</code> matches anything, and nothing is sent from those pages.',

  // #honeypot（长尾 exclude bot traffic）
  'docs.install.honeypot.title': 'How do I exclude bot traffic with a honeypot link?',
  'docs.install.honeypot.p1':
    'Bot traffic is labelled and kept out of your numbers without any setup. A honeypot adds one more trap: a link people can’t see or reach, so anything that clicks it is a script, and that visit is counted as a bot.',
  'docs.install.honeypot.note': 'Keep it out of keyboard and screen-reader reach as shown, so no real reader lands on it.',

  // #domain（SOON）：经代理后网络检查失效，所以不推荐，如实写；与首页 FAQ「Will ad blockers stop it?」一致
  'docs.install.domain.title': 'Can I serve the script from my own domain?',
  'docs.install.domain.p1':
    'Not yet in a way we recommend. <code>data-api</code> can send visits through your own domain, but through a proxy every visit seems to come from the proxy’s network, so the network checks that catch datacenter bots stop working. A supported setup that keeps them is planned.',

  // #cookies：不说 cookieless；与隐私政策说法一致
  'docs.install.cookies.title': 'Does Uvmeter use cookies?',
  'docs.install.cookies.p1':
    'Yes, one. The script sets a first-party cookie, <code>_hm_vid</code>, holding a random visitor ID for 13 months, with a copy in local storage, and keeps the current session in local storage too. Nothing is shared across other websites, and no fingerprint is taken. Whether you need your visitors’ consent depends on where they live; the <link>Privacy Policy</link> lists exactly what is stored.',

  // #reference：表头与说明列（第一列是代码，留在 `DocsContent.REFERENCE`）
  'docs.install.reference.title': 'Reference',
  'docs.install.reference.option': 'OPTION',
  'docs.install.reference.does': 'WHAT IT DOES',
  'docs.install.reference.site': 'Required. Your site’s 8-character ID. Without it nothing is sent.',
  'docs.install.reference.spa': 'Stop counting address changes in single-page apps as pageviews (on by default).',
  'docs.install.reference.exclude': 'Comma-separated paths not to track; * matches anything.',
  'docs.install.reference.honeypot': 'Put on a hidden link: a click on it marks the visit as a bot.',
  'docs.install.reference.track': 'Record a custom event. Name up to 64 characters.',
  'docs.install.reference.revenue': 'Event properties a revenue goal reads: the amount as a number and a 3-letter currency code like USD.',
  'docs.install.reference.identify': 'Attach your own user ID to this visitor’s next events.',
  'docs.install.reference.reset': 'Forget the user ID and start a new session (on sign-out).',
};
