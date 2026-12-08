import type en from '@/locales/en/pricing';

/**
 * 中文 pricing 模块（与 `@/locales/en/pricing` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - SEO（系统设计 §4 表、存档 `docs/seo/2026-12-07-zh-serp.md` §2）：title 正文「价格：只按真人浏览量计费」11 字，后缀 ` — {brand}`
 *   已带品牌，所以不写成表里的「Uvmeter 价格：…」（品牌会出现两次）；H1「{brand} 价格」；description 约 55 字。
 * - 价格一律写美元（`{price}` 是 `$9` 这类格式化好的金额），不换算人民币；套餐名不译。
 * - 计费规则与英文逐条对应（2026-12-03 产品负责人定的），不增不减；判定名 clean / suspect / bot / crawler 不译（用户 2026-12-07）。
 * - 「merchant of record」译「记录商户」并括注英文：国内读者对这个词不熟，括注便于搜索。
 */
export default {
  'pricing.seo.title': '网站统计价格：只按真人浏览量计费 — {brand}',
  'pricing.seo.description':
    '每月 {pageviews}次真人浏览以内免费，付费套餐每月 {price} 起。{brand} 只统计真人访客，机器人和爬虫的浏览从不计费。',
  'pricing.seo.offer.monthly': '{plan}（按月付）',
  'pricing.seo.offer.yearly': '{plan}（按年付）',
  'pricing.seo.breadcrumb': '价格',

  'pricing.kicker': '价格',
  'pricing.title': '{brand} 价格',
  'pricing.lead':
    '每月 {pageviews}次真人浏览以内，Uvmeter 就是免费网站统计。付费套餐每月 {price} 起，只计 clean 浏览量：bot、suspect 和 crawler 的访问从不计费。',
  'pricing.period.label': '计费周期',
  'pricing.period.month': '按月付',
  'pricing.period.year': '按年付 · 送 2 个月',

  'pricing.plansLabel': '套餐',
  'pricing.startFree': '免费开始',
  'pricing.card.pageviews': '每月 <b>{pageviews}</b>次真人浏览',
  'pricing.card.sites': '{sites, plural, other {最多 # 个站点}}',
  'pricing.card.botsFree': '机器人和爬虫从不计费',
  'pricing.card.choose': '选择 {plan}',
  'pricing.card.beta.free': '内测结束后仍然免费',
  'pricing.card.beta.paid': '内测结束后开放',
  'pricing.larger': '<b>每月真人浏览超过 {pageviews}次？</b>我们会为你定制合适的套餐。',
  'pricing.currencyNote': '价格以美元计。Waffo Pancake 作为记录商户（merchant of record）负责结账并处理销售税。',

  'pricing.beta.label': '免费内测',
  'pricing.beta.tag': '免费内测',
  'pricing.beta.signedIn': '前往我的站点',

  'pricing.includes.title': '所有套餐都包含',
  'pricing.includes.verdict': '每次浏览都有判定：clean、suspect、bot 或 crawler',
  'pricing.includes.crawlers': '按名字列出爬虫，说明每次访问的标记原因，以及流量来自哪些网络',
  'pricing.includes.reports': '访客、浏览量、来源、UTM 参数与广告点击 ID、页面停留时间',
  'pricing.includes.events': '记录自定义事件和登录用户',
  'pricing.includes.privacy': 'IP 地址在边缘节点做哈希处理、从不存储；原始访问记录保留 24 个月',

  'pricing.counting.title': '用量怎么算',
  'pricing.counting.clean': '只有判定为 clean 的浏览量计入用量，所有站点合计，按自然月（UTC）计算。',
  'pricing.counting.emails': '用到套餐额度的 80% 和 100% 时，我们会发邮件提醒你。',
  'pricing.counting.cap': '超出额度后仍会继续记录，最多记录到套餐额度的两倍。达到 {cap}% 时，采集会暂停，直到下月 1 日或你升级套餐。',
  'pricing.counting.overTwice': '如果连续两个月超出，我们会请你换到合适的套餐。',
  'pricing.counting.changes': '升级立即生效。降级和取消在已付费的周期结束时生效。',

  'pricing.faq.title': '计费问题',
  'pricing.faq.pageview.question': '什么算一次浏览？',
  'pricing.faq.pageview.answer':
    '访客在你任一站点上打开的每一个页面，包括单页应用里的地址变化。只有判定为 clean 的浏览计入套餐用量。自定义事件和页面停留时间报表不收费。',
  'pricing.faq.bots.question': '机器人会算进我的套餐用量吗？',
  'pricing.faq.bots.answer':
    '不会。判定为 suspect、bot 或 crawler 的访问会显示在看板上，但从不计费，所以即使遭到机器人攻击，账单也不会增加。',
  'pricing.faq.over.question': '超出套餐额度会怎样？',
  'pricing.faq.over.answer':
    '用到 80% 和 100% 时我们会发邮件提醒你，并继续记录，不额外收费。达到套餐额度的 {cap}% 时，我们会暂停采集到下月 1 日，并再发一封邮件；升级后一分钟内恢复采集。如果连续两个月超出，我们会请你换到合适的套餐。',
  'pricing.faq.failed.question': '扣款失败怎么办？',
  'pricing.faq.failed.answer':
    '我们会发邮件通知你，Waffo Pancake 会在接下来几天里重新尝试扣款。如果几次都没有成功，你的账号转为 Free。你的站点和数据都会保留。',
  'pricing.faq.cancel.question': '可以随时取消吗？',
  'pricing.faq.cancel.answer':
    '可以，在账号的「套餐与用量」页取消。套餐在已付费的周期结束前一直有效，之后账号转为 Free。你的数据会保留。',
  'pricing.faq.payment.question': '谁来处理付款？',
  'pricing.faq.payment.answer':
    'Waffo Pancake 是记录商户（merchant of record）：由它负责结账、从你的卡上扣款，并处理销售税和增值税。价格以美元计。',
  'pricing.faq.refunds.question': '可以退款吗？',
  'pricing.faq.refunds.answer':
    '付款一经完成不予退款，但重复扣款、取消生效后又发生的扣款，以及你所在国家的消费者法律要求退款的情况除外。向银行申请拒付之前，请先发邮件到 {email}。',
} satisfies Record<keyof typeof en, string>;
