/**
 * 套餐与免费内测的共用文案（`core/billing/plan-catalog.ts` 的价签、`core/billing/free-beta.ts` 的横幅与问答）。
 * 首页价格栏、定价页、Plan & usage、控制台侧栏与通知条都从这里取，改一处全改。
 *
 * 数字不写死在文案里：价格、额度、站点数都从 `PlanCatalog` 经占位参数传进来；套餐名（Free / Starter…）不译、也是参数。
 * 内测的承诺边界见 `FreeBeta` 的文件头（不说邮件、不说缓冲期、不写还没定的结束日）。
 */
export default {
  // ---- 价签（设计稿 07 的卡片）：`{price}` 是已格式化的美元金额（`PlanCatalog.usd`）----
  'plans.price.forever': 'forever',
  'plans.price.noCard': 'No card needed',
  'plans.price.perYear': '/ year',
  'plans.price.perMonth': '/ month',
  'plans.price.yearlyMonthly': '{price} a month, billed yearly',
  'plans.price.ifYearly': '{price} if paid yearly',

  // ---- 免费内测（07d–07f、10j / 10k）：`{date}` 是结束日（`Feb 1, 2027`），`{free}` 是 `plans.beta.freeTerms` 那半句 ----
  'plans.beta.title.ending': '{brand} is free until {date}',
  'plans.beta.title.open': '{brand} is free while it’s in beta',
  'plans.beta.body.ending':
    'That’s when the beta ends. After that, accounts move to {free} and the plans below can be chosen. Sites you already have keep collecting.',
  'plans.beta.body.open':
    'Every feature, with no card, no checkout and no pageview or site limits. We’ll tell you at least a month before the beta ends; after that, accounts move to Free and the plans below apply.',
  'plans.beta.faq.question': 'Is {brand} free right now?',
  'plans.beta.faq.answer.ending':
    'Yes, until {date}, when the beta ends. After that your account moves to {free}. Sites you already have keep collecting, and you can choose a paid plan any time from {date}.',
  'plans.beta.faq.answer.open':
    'Yes. While {brand} is in beta, every account gets every feature at no charge, with no card, no checkout and no pageview or site limits. We’ll tell you at least a month before the beta ends, on this page and in your account. After it ends, your account moves to {free} and you can choose a paid plan any time.',
  // 通知期里「之后你在哪一档」（`FreeBeta.afterText`）：付费账号照它自己的套餐（`{plan}` 是套餐名）
  'plans.beta.after.paid': 'your {plan} plan applies',
  'plans.beta.after.free': 'your account is on Free: {pageviews} human pageviews a month and up to {sites} sites',
  'plans.beta.freeTerms': 'Free ({pageviews} human pageviews a month, up to {sites} sites)',
};
