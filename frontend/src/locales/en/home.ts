/**
 * 首页 `/` 的文案（`pages/Home`，设计稿 01 Home，2026-12-07 改版为「只算真人的网站统计 + 转化追踪」）：`<head>`、各节、FAQ（同时进 FAQPage 结构化数据）、收尾。
 * 品牌名写 `{brand}`；句中的站内链接写 `<link>…</link>`，去向由调用处给。
 * 诚实规则（设计稿保留的）：不写 guaranteed、不点名竞品、不说 cookieless、不写自托管；广告防护上线前不提（用户「AdSense 先不提，等我们把功能上了」）。
 */
export default {
  // ---- <head>（选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.3）：title 58 字符、description 152 字符（≤ 160）----
  'home.seo.title': 'Web Analytics & Conversion Tracking Without Bots — {brand}',
  'home.seo.description':
    'Web analytics and conversion tracking that count only humans. {brand} checks every pageview for bots, then tracks goals, revenue, funnels and retention.',

  // 首屏主按钮与收尾横幅的按钮同一句
  'home.startFree': 'Start free →',
  'home.soon': 'Soon',

  // ---- 首屏：唯一的 H1 + 两句直接回答（GEO：第一句是什么、怎么做到；第二句带 conversion analysis）----
  'home.hero.kicker': 'Web analytics · Conversion tracking',
  'home.hero.title': 'Web analytics and conversion tracking that count only humans',
  'home.hero.lead':
    '{brand} is web analytics that checks every pageview for bots and crawlers, so only real visitors reach your numbers. For conversion analysis, make any event or page a goal with revenue, build funnels to see where people drop off, and follow who comes back with retention cohorts.',
  'home.hero.seeHow': 'See how it works',
  // v2：不做自托管（2026-12-03），改报免费额度；`{pageviews}` 是 `10,000` 这类千分位写法
  'home.hero.note': 'One script tag. Free up to {pageviews} human pageviews a month — no card.',
  // 示意卡（明确标 SAMPLE DATA）：右上从「Kept away from your ads」改成「Not counted」，底部从 TOP SIGNALS 换成目标
  'home.hero.sample.kicker': 'EXAMPLE.COM · LAST 7 DAYS',
  'home.hero.sample.tag': 'Sample data',
  'home.hero.sample.human': 'Human pageviews',
  'home.hero.sample.notCounted': 'Not counted',
  'home.hero.sample.qualityLabel': 'Traffic quality: clean {clean}%, suspect {suspect}%, bot {bot}%, crawler {crawler}%',
  'home.hero.sample.goals': 'GOALS · HUMAN VISITORS ONLY',
  'home.hero.sample.signup': 'Signup',
  'home.hero.sample.purchase': 'Purchase',
  'home.hero.sample.botConversions': '21 conversions from bots not counted.',
  'home.hero.sample.caption': 'Illustrative numbers. Your dashboard shows your own traffic.',

  // ---- How it works：三步都已上线（改版前第 3 步是广告防护 SOON）；第 1 步不说「no cookies banner tricks」（确实种一个一方 cookie）----
  'home.how.kicker': 'How it works',
  'home.how.title': 'How does {brand} work?',
  'home.how.lead':
    'Add one script tag. Every pageview is checked before it reaches a report, and goals, funnels and retention are worked out from the same human-only visits.',
  'home.how.step1.title': 'Add one script tag',
  'home.how.step1.text':
    'Paste the snippet into your site’s head. It reports pageviews, your events and a few yes/no browser signals — never raw fingerprints. The <link>install guide</link> covers every setup.',
  'home.how.step2.title': 'Every visit gets a verdict',
  'home.how.step2.text':
    'A 0–100 score and a verdict: clean, suspect, bot or crawler. Only clean visits count; the rest are listed beside them, not thrown away.',
  'home.how.step3.title': 'Measure what converts',
  'home.how.step3.text':
    'Turn signups and purchases into goals, line up the steps into a funnel, and see which sources and campaigns bring people who stay.',

  // ---- 机器人一节：次词 website analytics with bot detection 放在导语里；第三层（跨访问的每日分析）还没做，标 SOON ----
  'home.detection.kicker': 'Bot detection',
  'home.detection.title': 'How are bots kept out of my numbers?',
  'home.detection.lead':
    '{brand} is website analytics with bot detection built in: some bots give themselves away on a single request, others only when you look at many visits together. Search engines and other crawlers that say who they are are counted apart, by name.',
  'home.detection.browser.title': 'In the browser',
  'home.detection.browser.text':
    'Automation flags, leftover headless-browser globals, device and screen contradictions, honeypot links real readers never click.',
  'home.detection.edge.title': 'At the edge',
  'home.detection.edge.text':
    'Datacenter networks, missing browser fetch headers, protocol details — read on Cloudflare’s network, where the client can’t fake them.',
  'home.detection.visits.title': 'Across all visits',
  'home.detection.visits.text': 'A daily pass looks for clusters and sudden spikes from one network or source, and re-scores the visits it finds.',
  // 三层识别下面那一行（设计稿 01 link slot → T4，2026-12-07）：链到爬虫 UA 工具页，锚文本带它的主词
  'home.detection.crawlerLink':
    'Wondering about a user agent in your logs? Paste it into the free <link>crawler user agent checker</link> to see whether {brand} counts it as a crawler, and which one.',

  // ---- 报表一节（原「Analytics」）：每条加粗的名字用 `<b>`；与文档「Traffic sources & quality」同一说法 ----
  'home.reports.kicker': 'Reports',
  'home.reports.title': 'What reports do I get?',
  'home.reports.intro': 'The numbers you already rely on, counted for humans only. A filter set on one report stays on as you move to the next.',
  'home.reports.docsLink': 'See how to read the <link>traffic sources report</link>.',
  'home.reports.point.pages': '<b>Pages</b> — views, visitors and real time on page from the tab’s visibility',
  'home.reports.point.sources': '<b>Sources</b> — channels, referring sites, UTM campaigns and ad click ids',
  'home.reports.point.audience': '<b>Audience</b> — countries, devices, browsers and languages',
  'home.reports.point.quality': '<b>Traffic quality</b> — what was not counted, which crawlers, why, and from which networks',
  'home.reports.point.live': '<b>Last 30 minutes</b> — who is on the site right now',
  'home.reports.point.domains': '<b>Several domains</b> and subdomains in one site',

  // ---- 转化一节：四张卡各链到讲它的文档，链接文字带词（track conversion goals · build a conversion funnel · retention cohorts …）----
  'home.conversions.kicker': 'Conversions',
  'home.conversions.title': 'How do I track conversions and revenue?',
  'home.conversions.lead':
    'Pick the page or event that means “it worked”, and {brand} counts the human visitors who reached it. A conversion rate is converted human visitors ÷ human visitors, so bot signups and fake checkouts never lift it.',
  'home.conversions.goals.title': 'Goals',
  'home.conversions.goals.text': 'Any event or page becomes a goal with its own conversion rate, by source and campaign.',
  'home.conversions.goals.link': 'Track conversion goals →',
  'home.conversions.revenue.title': 'Revenue',
  'home.conversions.revenue.text': 'Send an amount with an event and see revenue per goal and per source — human purchases only.',
  'home.conversions.revenue.link': 'Track revenue →',
  // 2026-12-08 「drop off」进标题（§1 的 H2 清单），不另起一节：卡片 H3 带上它（设计稿 Notes OPEN 28）
  'home.conversions.funnels.title': 'Funnels: where visitors drop off',
  'home.conversions.funnels.text': 'Line up the steps from landing to purchase and see how many people drop off at each one.',
  'home.conversions.funnels.link': 'Build a conversion funnel →',
  'home.conversions.retention.title': 'Retention',
  'home.conversions.retention.text': 'Weekly cohorts show who comes back — by visitor, or by your own user id once people sign in.',
  'home.conversions.retention.link': 'Retention cohorts for logged-in users →',
  // 四张卡下面那一行（设计稿 01 link slot → T2 / T3，2026-12-07）：两张计算器工具页，锚文本带各自的主词
  'home.conversions.toolsLine':
    'Working from numbers you already have? Try the free <rate>conversion rate calculator</rate> or the <funnel>conversion funnel calculator</funnel>.',

  // ---- 隐私一节（次词 privacy-friendly web analytics 作 H2）：与隐私政策同一套事实，不写 cookieless ----
  'home.privacy.kicker': 'Privacy',
  'home.privacy.title': 'Is it privacy-friendly web analytics?',
  'home.privacy.intro':
    'Yes, by design: {brand} keeps what it needs to count humans and nothing more. The <link>Privacy Policy</link> lists everything it keeps.',
  'home.privacy.point.ip': 'IP addresses hashed at the edge — never stored',
  'home.privacy.point.signals': 'Yes/no browser signals, never raw fingerprints',
  'home.privacy.point.cookie': 'One first-party cookie on your own site, nothing shared across sites',
  'home.privacy.point.retention': 'Raw visits deleted after 24 months, on every plan',

  // ---- UTM 一节：首页只链这一个工具；参数名是代码 ----
  'home.campaigns.kicker': 'Campaigns',
  'home.campaigns.title': 'How do I tag links for email, social and ads?',
  'home.campaigns.text':
    'Add <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code> to the link. The <link>free UTM builder</link> writes the link for you and shows which channel the visit will count in.',
  'home.campaigns.button': 'Open the UTM builder →',

  // ---- 价格栏（Flow v2，在 FAQ 之前）：`{pageviews}` 千分位写法，`{price}` 是格式化好的美元金额 ----
  'home.pricing.kicker': 'Pricing',
  'home.pricing.title': 'You pay for humans. Bots are on us.',
  'home.pricing.text': 'Plans count only clean pageviews. Suspect visits, bots and crawlers are shown on your dashboard but never billed.',
  'home.pricing.freePageviews': '{pageviews} human pageviews / month',
  'home.pricing.from': 'from {price}',
  'home.pricing.yearly': 'a month, or {price} a year',
  'home.pricing.compare': 'Compare plans →',

  // ---- FAQ（页面与 FAQPage 结构化数据同一份；`.link` 是答案里要变成站内链接的那几个字，必须与答案里的字一模一样）----
  // 2026-12-07 改版：去掉 AdSense 两问与「What counts as invalid traffic?」，换成统计 + 转化的三问
  'home.faq.kicker': 'FAQ',
  'home.faq.title': 'Questions people ask',
  'home.faq.bots.question': 'Does {brand} count bots in my visitors or conversions?',
  'home.faq.bots.answer':
    'No. Every number — visitors, pageviews, goals, revenue, funnels, retention — counts only visits judged clean. Suspect visits, bots and crawlers are shown separately in Traffic quality, so you can see what was left out and why.',
  'home.faq.rate.question': 'How is a conversion rate worked out?',
  'home.faq.rate.answer':
    'Human visitors who reached the goal ÷ all human visitors in the same period. A visitor who converts twice counts once in the rate; the conversion count shows both.',
  'home.faq.spa.question': 'Does it work with single-page apps?',
  'home.faq.spa.answer':
    'Yes. Page changes made with the browser’s history API are counted as pageviews by default, so React, Vue and similar apps need no extra code. The install guide shows how to turn it off.',
  'home.faq.spa.link': 'install guide',
  'home.faq.data.question': 'Where is my data kept?',
  'home.faq.data.answer':
    'Visits are collected on Cloudflare’s network and stored in {brand}’s database. IP addresses are hashed at the edge and never stored, and raw visits are deleted after 24 months. The Privacy Policy lists everything we keep.',
  'home.faq.data.link': 'Privacy Policy',
  // 答案偏离设计稿（设计稿写「可以经自己域名的小代理转发」）：安装指南写明代理会让网络层检测失效、暂不推荐，两页不能互相矛盾
  'home.faq.blockers.question': 'Will ad blockers stop it?',
  'home.faq.blockers.answer':
    'Some might. Serving the script from your own domain, so it isn’t on shared blocklists, is planned. A do-it-yourself proxy works today but weakens bot detection; the install guide explains why.',
  'home.faq.blockers.link': 'install guide',

  // ---- 收尾横幅（与 T1 工具页共用 `ClosingBand`）：登录多了邮箱 + 密码（2026-12-05），文案带上 email ----
  'home.closing.title': 'See your human traffic and conversions this week',
  'home.closing.text': 'Sign in with Google or email, add your site, paste one line. Free to start.',
};
