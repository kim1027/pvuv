/**
 * 文档「Goals & revenue」`/docs/track-conversion-goals`（`pages/DocsGoals`，2026-12-07 从安装指南拆出来成页）。
 * 界面上的叫法（Goals、Make it a goal、This event carries revenue、Not counted、MOSTLY NOT HUMAN…）取自 `pages/SiteGoals`，
 * 控制台那边改了名，这里要跟着改。`{brand}` 是品牌；带 ASCII 单引号的代码（`{signup}`、`{quoted}`）由调用处作参数传。
 */
export default {
  // 主词 track conversion goals 进 title 与 H1；description 讲能看到什么、只算真人（`docs/seo/2026-12-07-docs-guides-serp.md`）
  'docs.goals.seo.title': 'How to Track Conversion Goals and Revenue — {brand}',
  'docs.goals.seo.h1': 'Track conversion goals and revenue in {brand}',
  'docs.goals.seo.description':
    'Turn signups, purchases and thank-you pages into goals. See conversions, conversion rate, revenue and the sources behind them, counted from humans only.',
  'docs.goals.lead':
    'In {brand}, you track conversion goals on your site’s <b>Goals</b> page: turn a page people reach or an event your site sends into a goal, and see conversions, conversion rate, revenue and the sources behind them. Only pageviews and events labelled clean count; those labelled bot or suspect are listed apart, never added in.',

  'docs.goals.toc.setup': 'Add a goal',
  'docs.goals.toc.revenue': 'Send revenue',
  'docs.goals.toc.counting': 'How goals count',
  'docs.goals.toc.sources': 'Revenue by source',
  'docs.goals.toc.bots': 'Bot conversions',
  'docs.goals.toc.rules': 'Goal rules',

  // #set-up：弹窗里两种叫 Page visit / Custom event，正文用 page goal / event goal、括号里给界面上的叫法
  'docs.goals.setup.title': 'How do I track signups and purchases as goals?',
  'docs.goals.setup.p1': 'Add a goal on your site’s <b>Goals</b> page, and pick one of two kinds:',
  'docs.goals.setup.page':
    '<b>Page goal</b> (<em>Page visit</em>): someone reaches a page, such as <code>/thank-you</code> or <code>/welcome</code>. No code needed beyond the script you already have.',
  'docs.goals.setup.event':
    '<b>Event goal</b> (<em>Custom event</em>): your site sends an event, such as {signup} after a signup or <code>purchase</code> after checkout. Use it for anything that isn’t a page of its own, and for revenue.',
  // 编辑器里的事件列表是「近 7 天」；Goals 页上的「Make it a goal」按当前周期（两处口径不同，分开写）
  'docs.goals.setup.p2':
    'In the goal editor, the event list shows the custom events your site sent in the last 7 days, with how many: pick one, or type a name your site doesn’t send yet. The <b>Goals</b> page also lists events from the period you’re viewing that aren’t goals yet, each with <b>Make it a goal</b>, which opens the editor with that event chosen. New to events? See <link>how to send your first event</link>.',
  'docs.goals.setup.note':
    'A new goal is worked out from the visits and events you already have, so it shows your whole history right away; editing a goal recounts it the same way.',
  // 只给访客（预渲染的是访客版）；紧跟在上一句后面，中间一个空格
  'docs.goals.setup.signIn': 'Goals live under each site in the dashboard: <link>sign in</link> to add one.',

  // #revenue：revenue 是数字、currency 逐字等于目标币种才累加；金额按主单位（29 → $29）
  'docs.goals.revenue.title': 'How do I send revenue with an event?',
  'docs.goals.revenue.p1':
    'Send the amount as <code>revenue</code> and the currency as <code>currency</code> with the event, then tick <b>This event carries revenue</b> on the event goal and choose the same currency.',
  'docs.goals.revenue.number':
    '<code>revenue</code> must be a number: <code>29</code>, not {quoted}. It’s read in the currency’s main unit, so <code>29</code> means $29, not 29 cents.',
  'docs.goals.revenue.currency':
    '<code>currency</code> is the 3-letter code in capitals, the same one the goal uses (USD unless you pick another). Each goal has one currency.',
  'docs.goals.revenue.other': 'A purchase sent in another currency, or without a currency, still counts as a conversion; its amount just isn’t added.',
  'docs.goals.revenue.none': 'Until the first amount arrives, the goal shows <em>No revenue amount sent yet</em>.',

  // #counting：conversions 按事件计（同 key 只算一次）、visitors 按浏览器去重；示例数字是 Illustrative
  'docs.goals.counting.title': 'Does a goal count every time or once per visitor?',
  'docs.goals.counting.p1': 'Both, in different numbers. Each goal’s tile shows:',
  'docs.goals.counting.conversions':
    'The big number, conversions: every matching pageview or event that was itself labelled clean. Someone who buys twice counts twice.',
  'docs.goals.counting.visitors':
    'The line below it, <em>N visitors · X% conversion rate</em>: the visitors who converted, each browser once however many times it converted, and that number ÷ all human visitors in the period.',
  'docs.goals.counting.example':
    'Illustrative: 40 purchases from 32 visitors, out of 1,600 human visitors, is a 2% conversion rate. Each tile also compares with the previous period of the same length.',
  // 示例之后那一行（设计稿 T3 文件头「/docs/track-conversion-goals links to T3 once」，2026-12-07；画板没画这一行，字是这里写的）
  'docs.goals.counting.toolLine':
    'To work out a rate from numbers you already have, try the free <link>conversion rate calculator</link>.',
  'docs.goals.counting.key':
    'If the same purchase can be sent twice, because someone reloads the thank-you page or has it open in two tabs, pass a key such as the order ID as the third argument. Events with the same name and key count once, and their revenue is added once.',
  'docs.goals.counting.note':
    'The first one recorded counts, with the label it was given, even if a later repeat falls in another period. A key is up to 64 characters; events without one all count.',

  // #sources：Credit 两档与 Break down by 四个页签（`goal-view.ts`）
  // 2026-12-08 长尾 revenue by traffic source（设计稿 SeoCopyReview）：这一节本来就按渠道 / 来源 / 活动 / 进入页列收入，标题照实说
  'docs.goals.sources.title': 'How do I see conversions and revenue by traffic source?',
  'docs.goals.sources.p1':
    'Select a goal’s tile, then read <b>What brings</b> it below: human visitors, conversions, conversion rate and revenue, broken down by <b>Channel</b>, <b>Source</b>, <b>Campaign</b> or <b>Landing page</b> (top 20 rows each).',
  'docs.goals.sources.credit': '<b>Credit</b> decides which visit gets the conversion:',
  'docs.goals.sources.converting': '<b>Converting visit</b> (the default): where the visit that converted came from.',
  'docs.goals.sources.first':
    '<b>First visit</b>: where that browser first came from, up to 13 months back. Useful when people read a post today and buy next week.',
  'docs.goals.sources.note':
    'The period and any filters you set on other reports for this site apply here too. Click a row to filter every report by it.',

  // #bots：bot / suspect 只进 Not counted 卡；超过一半时标 MOSTLY NOT HUMAN（`NotCountedCard.tsx`）
  'docs.goals.bots.title': 'What happens to conversions from bots?',
  'docs.goals.bots.p1':
    'They’re kept out of every number above and listed on their own in the <b>Not counted</b> card: matching pageviews and events labelled bot or suspect, per goal, with their share of all its events, the top reason they were flagged and the top network they came from. Known crawlers are left out entirely.',
  'docs.goals.bots.p2':
    'So fake signups and form spam don’t inflate your conversion rate. When more than half of a goal’s events are labelled bot or suspect, the goal is tagged <b>MOSTLY NOT HUMAN</b>: a good moment to add a captcha or a honeypot to that form.',

  // #rules：一览表（规则名作表内的行 key，须唯一）
  'docs.goals.rules.title': 'What are the rules for page and event goals?',
  'docs.goals.rules.p1': 'Page goals match by path and event goals by exact name; revenue belongs to event goals only. The details:',
  'docs.goals.rules.rule': 'RULE',
  'docs.goals.rules.means': 'WHAT IT MEANS',
  'docs.goals.rules.page': 'Page goal',
  'docs.goals.rules.page.text':
    'Matches the path only, without the domain or the query string. * matches anything, so /thank-you* also counts /thank-you/pro. A pasted full URL is cut down to its path.',
  'docs.goals.rules.event': 'Event goal',
  'docs.goals.rules.event.text': 'Matches the event name exactly, case included, 1 to 64 characters. Signup and signup are different events.',
  'docs.goals.rules.kind': 'Goal kind',
  'docs.goals.rules.kind.text': 'Chosen when you add the goal and can’t change later. For the other kind, add a new goal.',
  'docs.goals.rules.name': 'Goal name',
  'docs.goals.rules.name.text': 'Unique within a site.',
  'docs.goals.rules.revenue': 'Revenue',
  'docs.goals.rules.revenue.text':
    'Event goals only. One 3-letter currency per goal (USD by default). The amount is added when revenue is a number and currency equals the goal’s currency.',
  'docs.goals.rules.repeats': 'Repeats',
  'docs.goals.rules.repeats.text':
    'Events sent with the same key, under the same event name, count once: the first one recorded. Events without a key all count.',
  'docs.goals.rules.history': 'History',
  'docs.goals.rules.history.text':
    'A new or edited goal is worked out from the events you already have, so it covers your whole history straight away.',
  'docs.goals.rules.who': 'Who counts',
  'docs.goals.rules.who.text':
    'Only matching pageviews and events labelled clean. Those labelled bot or suspect go to Not counted; crawlers are left out entirely.',
  'docs.goals.rules.funnels':
    '<link>Funnel steps</link> match pages and events by the same rules, so a path or event name that works for a goal works as a step too.',
};
