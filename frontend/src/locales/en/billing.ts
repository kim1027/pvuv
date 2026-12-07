/**
 * Plan & usage（`pages/Billing`，设计稿 10 / 10j–10l，`/billing`）的文案：说明条、CURRENT PLAN、THIS MONTH、LAST 6 MONTHS、After the beta。
 * 内测横幅 10j 与「之后在哪一档」那半句与定价页共用，在 `plans.beta.*`；页面标题与面包屑同名，在 `console.crumb.billing`。
 *
 * 数字一律是格式化好的字符串参数（`NumberFormat.int`、`PlanCatalog.usd`），套餐名（Free / Starter…）不译、也是参数；
 * 句子里写死的「Free」照原文（10l 只对回到 Free 的账号说）。
 */
export default {
  'billing.subtitle': 'Only human pageviews count. Suspect visits, bots and crawlers are never billed.',
  'billing.loadFailed.title': 'Couldn’t load your plan and usage',
  'billing.loadFailed.body': 'The server didn’t answer. Your plan and your data are unchanged.',

  // ---- 顶部说明条（`BillingContent.banner`）：10k 通知期（产品负责人「不给缓冲」，所以提前说清楚）· 10l 已结束、回到 Free ----
  'billing.banner.ending.title': 'The free beta ends on {date}',
  // `{after}` 是 `plans.beta.after.*`；按本月用量有话要说时用带 `{rate}` 的那条（`billing.rate.*`）
  'billing.banner.ending.body': 'From then {after}. Sites you already have keep collecting. Paid plans can be chosen from {date}.',
  'billing.banner.ending.bodyWithRate':
    'From then {after}. Sites you already have keep collecting. {rate} Paid plans can be chosen from {date}.',
  'billing.banner.ended.title': 'The free beta ended on {date} — you’re on Free now',
  'billing.banner.ended.body':
    'Free is {pageviews} human pageviews a month and up to {sites} sites. Your sites and data are all still here, and sites you already have keep collecting. Choose a plan whenever you like.',
  'billing.banner.ended.cta': 'Choose a plan',
  // 10k：按本月用量，回到 Free 后会怎样；`{cap}` 是 Free 的 2 倍（`PlanCatalog.CAP_MULTIPLE`），`{plan}` / `{price}` 是放得下的那一档
  'billing.rate.overCap':
    'At this month’s {used} human pageviews, Free would pause collection partway through a month (at {cap}); {plan} ({price} a month) covers it.',
  'billing.rate.overFree': 'At this month’s {used} human pageviews you’d be over Free; recording continues up to {cap}.',

  // ---- CURRENT PLAN 卡（`BillingContent.planCard`）：内测时是「Free beta · $0 · 不限量」----
  'billing.plan.kicker': 'Current plan',
  'billing.plan.betaName': 'Free beta',
  'billing.plan.betaEnding': 'Ends {date}, then Free. No card on file.',
  'billing.plan.betaOpen': 'No card on file. Nothing to pay during the beta.',
  'billing.plan.betaLimits': 'No pageview limit · no site limit',
  'billing.plan.freeStatus': 'Free forever. No card on file.',
  'billing.plan.perYear': '{price} a year',
  'billing.plan.perMonth': '{price} a month',
  // 套餐卡与 After the beta 每一档共用
  'billing.plan.limits': '{pageviews} human pageviews a month · up to {sites} sites',
  // 付费订阅的状态一行（设计稿 10d–10g）
  'billing.subscription.canceling': 'Cancelled · active until {date}, then Free',
  'billing.subscription.pastDue': 'Payment failed · Waffo is retrying',
  'billing.subscription.moves': 'Moves to {plan} on {date}',
  'billing.subscription.renews': 'Renews {date}',

  // ---- THIS MONTH 卡（`UsageCard`）：超过 100% 写「still recording」—— Phase 4 的暂停还没上，不能说会暂停 ----
  'billing.usage.label': 'This month',
  // `{span}` 是 `common.month.span`（`Dec 1–31`）
  'billing.usage.kicker': 'This month · {span} (UTC)',
  'billing.usage.resets': 'Resets {date}',
  'billing.usage.ofLimit': 'of {limit} human pageviews',
  'billing.usage.pct': '{pct}%',
  'billing.usage.pctOver': '{pct}% · still recording',
  'billing.usage.noLimit': 'human pageviews · no limit during the beta',
  'billing.usage.excluded': 'Not billed this month: <bc>{count}</bc> suspect, bot and crawler visits.',
  'billing.usage.colSite': 'SITE',
  'billing.usage.colPageviews': 'HUMAN PAGEVIEWS',
  'billing.usage.colShare': 'SHARE',
  'billing.usage.noSites': 'No sites yet.',

  // ---- LAST 6 MONTHS（`HistoryCard`）：设计稿写「against that month’s plan」，后端不存历史套餐，照抄会说错，所以写 current plan ----
  'billing.history.kicker': 'Last 6 months',
  'billing.history.pct': '{pct}%',
  'billing.history.pctOver': '{pct}% · over',
  'billing.history.noteBeta': 'Bars are human pageviews per month, against your busiest month. Nothing is capped during the beta.',
  'billing.history.notePlan': 'Bars are human pageviews against your current plan.',

  // ---- After the beta（`AfterBetaCard`，设计稿 10j）：只读的目录，没有购买按钮；FITS THIS MONTH 是 Claude 的提议（2026-12-04 产品负责人「1. 保留」）----
  'billing.after.title': 'After the beta',
  'billing.after.subtitle': 'Nothing to choose yet. These are the plans that apply once the beta ends, the same as on Pricing.',
  'billing.after.perMonth': '{price} / month',
  'billing.after.fits': 'Fits this month',
  'billing.after.fitPaid': 'At this month’s {used} human pageviews, you’d fit {plan} ({price} a month).',
  'billing.after.fitFree': 'At this month’s {used} human pageviews, you’d fit {plan}.',
  'billing.after.seePricing': 'See Pricing →',
};
