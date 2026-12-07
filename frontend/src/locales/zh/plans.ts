import type en from '@/locales/en/plans';

/**
 * 中文 plans 模块（与 `@/locales/en/plans` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * 套餐名（Free / Starter…）不译、经 `{plan}` 传入；`{price}` 是已格式化的美元金额（`$9`），中文照写美元、不换算。
 * `{date}` 由 `DateFormat.calendarDay` 按页面语言格式化（中文页是「2027年2月1日」），句子里不再加「日」。
 */
export default {
  'plans.price.forever': '永久免费',
  'plans.price.noCard': '无需绑定信用卡',
  'plans.price.perYear': '/ 年',
  'plans.price.perMonth': '/ 月',
  'plans.price.yearlyMonthly': '折合每月 {price}，按年付',
  // `{price}` 是全年的总价（`$90`），不是月价
  'plans.price.ifYearly': '按年付 {price}',

  // `{date}` 渲染成「2027年2月1日」，后面紧跟汉字时不留空格（「2027年2月1日前」）
  'plans.beta.title.ending': '{date}前，{brand} 可免费使用',
  'plans.beta.title.open': '内测期间，{brand} 可免费使用',
  'plans.beta.body.ending':
    '内测在这一天结束。之后账号转为 {free}，也可以选择下面的套餐。已有的站点会继续采集。',
  'plans.beta.body.open':
    '全部功能都能用，无需绑定信用卡、无需付款，浏览量和站点数也不设上限。我们会在内测结束前至少一个月通知你；结束后，账号转为 Free，下面的套餐开始生效。',
  'plans.beta.faq.question': '{brand} 现在免费吗？',
  'plans.beta.faq.answer.ending':
    '免费，直到 {date}内测结束。之后你的账号转为 {free}。已有的站点会继续采集；从 {date}起，你随时可以选择付费套餐。',
  'plans.beta.faq.answer.open':
    '免费。{brand} 内测期间，每个账号都能免费使用全部功能，无需绑定信用卡、无需付款，浏览量和站点数也不设上限。我们会在内测结束前至少一个月，在本页和你的账号里通知你。结束后，你的账号转为 {free}，你可以随时选择付费套餐。',
  'plans.beta.after.paid': '你的 {plan} 套餐开始生效',
  'plans.beta.after.free': '你的账号转为 Free 套餐：每月 {pageviews}次真人浏览，最多 {sites} 个站点',
  'plans.beta.freeTerms': 'Free 套餐（每月 {pageviews}次真人浏览，最多 {sites} 个站点）',
} satisfies Record<keyof typeof en, string>;
