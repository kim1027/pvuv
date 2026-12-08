/**
 * 文档「Funnels」`/docs/set-up-conversion-funnel`（`pages/DocsFunnels`，2026-12-07）。
 * 产品事实与界面上的叫法（Funnels、+ New funnel、Steps happen、Where they drop、Not counted、FEW VISITS…）取自源站 `modules/funnel`
 * 与控制台 `pages/SiteFunnels`，那边改了这里要跟着改。示例数字（1,200 → 312 → 205）只作演示，页面上一律标 Sample，
 * 与截图脚本 `FunnelDocShots` 截出的演示站点一致。`{brand}` 是品牌。
 */
export default {
  // 主词 set up conversion funnel 进 title 与 H1（`docs/seo/2026-12-07-docs-guides-serp.md`）
  'docs.funnels.seo.title': 'How to Set Up a Conversion Funnel — {brand}',
  'docs.funnels.seo.h1': 'Set up a conversion funnel in {brand}',
  'docs.funnels.seo.description':
    'Line up two to eight pages or events, choose one visit or seven days, and see how many human visitors reach each step and where they drop off.',
  'docs.funnels.lead':
    'In {brand}, you build a conversion funnel on your site’s <b>Funnels</b> page and see how many human visitors reach each step and where the rest drop off. Line up two to eight pages or events in the order you expect, choose whether they must happen in one visit or within 7 days, and the numbers cover your whole history as soon as you save.',

  'docs.funnels.toc.setup': 'Set up a funnel',
  'docs.funnels.toc.scope': 'One visit or 7 days',
  'docs.funnels.toc.dropOff': 'Where visitors drop off',
  'docs.funnels.toc.calculation': 'How conversion is counted',
  'docs.funnels.toc.computing': 'Computing',

  // ---- #set-up 的四步（W5，设计稿样张「06 Docs · how-to steps (funnel)」逐字）：步骤文字 · 截图标题条 · alt · 图说 ----
  'docs.funnels.howTo.label': 'How to set up a conversion funnel in {brand}',
  'docs.funnels.howTo.open': 'Open your site’s <b>Funnels</b> page and click <b>+ New funnel</b>.',
  'docs.funnels.howTo.open.strip': 'Funnels page',
  'docs.funnels.howTo.open.alt':
    'The Funnels page of a sample site with one funnel, Blog to newsletter. The + New funnel button is at the top right, next to the period.',
  'docs.funnels.howTo.open.caption': 'A site with one funnel already. <bc>+ New funnel</bc> is at the top right, next to the period.',
  'docs.funnels.howTo.steps':
    'Name the funnel, then add the steps in order: <b>Page</b> <code>/pricing</code>, <b>Event</b> <code>signup_started</code>, <b>Page</b> <code>/welcome</code>. Click <b>+ Add step</b> for each new row.',
  'docs.funnels.howTo.steps.strip': 'New funnel · name and steps',
  'docs.funnels.howTo.steps.alt':
    'The New funnel dialog. Name: Pricing to signup. Steps in order: Page /pricing, Event signup_started, Page /welcome, each with up, down and remove buttons, and + Add step below.',
  // 原列表里的匹配规则（`*`、事件名区分大小写）挪进了这条图说，正文不再重复
  'docs.funnels.howTo.steps.caption':
    'A <bc>Page</bc> step matches a path; <code>*</code> matches anything, as in <code>/blog/*</code>. An <bc>Event</bc> step matches an event name exactly, upper and lower case included. ↑ ↓ reorder, ✕ removes.',
  'docs.funnels.howTo.scope':
    'Under <b>Steps happen</b>, choose <b>In one visit</b> or <b>Within 7 days</b>, then check the preview: how many human visitors made each step in the last 7 days.',
  'docs.funnels.howTo.scope.strip': 'New funnel · steps happen and preview',
  'docs.funnels.howTo.scope.alt':
    'The lower half of the New funnel dialog. Steps happen: In one visit is selected, Within 7 days is the other choice. Preview, last 7 days, human visitors: 1,200, 312, 205. Buttons: Cancel and Add funnel.',
  'docs.funnels.howTo.scope.caption':
    'In one visit: every step in the same visit, which ends after 30 minutes without activity. Sample preview 1,200 → 312 → 205. A step with 0 usually means a mistyped path or event name.',
  'docs.funnels.howTo.report':
    'Click <b>Add funnel</b>. The report shows each step’s human visitors, how many left before the next step, and the median time the others took to get there.',
  'docs.funnels.howTo.report.strip': 'Funnels page · the saved funnel',
  'docs.funnels.howTo.report.alt':
    'The Funnels page with Pricing to signup selected: 17.1%, 205 of 1,200 human visitors made it. Steps: /pricing 1,200; signup_started 312, 888 left before it; /welcome 205, 107 left before it; with the median time to each next step.',
  'docs.funnels.howTo.report.caption':
    'Sample data: 205 of 1,200 human visitors made it, about 17%. The same numbers as the sample report under “Where do visitors drop off?”.',

  // ---- #set-up（主词所在的一节）----
  'docs.funnels.setup.title': 'How do I set up a conversion funnel?',
  'docs.funnels.setup.p1':
    'Open your site’s <b>Funnels</b> page, click <b>+ New funnel</b> and list two to eight steps in the order you expect people to take them. Each step is either a page or a custom event. Here is the signup funnel from the example below, step by step:',
  'docs.funnels.setup.exampleIntro': 'A simple signup funnel looks like this:',
  'docs.funnels.setup.headStep': 'STEP',
  'docs.funnels.setup.headType': 'TYPE',
  'docs.funnels.setup.headMatches': 'MATCHES',
  // 步骤类型（控制台 M5 的叫法）
  'docs.funnels.stepType.page': 'Page',
  'docs.funnels.stepType.event': 'Event',
  'docs.funnels.setup.eventIntro': 'Step 2 is an event, so your site sends it when someone starts signing up:',
  // 事件代码下面那一行（设计稿 06 link slot → T2，2026-12-07）：更多漏斗配方与计算器在工具页
  // 2026-12-08 电商结账漏斗（长尾 #10）归工具页 T2，这里点名送过去（设计稿 Notes OPEN 29）
  'docs.funnels.setup.toolLine':
    'Setting up an ecommerce checkout funnel? The <link>conversion funnel calculator</link> walks through it step by step, with three more to copy (SaaS signup, lead form, blog to newsletter) and a calculator for your own numbers.',
  'docs.funnels.setup.history':
    'Funnels are worked out from the events you have already sent, so a new funnel covers your whole history as soon as you save it, and you can change any part of it later. If your site has no funnels yet, the page suggests a starter funnel built from your top pages and your first goal; add it with one click or build your own.',
  'docs.funnels.setup.note':
    'Steps follow the same matching rules as <goals>conversion goals</goals>. To send custom events in the first place, see the <install>install guide</install>.',

  // ---- #scope：两种范围（照 M5 的说明）；「Within 7 days」按浏览器认人，跨设备就断开，如实写 ----
  'docs.funnels.scope.title': 'Should the steps happen in one visit or within 7 days?',
  'docs.funnels.scope.p1':
    'Choose <b>In one visit</b> when people usually finish the path in one sitting, and <b>Within 7 days</b> when the decision takes longer than that.',
  'docs.funnels.scope.headHappen': 'STEPS HAPPEN',
  'docs.funnels.scope.headCounts': 'WHAT COUNTS',
  'docs.funnels.scope.headGoodFor': 'GOOD FOR',
  'docs.funnels.scope.visit': 'In one visit',
  'docs.funnels.scope.visit.counts': 'Every step happens in the same visit. A visit ends after 30 minutes without activity.',
  'docs.funnels.scope.visit.goodFor': 'Paths people finish in one sitting, like an ecommerce checkout: product page → cart → checkout → order confirmed.',
  'docs.funnels.scope.days': 'Within 7 days',
  'docs.funnels.scope.days.counts': 'Each later step counts if it happens within 7 days of step 1, in any visit from the same browser.',
  'docs.funnels.scope.days.goodFor': 'Decisions that take a few days: read the docs, come back, sign up.',
  'docs.funnels.scope.order':
    'The order is strict either way. A step counts only after the previous one, and {brand} takes the earliest match after it. Someone who lands on <code>/welcome</code> before ever seeing <code>/pricing</code> hasn’t completed the example funnel, and someone who opens <code>/pricing</code> three times is still one visitor at step 1.',
  'docs.funnels.scope.note':
    'Both options follow one browser. Someone who reads your pricing on their phone and signs up on their laptop is two visitors to {brand}, so the phone shows up as a drop-off.',

  // ---- #drop-off（长尾 funnel report analytics drop off）：走掉超过九成标红；「Where they drop」低于整体 ¾ 标红 ----
  'docs.funnels.dropOff.title': 'Where do visitors drop off?',
  'docs.funnels.dropOff.p1':
    'Look for the step with the biggest drop-off. For each step the funnel report shows how many human visitors reached it, how many of them left before the next step, and the median time the others took to get there. A step that loses more than 9 in 10 of its visitors is shown in red.',
  'docs.funnels.dropOff.sampleIntro': 'Sample report for the example funnel (illustrative numbers, not real data):',
  'docs.funnels.dropOff.headStep': 'STEP',
  'docs.funnels.dropOff.headVisitors': 'HUMAN VISITORS',
  'docs.funnels.dropOff.headLeft': 'LEFT BEFORE NEXT STEP',
  'docs.funnels.dropOff.headMedian': 'MEDIAN TIME TO NEXT STEP',
  // 示例表末列：到下一步的中位时间
  'docs.funnels.dropOff.minutes': '{minutes} min',
  'docs.funnels.dropOff.where':
    'Below it, <b>Where they drop</b> splits the funnel by the <b>Channel</b>, <b>Device</b> or <b>Country</b> of the visit in which step 1 happened. Each column is the share of visitors on the step before who made this step. A cell is red when that share is under ¾ of the funnel’s own rate for the step: that group stalls there. Click a row to filter every report by it.',
  'docs.funnels.dropOff.note':
    'Sample: if 26% of all visitors get from step 1 to step 2 but only 15% of phone visitors do, the phone cell is red, because 15% is under ¾ of 26%. Groups with fewer than 30 human visitors are tagged FEW VISITS; read them with care.',

  // ---- #calculation：按真人访客去重、筛选只管第 1 步、bot / suspect 单列 Not counted ----
  'docs.funnels.calculation.title': 'How is funnel conversion calculated?',
  'docs.funnels.calculation.p1':
    'Funnel conversion is the share of human visitors who made step 1 and went on to make every later step, in order. The funnel’s tile shows it as “x of y human visitors made it” (in the sample above, 205 of 1,200, about 17%) and compares this completion rate with the previous period of the same length.',
  'docs.funnels.calculation.visitors': '<b>Visitors, not visits.</b> Each browser counts once per step, however many times it repeats the step.',
  'docs.funnels.calculation.humans':
    '<b>Humans only.</b> A step counts only when the matching pageview or event was itself labelled clean. Visitors who started or “finished” the funnel with pageviews or events labelled bot or suspect appear on a separate <b>Not counted</b> line and are in none of the numbers.',
  'docs.funnels.calculation.period':
    '<b>The period decides who enters.</b> Step 1 has to happen in the period you picked, and later steps have to happen before that period ends, so people who started near the end may still be on their way.',
  'docs.funnels.calculation.filters':
    '<b>Filters apply to step 1.</b> A filter from the report header, such as one channel or country, chooses who enters the funnel; later steps count wherever they happen.',

  // ---- #computing：「通常 20 秒内、可以走开」照 16c 原文 ----
  'docs.funnels.computing.title': 'Why does a funnel say it’s computing?',
  'docs.funnels.computing.p1':
    'Because following every visitor through the steps takes a moment over long ranges, usually under 20 seconds. If the numbers aren’t ready within about 3 seconds, the page shows the last numbers it has for the same range, or a computing notice, and refreshes itself every 3 seconds until they arrive. You can leave the page; the result is kept for when you come back.',
  'docs.funnels.computing.today': 'A range that includes today is worked out again after 5 minutes, so today’s visits keep coming in.',
  'docs.funnels.computing.edit': 'Saving changes to a funnel works it out again from scratch, so expect the notice once after you edit it.',
};
