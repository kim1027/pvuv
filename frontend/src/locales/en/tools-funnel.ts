/**
 * 免费工具页 `/conversion-funnel-calculator`（工具页 T2，`pages/ToolFunnelCalculator`）的文案：设计稿 `ToolFunnelCalculator` /
 * `FunnelCalcCard`，版本 `1796634678-b5fd`（2026-12-07 用户「确认」，画板里的文案就是上线文案）；选词存档 `docs/seo/2026-12-07-tool-pages-serp.md` §1。
 *
 * 口径一律以 16 Funnels 为准（`core/tools/funnel-math.ts` 文件头逐条对过）；示例数字都是 SAMPLE，由 `ToolFunnelCalculatorContent`
 * 的示例漏斗算出来再填进句子（`{numbers}` 一类的参数），不在这里手写，页面上的示例与计算器算出来的永远一致。
 * 工具页共用的字（FREE TOOL、Related、Copy results…）在 `tools.common.*`。
 */
export default {
  // ---- head（`ToolFunnelCalculatorSeo`）----
  // 56 字符
  'tools.funnel.seo.title': 'Conversion Funnel Calculator: Drop-Off by Step — {brand}',
  // 唯一的 H1
  'tools.funnel.seo.h1': 'Conversion funnel calculator: see where people drop off',
  // 151 字符
  'tools.funnel.seo.description':
    'Enter how many people reach each step of a 2–8 step funnel to get each step’s conversion and drop-off rate, then copy four funnels to track in {brand}.',
  // WebApplication 的 name（设计稿文件头「Uvmeter conversion funnel calculator」）
  'tools.funnel.seo.appName': '{brand} conversion funnel calculator',

  // ---- 首屏两句直接回答（GEO：AI 摘取与精选摘要都摘这一段；计算器本身不进 `.md`，靠这一段说清它做什么）----
  'tools.funnel.intro.lead':
    'This conversion funnel calculator takes the number of people at each step — from 2 to 8 steps — and works out how many went on, how many dropped off and the funnel’s overall conversion rate, marking the step that loses the most. It uses the same definitions as {brand}’s Funnels report, where the counts come from your site’s human visitors instead of being typed in.',

  // ---- 计算器左栏（`FunnelStepsForm`）----
  'tools.funnel.card.label': 'Conversion funnel calculator',
  'tools.funnel.card.steps': 'Your steps · in order',
  'tools.funnel.card.stepsHint': 'People who reached each step',
  'tools.funnel.card.nameLabel': 'Step {n} name',
  'tools.funnel.card.countLabel': 'People who reached step {n}',
  'tools.funnel.card.remove': 'Remove step {n}',
  // 没起名字的步骤在结果里叫它
  'tools.funnel.card.stepName': 'Step {n}',
  // 前四行名字框的占位示例（设计稿 `namePh`，与第一个示例漏斗同一组）；第五行起用 `stepName`
  'tools.funnel.card.placeholder.1': 'Viewed a product',
  'tools.funnel.card.placeholder.2': 'Added to cart',
  'tools.funnel.card.placeholder.3': 'Reached checkout',
  'tools.funnel.card.placeholder.4': 'Purchased',
  'tools.funnel.card.add': '+ Add step',
  'tools.funnel.card.addNote': '{count} of {max} steps. Empty rows at the end are left out.',
  // 设计稿 T2d
  'tools.funnel.card.full': '{max} steps is the most — {brand} funnels stop there too. Split a longer path into two funnels.',
  // 设计稿 T2a / T2e 的红字
  'tools.funnel.error.format': 'Whole numbers only, like 1,200.',
  'tools.funnel.error.tooBig': 'Up to 1 trillion (1,000,000,000,000) per step.',
  'tools.funnel.error.zeroStart': 'Step 1 needs at least 1 person: every rate is divided by it.',
  // 设计稿 T2b 的琥珀色提示：标题之后接一个空格再接正文（`HintNote` 不自动加空格）
  'tools.funnel.grew.title': 'Step {n} ({count}) is more than step {previous} ({previousCount}).',
  'tools.funnel.grew.text':
    ' In a funnel each step counts only people who did the step before, so it can’t grow. You may be counting pageviews or visits instead of people, or people who skipped step {previous}. The numbers below are worked out as typed.',
  // 「Try an example:」的四个名字（正文四个漏斗的短名）
  'tools.funnel.example.checkout': 'Checkout',
  'tools.funnel.example.saas': 'SaaS signup',
  'tools.funnel.example.lead': 'Lead form',
  'tools.funnel.example.newsletter': 'Blog → newsletter',

  // ---- 计算器右栏（`FunnelResult`）----
  'tools.funnel.result.kicker': 'Result',
  // 结果出不来时（设计稿 `waitText`，`FunnelWait` 的五种）
  'tools.funnel.wait.empty':
    'Type how many people reached each step, starting with step 1. The drop-off appears as soon as two steps have numbers.',
  'tools.funnel.wait.fix': 'Fix step {step} to see the results.',
  'tools.funnel.wait.gap': 'Fill in step {step} — every step between the first and the last needs a number.',
  'tools.funnel.wait.oneStep': 'Add a number for step 2. A funnel needs at least two steps.',
  'tools.funnel.wait.zeroStart': 'Step 1 needs at least 1 person: every rate is divided by it.',
  'tools.funnel.result.overall': '{last} of {first} people made it from step 1 to step {steps}.',
  'tools.funnel.result.biggest': '<b>Biggest drop-off:</b> step {from} → {to} ({fromName} → {toName}), {pct} left.',
  'tools.funnel.result.dropped': '↓ {lost} dropped · {pct}',
  'tools.funnel.result.more': '↑ {more} more at the next step',
  'tools.funnel.result.went': '{pct} went on',
  'tools.funnel.result.nobody': 'nobody to go on',
  'tools.funnel.result.biggestTag': 'Biggest drop-off',
  'tools.funnel.result.copied': 'Results copied as a table',
  'tools.funnel.result.foot':
    'Drop-off rate = (people at a step − people at the next) ÷ people at the step. Overall = last step ÷ step 1. One decimal, as in {brand}’s Funnels report.',
  // 「Copy results」复制出去的表（制表符分隔，贴进表格软件就是一张表）：表头与最后一行
  'tools.funnel.copy.step': 'Step',
  'tools.funnel.copy.people': 'People',
  'tools.funnel.copy.ofFirst': '% of step 1',
  'tools.funnel.copy.dropped': 'Dropped',
  'tools.funnel.copy.dropRate': 'Drop-off rate',
  'tools.funnel.copy.wentOn': 'Went on',
  'tools.funnel.copy.overall': 'Overall conversion',

  // ---- #formulas「How is funnel drop-off calculated?」（算式表的示例由结账漏斗的示例数字算出来）----
  'tools.funnel.formulas.title': 'How is funnel drop-off calculated?',
  'tools.funnel.formulas.p1':
    'Drop-off is the share of people at one step who never reach the next: people at the step, minus people at the next step, divided by people at the step. The overall conversion rate is the last step divided by the first.',
  'tools.funnel.formulas.p2':
    'Start with the step marked <b>Biggest drop-off</b>: that is where a fix moves the most people. A drop above 90% is shown in red — usually a step that is hard to find, or a page or event name that doesn’t match.',
  'tools.funnel.formulas.p3': 'The calculator’s numbers are only as good as the counts you type. Rounded to one decimal, like the Funnels report.',
  'tools.funnel.formulas.colResult': 'RESULT',
  'tools.funnel.formulas.colHow': 'HOW',
  'tools.funnel.formulas.colSample': 'CHECKOUT SAMPLE',
  'tools.funnel.formulas.ofFirst.name': '% of step 1',
  'tools.funnel.formulas.ofFirst.how': 'People at the step ÷ people at step 1',
  'tools.funnel.formulas.dropped.name': 'Dropped',
  'tools.funnel.formulas.dropped.how': 'People at the step − people at the next step',
  'tools.funnel.formulas.dropRate.name': 'Drop-off rate',
  'tools.funnel.formulas.dropRate.how': 'Dropped ÷ people at the step',
  'tools.funnel.formulas.wentOn.name': 'Went on',
  'tools.funnel.formulas.wentOn.how': 'People at the next step ÷ people at the step',
  'tools.funnel.formulas.overall.name': 'Overall conversion',
  'tools.funnel.formulas.overall.how': 'People at the last step ÷ people at step 1',
  // 算式表「CHECKOUT SAMPLE」一列的两种写法（数字已格式化）
  'tools.funnel.formulas.divide': '{a} ÷ {b} = {result}',
  'tools.funnel.formulas.minus': '{a} − {b} = {result}',

  // ---- 正文四个漏斗（`ToolFunnelCalculatorContent.SCENARIOS`；步骤类型的叫法用文档的 `docs.funnels.stepType.*`，「Steps happen」两项用 M5 的 `funnels.within.*`）----
  'tools.funnel.scenario.colIndex': '#',
  'tools.funnel.scenario.colStep': 'STEP',
  'tools.funnel.scenario.colMatches': 'MATCHES',
  'tools.funnel.scenario.colMeans': 'WHAT IT MEANS',
  'tools.funnel.scenario.within': 'Steps happen:',
  'tools.funnel.scenario.code': 'Events to send from your site',
  // 示例数字那一行：「4,800 → 620 → 410 → 236 · 4.9% overall」
  'tools.funnel.scenario.numbers': '{steps} · {overall} overall',

  'tools.funnel.scenario.checkout.h2': 'How do I set up an ecommerce checkout funnel?',
  'tools.funnel.scenario.checkout.lead':
    'Four steps from a product page to a paid order. The two page steps need nothing extra; add_to_cart and purchase are events your shop sends when they happen.',
  'tools.funnel.scenario.checkout.step1': 'Viewed any product page.',
  'tools.funnel.scenario.checkout.step2': 'Clicked Add to cart.',
  'tools.funnel.scenario.checkout.step3': 'Reached the checkout page.',
  'tools.funnel.scenario.checkout.step4': 'Paid for the order.',
  'tools.funnel.scenario.checkout.withinWhy': 'Checkouts happen in one go; a visit ends after 30 minutes without activity.',
  'tools.funnel.scenario.checkout.tip':
    'Send the real order total as revenue and the order number as key: a reloaded confirmation page then doesn’t count the sale twice in Goals.',

  'tools.funnel.scenario.saas.h2': 'How do I set up a SaaS signup funnel?',
  'tools.funnel.scenario.saas.lead':
    'From the pricing page to the first screen after sign-up. Many people read pricing, leave, and sign up on a later visit, so this one gives the steps a week.',
  'tools.funnel.scenario.saas.step1': 'Read the pricing page.',
  'tools.funnel.scenario.saas.step2': 'Opened the sign-up form.',
  'tools.funnel.scenario.saas.step3': 'Finished signing up.',
  // 2026-12-07 用户定（设计稿 Notes OPEN 15）：SaaS 场景用 Within 7 days，漏斗文档仍是 In one visit，两边各自成立
  'tools.funnel.scenario.saas.withinWhy':
    'Each step within 7 days of step 1, in the same browser. Pick In one visit to count only people who sign up straight away.',
  'tools.funnel.scenario.saas.tip':
    'If your app opens on a different address after sign-up, use that path as the last step — or send a signup event and use it instead.',

  'tools.funnel.scenario.lead.h2': 'How do I set up a lead form funnel?',
  'tools.funnel.scenario.lead.lead':
    'For a landing page with a contact or demo form. Splitting “started” from “submitted” shows whether people give up on the form itself or never start it.',
  'tools.funnel.scenario.lead.step1': 'Arrived on a landing page.',
  'tools.funnel.scenario.lead.step2': 'Typed into the form.',
  'tools.funnel.scenario.lead.step3': 'Sent it.',
  'tools.funnel.scenario.lead.step4': 'Saw the thank-you page.',
  'tools.funnel.scenario.lead.withinWhy': 'A form is filled in during one visit.',
  // 代码块里的两行注释（代码本身由 `TrackSnippet` 拼）
  'tools.funnel.scenario.lead.codeStarted': 'once, the first time someone types in the form',
  'tools.funnel.scenario.lead.codeSubmitted': 'when the form is sent',
  'tools.funnel.scenario.lead.tip':
    'Spam bots that fill in forms are judged bot or suspect, so they stay out of these steps and appear on the report’s Not counted line.',

  'tools.funnel.scenario.newsletter.h2': 'How do I set up a blog-to-newsletter funnel?',
  'tools.funnel.scenario.newsletter.lead':
    'Do blog readers find the newsletter page, and do the ones who find it subscribe? The middle step tells you which of the two to fix.',
  'tools.funnel.scenario.newsletter.step1': 'Read any blog post.',
  'tools.funnel.scenario.newsletter.step2': 'Opened the newsletter page.',
  'tools.funnel.scenario.newsletter.step3': 'Subscribed.',
  'tools.funnel.scenario.newsletter.withinWhy': 'Readers often come back before they subscribe.',
  'tools.funnel.scenario.newsletter.tip':
    'If the form sits at the bottom of every post, leave out the /newsletter step: a two-step funnel from /blog/* to the event is enough.',

  // 「Try these numbers」填进计算器的步骤名（与 `tools.funnel.example.*` 的短名不同：这是计算器里每一步的名字，设计稿 `PRESETS`）
  'tools.funnel.preset.checkout.1': 'Viewed a product',
  'tools.funnel.preset.checkout.2': 'Added to cart',
  'tools.funnel.preset.checkout.3': 'Reached checkout',
  'tools.funnel.preset.checkout.4': 'Purchased',
  'tools.funnel.preset.saas.1': 'Viewed pricing',
  'tools.funnel.preset.saas.2': 'Started signup',
  'tools.funnel.preset.saas.3': 'Reached welcome',
  'tools.funnel.preset.lead.1': 'Landing page',
  'tools.funnel.preset.lead.2': 'Started the form',
  'tools.funnel.preset.lead.3': 'Submitted the form',
  'tools.funnel.preset.lead.4': 'Thank-you page',
  'tools.funnel.preset.newsletter.1': 'Read a blog post',
  'tools.funnel.preset.newsletter.2': 'Opened /newsletter',
  'tools.funnel.preset.newsletter.3': 'Subscribed',

  // ---- #build「How do I build this funnel in Uvmeter?」（W5，截图由 `scripts/docs-shots/shot-pages/conversion-funnel-calculator.ts` 截）----
  'tools.funnel.build.title': 'How do I build this funnel in {brand}?',
  'tools.funnel.build.text':
    'Here is the same checkout recipe set up on a sample site in the <b>Funnels</b> report, with that site’s own numbers. {brand} fills in the counts from your human visitors, so there is nothing to type each week.',
  'tools.funnel.build.more': 'Every option is explained in <link>how to set up a conversion funnel</link>.',
  'tools.funnel.build.stepsLabel': 'How to build the checkout funnel in Uvmeter',
  'tools.funnel.build.open.text': 'In the sidebar, under <b>CONVERSIONS</b>, open <b>Funnels</b> and click <b>+ New funnel</b>.',
  'tools.funnel.build.open.strip': 'Funnels page',
  'tools.funnel.build.open.alt':
    'The Funnels page of a sample site with one funnel, Blog to newsletter. The + New funnel button is at the top right, next to the period.',
  'tools.funnel.build.open.caption': 'A site that already has one funnel. <bc>+ New funnel</bc> is at the top right.',
  'tools.funnel.build.steps.text':
    'Name it <b>Checkout</b> and add the four steps in order: <b>Page</b> <code>/products/*</code>, <b>Event</b> <code>add_to_cart</code>, <b>Page</b> <code>/checkout</code>, <b>Event</b> <code>purchase</code>.',
  'tools.funnel.build.steps.strip': 'New funnel · name and steps',
  'tools.funnel.build.steps.alt':
    'The New funnel dialog. Name: Checkout. Steps in order: Page /products/*, Event add_to_cart, Page /checkout, Event purchase, each with up, down and remove buttons, and + Add step below.',
  'tools.funnel.build.steps.caption':
    '<code>/products/*</code> matches every product page. An <bc>Event</bc> step must match the name your site sends exactly, upper and lower case included.',
  'tools.funnel.build.scope.text':
    'Leave <b>Steps happen</b> on <b>In one visit</b> — a checkout is done in one go — and check the preview before you save.',
  'tools.funnel.build.scope.strip': 'New funnel · steps happen and preview',
  // 预览里的四个数由截图脚本核对过（`ToolFunnelCalculatorContent.BUILD_SAMPLE`，示例站点的数），这里作参数传
  'tools.funnel.build.scope.alt':
    'The lower half of the New funnel dialog. Steps happen: In one visit is selected. Preview, last 7 days, human visitors: {counts}. Buttons: Cancel and Add funnel.',
  'tools.funnel.build.scope.caption':
    'A visit ends after 30 minutes without activity. A step with 0 in the preview usually means a mistyped path or event name.',
  'tools.funnel.build.report.text':
    'Click <b>Add funnel</b>. The report reads like this calculator: people at each step, how many left before the next, and the overall rate.',
  'tools.funnel.build.report.strip': 'Funnels page · the saved funnel',
  'tools.funnel.build.report.alt':
    'The Funnels page with Checkout selected: {overall}, {last} of {first} human visitors made it. Steps: /products/* {first}; add_to_cart {second}, {lost} left before it; /checkout {third}; purchase {last}.',
  'tools.funnel.build.report.caption':
    'Sample data: {last} of {first} human visitors bought, {overall}. Bot and suspect visitors are on a separate <bc>Not counted</bc> line, not in the steps.',

  // ---- #faq（本页四问，FAQPage 只标在这一页；第三问的「conversion rate calculator」链到 T3）----
  'tools.funnel.faq.title': 'Questions about funnel conversion rates',
  'tools.funnel.faq.good.q': 'What is a good funnel conversion rate?',
  'tools.funnel.faq.good.a':
    'There isn’t one number: it depends on what the steps are, how many there are and where your visitors come from. Compare a funnel with itself — this month against last month, or one channel against another — and work on the step with the biggest drop-off.',
  'tools.funnel.faq.fewer.q': 'Why does my funnel start with fewer people than my page views?',
  'tools.funnel.faq.fewer.a':
    'A funnel counts people, not page views: someone who opens five product pages is one person at step 1. In {brand} it also counts only human visitors; bot and suspect visits are shown on a separate line.',
  'tools.funnel.faq.rate.q': 'How is a funnel different from a conversion rate?',
  'tools.funnel.faq.rate.a':
    'A conversion rate is one number: how many visitors did one thing. A funnel splits the way there into steps, so you can see where people stop. For the single number, use the conversion rate calculator.',
  // 答案里做成链接的那几个字（必须原样出现在上一句里）
  'tools.funnel.faq.rate.link': 'conversion rate calculator',
  'tools.funnel.faq.edit.q': 'Can I change a funnel’s steps later?',
  'tools.funnel.faq.edit.a':
    'Yes. In {brand} the numbers are worked out from your visits each time you open the report, so an edited funnel shows your past data with the new steps straight away.',

  // ---- Related 四张卡（锚文本带对方的主词）----
  'tools.funnel.related.doc.title': 'Set up a conversion funnel',
  'tools.funnel.related.doc.text': 'Steps, “in one visit” or “within 7 days”, and how to read the report.',
  'tools.funnel.related.rate.title': 'Conversion rate calculator',
  'tools.funnel.related.rate.text': 'One goal, no steps: conversions ÷ visitors, plus revenue per visitor.',
  'tools.funnel.related.goals.title': 'Track conversion goals and revenue',
  'tools.funnel.related.goals.text': 'Send <code>add_to_cart</code> and <code>purchase</code> events, with revenue.',
  'tools.funnel.related.home.title': 'Web analytics and conversion tracking without bots',
  'tools.funnel.related.home.text': 'What {brand} is: human-only numbers, goals, funnels and retention.',

  // ---- 收尾横幅；`{pageviews}` 是 `PlanCatalog.pageviewsText` 格式化好的免费额度 ----
  'tools.funnel.closing.title': 'Stop typing the counts in',
  'tools.funnel.closing.text':
    '{brand} fills in every step from your human visitors and keeps bots out of the funnel. Free up to {pageviews} human pageviews a month.',
};
