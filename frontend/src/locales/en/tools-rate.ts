/**
 * 免费工具页 `/conversion-rate-calculator`（工具页 T3，`pages/ToolConversionRate`）的文案：设计稿 `ToolConversionRate` /
 * `ConversionRateCard`，版本 `1796634678-b5fd`（2026-12-07 用户「确认」，画板里的文案就是上线文案）；选词存档 `docs/seo/2026-12-07-tool-pages-serp.md` §2。
 *
 * 口径以 15 Goals 为准（`core/tools/conversion-math.ts` 文件头）；示例数字都是 SAMPLE，由 `ToolConversionRateContent` 的示例算出来再填进句子，
 * 不在这里手写。工具页共用的字（FREE TOOL、Related、Copy results…）在 `tools.common.*`。
 */
export default {
  // ---- head（`ToolConversionRateSeo`）----
  // 58 字符
  'tools.rate.seo.title': 'Conversion Rate Calculator for Websites & Stores — {brand}',
  // 唯一的 H1
  'tools.rate.seo.h1': 'Conversion rate calculator for websites and online stores',
  // 151 字符
  'tools.rate.seo.description':
    'Divide conversions by visitors to get your conversion rate, add sales to see revenue per visitor, and see how bots hidden in the visitor count skew it.',
  'tools.rate.seo.appName': '{brand} conversion rate calculator',

  // ---- 首屏两句直接回答 ----
  'tools.rate.intro.lead':
    'How to calculate conversion rate: divide conversions by visitors and multiply by 100. Enter your visitors and conversions to get the rate, and add revenue to see revenue per visitor and the average order. The calculator counts people, not sessions, like {brand}’s Goals report, and shows how much bots hidden in the visitor count can pull the rate down.',

  // ---- 计算器左栏（`RateFieldsForm`）----
  'tools.rate.card.label': 'Conversion rate calculator',
  'tools.rate.card.required': '· required',
  'tools.rate.card.visitors': 'Visitors',
  'tools.rate.card.visitorsHint': 'People, not sessions: each browser once in the period.',
  'tools.rate.card.conversions': 'Conversions',
  'tools.rate.card.conversionsHint': 'Signups, purchases, form sends — in the same period.',
  // 设计稿 T3b 的琥珀色提示：标题之后接一个空格再接正文（`HintNote` 不自动加空格）
  'tools.rate.more.title': 'More conversions than visitors.',
  'tools.rate.more.text':
    ' You’re probably counting purchases, not people: someone who buys twice is two conversions but one visitor. {brand}’s rate counts each converting visitor once, so it stays at 100% or below.',
  'tools.rate.card.revenueGroup': 'Revenue',
  'tools.rate.card.revenueGroupHint': '· optional, for online stores',
  'tools.rate.card.revenue': 'Revenue',
  'tools.rate.card.revenueHint': 'All sales from those conversions.',
  'tools.rate.card.currency': 'Currency',
  'tools.rate.card.currencyHint': '3 letters.',
  'tools.rate.card.botsGroup': 'What if some visitors were bots?',
  'tools.rate.card.botsGroupHint': '· optional',
  'tools.rate.card.bots': 'Share of visitors that were bots',
  'tools.rate.card.botsHint': 'A guess, 0–95. {brand}’s Traffic quality report shows the real share for your site.',
  // 各框的红字（设计稿 T3a / T3d 与各框的规则）
  'tools.rate.error.format': 'Whole numbers only, like 6,666.',
  'tools.rate.error.tooBig': 'Up to 1 trillion.',
  'tools.rate.error.zeroVisitors': 'At least 1 — the rate is divided by it.',
  'tools.rate.error.revenue': 'A number, like 1,653 or 1,653.50.',
  'tools.rate.error.currency': '3 letters, like USD.',
  'tools.rate.error.bots': 'Between 0 and {max}%.',
  // 「Try an example:」的四个名字
  'tools.rate.example.signup': 'Signups',
  'tools.rate.example.shop': 'Online store',
  'tools.rate.example.lead': 'Lead form',
  'tools.rate.example.newsletter': 'Newsletter',

  // ---- 计算器右栏（`RateResult`）----
  'tools.rate.result.kicker': 'Conversion rate',
  'tools.rate.wait.empty': 'Enter your visitors and conversions for the same period — a week, a month or a campaign.',
  'tools.rate.wait.fix': 'Fix the field marked in red to see the rate.',
  'tools.rate.wait.visitors': 'Add the number of visitors.',
  'tools.rate.wait.conversions': 'Add the number of conversions.',
  'tools.rate.result.line': '{conversions} conversions from {visitors} visitors.',
  'tools.rate.result.perVisitor': 'Revenue per visitor',
  'tools.rate.result.averageOrder': 'Average order',
  'tools.rate.result.humans': 'Over human visitors only',
  'tools.rate.result.humansLine':
    'If {share}% of the {visitors} visitors were bots, {humans} were people, and {conversions} conversions from them is {rate}. Assumes none of the bots converted; fake signups from bots would lower it again.',
  'tools.rate.result.copied': 'Results copied',
  'tools.rate.result.foot':
    'Conversion rate = conversions ÷ visitors × 100. Revenue per visitor = revenue ÷ visitors. Average order = revenue ÷ conversions.',
  // 「Copy results」复制出去的几行（「名字<Tab>值」，贴进表格软件就是两列）
  'tools.rate.copy.visitors': 'Visitors',
  'tools.rate.copy.conversions': 'Conversions',
  'tools.rate.copy.rate': 'Conversion rate',
  'tools.rate.copy.revenue': 'Revenue',
  'tools.rate.copy.perVisitor': 'Revenue per visitor',
  'tools.rate.copy.averageOrder': 'Average order',
  'tools.rate.copy.humans': 'Over human visitors only (estimate, {share}% bots)',

  // ---- #formula「What is the conversion rate formula?」（示例一列由网店示例算出来）----
  'tools.rate.formula.title': 'What is the conversion rate formula?',
  'tools.rate.formula.p1':
    'Divide the number of conversions by the number of visitors in the same period, then multiply by 100. A conversion is whatever you count as success: a signup, a purchase, a form sent.',
  'tools.rate.formula.p2':
    'Use the same period for both numbers, and the same people: visitors from one campaign against that campaign’s conversions, never the whole site’s visitors against one campaign’s sales.',
  'tools.rate.formula.colResult': 'RESULT',
  'tools.rate.formula.colHow': 'HOW',
  'tools.rate.formula.colExample': 'EXAMPLE',
  'tools.rate.formula.rate.name': 'Conversion rate',
  'tools.rate.formula.rate.how': 'Conversions ÷ visitors × 100',
  'tools.rate.formula.perVisitor.name': 'Revenue per visitor',
  'tools.rate.formula.perVisitor.how': 'Revenue ÷ visitors',
  'tools.rate.formula.averageOrder.name': 'Average order',
  'tools.rate.formula.averageOrder.how': 'Revenue ÷ conversions',
  'tools.rate.formula.humans.name': 'Over humans only (estimate)',
  'tools.rate.formula.humans.how': 'Conversions ÷ (visitors × (1 − bot share)); assumes no bot converted',
  // 示例一列的两种写法（数字已格式化）
  'tools.rate.formula.divide': '{a} ÷ {b} = {result}',
  'tools.rate.formula.humansExample': '{conversions} ÷ ({visitors} × {humanShare}) = {result}',

  // ---- #visitors-or-sessions ----
  'tools.rate.sessions.title': 'Should I divide by visitors or sessions?',
  'tools.rate.sessions.p1':
    'Both are used, and they give different numbers. Someone who visits three times and buys once is one conversion from one visitor — 100% — but one conversion from three sessions, 33%. Many shop dashboards divide orders by sessions, so their rate is usually lower than a per-visitor rate for the same shop.',
  'tools.rate.sessions.p2':
    '{brand} divides by people: <b>visitors who converted ÷ human visitors</b> in the period, each browser counted once. Someone who buys twice adds two conversions and two sales to revenue, but is one converting visitor — so the rate never goes above 100%.',
  'tools.rate.sessions.bots.kicker': 'Where bots come in',
  'tools.rate.sessions.bots.p1':
    'Bots that load your pages add visitors who never buy, so the rate looks lower than it is. Bots that fill in forms add fake conversions, so a lead form can look better than it is.',
  'tools.rate.sessions.bots.p2':
    '{brand} leaves both out: only human visitors are in the denominator, and matching events from bot or suspect visitors are listed under <b>Not counted</b> instead of in the rate. The calculator’s <b>What if some visitors were bots?</b> gives a rough idea from a share you guess.',

  // ---- 正文四个目标配方（`ToolConversionRateContent.SCENARIOS`；表里的设置名与取值照控制台 M4 的叫法）----
  'tools.rate.scenario.colSetting': 'GOAL SETTING',
  'tools.rate.scenario.colValue': 'VALUE',
  'tools.rate.scenario.type': 'Type',
  'tools.rate.scenario.name': 'Name',
  'tools.rate.scenario.eventName': 'Event name',
  'tools.rate.scenario.path': 'Path',
  'tools.rate.scenario.revenue': 'Revenue',
  'tools.rate.scenario.page': 'Page',
  'tools.rate.scenario.event': 'Event',
  'tools.rate.scenario.revenueOn': 'On · {currency}',
  // 示例数字那一行：「212 of 6,666 visitors · 3.2%」，网店再加「 · USD 1,653」
  'tools.rate.scenario.numbers': '{conversions} of {visitors} visitors · {rate}',
  'tools.rate.scenario.numbersRevenue': '{conversions} of {visitors} visitors · {rate} · {revenue}',

  'tools.rate.scenario.signup.h2': 'How do I measure a signup conversion rate?',
  'tools.rate.scenario.signup.lead':
    'Send an event when someone finishes signing up and make it a goal. Sending it from your sign-up code, not from a button click, means only finished signups count.',
  'tools.rate.scenario.signup.goal': 'Signup',
  'tools.rate.scenario.signup.code': 'Event to send when the account is created',
  'tools.rate.scenario.signup.tip':
    'Event names are matched exactly: Signup and signup are two different events. Pick one spelling and keep it.',

  'tools.rate.scenario.shop.h2': 'How do I work out an ecommerce conversion rate and revenue per visitor?',
  'tools.rate.scenario.shop.lead':
    'Send a purchase event with the order total once the payment goes through, and turn on revenue for the goal. {brand} then shows the rate and the revenue side by side.',
  'tools.rate.scenario.shop.goal': 'Bought a cookbook',
  'tools.rate.scenario.shop.code': 'Event to send when the order is paid',
  'tools.rate.scenario.shop.tip':
    'The key (your order number) makes a reloaded confirmation page count once. Revenue per visitor = conversion rate × average order, so a store can grow either one.',

  'tools.rate.scenario.lead.h2': 'How do I measure a lead form’s conversion rate?',
  'tools.rate.scenario.lead.lead':
    'If the form leads to a thank-you page, you don’t need any code: make the page a goal. A * at the end matches every version of it. Pasting the whole address works too; {brand} keeps only the path.',
  'tools.rate.scenario.lead.goal': 'Reached a thank-you page',
  'tools.rate.scenario.lead.code': 'No code needed · the path to match',
  'tools.rate.scenario.lead.tip':
    'Forms are a favourite target for spam bots. Their sends are judged bot or suspect and listed under Not counted, so they don’t lift the rate.',

  'tools.rate.scenario.newsletter.h2': 'How do I measure newsletter signups?',
  'tools.rate.scenario.newsletter.lead': 'Most newsletter forms don’t open a new page, so send an event when the form succeeds.',
  'tools.rate.scenario.newsletter.goal': 'Newsletter signup',
  'tools.rate.scenario.newsletter.code': 'Event to send when the form succeeds',
  'tools.rate.scenario.newsletter.tip':
    'To see where subscribers come from, open the goal and look at the channels and landing pages under it.',

  // ---- #in-uvmeter（W5，截图由 `scripts/docs-shots/shot-pages/conversion-rate-calculator.ts` 截）----
  'tools.rate.where.title': 'How do I see my conversion rate in {brand}?',
  'tools.rate.where.text':
    'Make the conversion a <b>goal</b>. Each goal’s tile shows the converting visitors and the rate for the period, and revenue for a purchase goal — worked out from human visitors only.',
  'tools.rate.where.more': 'Every option is explained in <link>how to track conversion goals and revenue</link>.',
  'tools.rate.where.stepsLabel': 'How to see a conversion rate in Uvmeter',
  'tools.rate.where.open.text': 'In the sidebar, under <b>CONVERSIONS</b>, open <b>Goals</b> and click <b>+ New goal</b>.',
  'tools.rate.where.open.strip': 'Goals page',
  // 设计稿的 alt 在这一步就列了 Bought a cookbook；截图里它是第 2 步才建的（建好之前选 purchase 会标「already a goal」），所以这里只列三张
  'tools.rate.where.open.alt':
    'The Goals page of a sample site. + New goal is at the top, next to the period. Goal tiles: Signup, {signupVisitors} visitors, {signupRate} conversion rate; Newsletter signup; Contact form sent.',
  'tools.rate.where.open.caption': 'Sample data. Each tile is one goal: its converting visitors and conversion rate for the period.',
  // 设计稿写的是「Choose Event, type the event name」与「offered as you type」；截图对照控制台（2026-12-07）：类型按钮叫
  // Custom event，事件是从近 7 天发过的事件里点选（没发过的才点「+ Another name」去打），文字照界面改
  'tools.rate.where.goal.text':
    'Choose <b>Custom event</b>, pick the event <code>purchase</code>, tick <b>This event carries revenue</b> and pick the currency. Click <b>Add goal</b>.',
  'tools.rate.where.goal.strip': 'New goal · an event with revenue',
  'tools.rate.where.goal.alt':
    'The Add a goal dialog. Name: Bought a cookbook. Counts: Custom event. Event name: purchase, picked from the events the site sent in the last 7 days. Revenue is on, currency USD, with the line of code that sends the amount. Buttons: Cancel and Add goal.',
  'tools.rate.where.goal.caption':
    'The event name must match what your site sends exactly, upper and lower case included. Events your site sent in the last 7 days are listed to pick from.',
  'tools.rate.where.tile.text':
    'Click the goal’s tile. It shows the converting visitors, the conversion rate and the revenue; below, which channels and pages brought them.',
  'tools.rate.where.tile.strip': 'Goals page · a purchase goal',
  'tools.rate.where.tile.alt':
    'The Goals page with Bought a cookbook selected: {conversions} visitors, {rate} conversion rate, {revenue} US dollars of revenue, and the channels that brought the buyers.',
  'tools.rate.where.tile.caption':
    'Sample data: {conversions} of {visitors} human visitors bought, {rate} — the same numbers as the store example above.',

  // ---- #faq ----
  'tools.rate.faq.title': 'Questions about conversion rates',
  'tools.rate.faq.good.q': 'What is a good conversion rate?',
  'tools.rate.faq.good.a':
    'It depends on what you count, the price, and where your visitors come from, so a number from another site tells you little. Compare your rate with your own last month, or one channel with another, and change one thing at a time.',
  'tools.rate.faq.differ.q': 'Why is my rate in {brand} different from my shop’s dashboard?',
  'tools.rate.faq.differ.a':
    'Usually three reasons: {brand} divides by visitors, not sessions; it counts each buyer once in the rate; and it leaves bots out of both numbers. Each of these moves the rate, so the two won’t match exactly.',
  'tools.rate.faq.twice.q': 'Does someone who buys twice count twice?',
  'tools.rate.faq.twice.a':
    'In conversions and revenue, yes. In the conversion rate, no: the rate is converting visitors ÷ visitors, so it stays at 100% or below. Two events sent with the same key count once.',
  'tools.rate.faq.currency.q': 'Can I track revenue in another currency?',
  'tools.rate.faq.currency.a':
    'Yes. Each revenue goal has one three-letter currency, USD unless you pick another. Send amounts in that currency.',

  // ---- Related 四张卡 ----
  'tools.rate.related.goals.title': 'Track conversion goals and revenue',
  'tools.rate.related.goals.text': 'Page and event goals, revenue, and which sources bring the people who convert.',
  'tools.rate.related.funnel.title': 'Conversion funnel calculator',
  'tools.rate.related.funnel.text': 'Split the way to a conversion into steps and find where people drop off.',
  'tools.rate.related.install.title': 'Add the analytics script to your website',
  'tools.rate.related.install.text': 'One script tag, then <code>uvmeter.track()</code> for your events.',
  'tools.rate.related.home.title': 'Web analytics and conversion tracking without bots',
  'tools.rate.related.home.text': 'What {brand} is: human-only numbers, goals, funnels and retention.',

  // ---- 收尾横幅 ----
  'tools.rate.closing.title': 'A conversion rate with the bots taken out',
  'tools.rate.closing.text':
    '{brand} divides by human visitors only and keeps bot conversions apart. Free up to {pageviews} human pageviews a month.',
};
