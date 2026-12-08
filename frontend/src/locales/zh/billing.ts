import type en from '@/locales/en/billing';

/**
 * 中文 billing 模块（与 `@/locales/en/billing` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。2026-12-08 第 4 期 APP 批母语审校。
 *
 * 占位的中文渲染（照译名表「数字与价格的写法」）：`{date}` 是「2027年2月1日」，后面紧跟汉字不留空格；`{pageviews}` 是额度的紧凑写法「1万」，
 * 与「次」之间不留空格（`PlanCatalog.pageviewsText`）；`{used}` `{cap}` `{limit}` 是实数（`12,345`），与「次」之间留空格；`{price}` 是 `US$9`。
 * 套餐名 Free / Starter… 不译；Waffo 是支付服务商名，不译。
 */
export default {
  'billing.subtitle': '只按真人浏览量计费。判定为 suspect 的访问、机器人和爬虫一律不计费。',
  'billing.loadFailed.title': '套餐和用量加载失败',
  'billing.loadFailed.body': '服务器没有响应。你的套餐和数据都没有变化。',

  'billing.banner.ending.title': '免费内测将于 {date}结束',
  'billing.banner.ending.body': '届时{after}。已有站点会继续采集。付费套餐从 {date}起可以选购。',
  'billing.banner.ending.bodyWithRate': '届时{after}。已有站点会继续采集。{rate}付费套餐从 {date}起可以选购。',
  'billing.banner.ended.title': '免费内测已于 {date}结束，你已转为 Free 套餐',
  'billing.banner.ended.body':
    'Free 套餐每月 {pageviews}次真人浏览，最多 {sites} 个站点。你的站点和数据都还在，已有站点也会继续采集。你可以随时选择套餐。',
  'billing.banner.ended.cta': '选择套餐',
  'billing.rate.overCap': '按本月 {used} 次真人浏览计算，Free 套餐会在月内中途（达到 {cap} 次时）暂停采集；{plan}（每月 {price}）就够用。',
  'billing.rate.overFree': '按本月 {used} 次真人浏览计算，会超出 Free 套餐，但在 {cap} 次以内仍会继续记录。',

  'billing.plan.kicker': '当前套餐',
  'billing.plan.betaName': '免费内测',
  'billing.plan.betaEnding': '{date}结束，之后转为 Free。未绑定信用卡。',
  'billing.plan.betaOpen': '未绑定信用卡，内测期间无需付费。',
  'billing.plan.betaLimits': '不限浏览量 · 不限站点数',
  'billing.plan.freeStatus': '永久免费，未绑定信用卡。',
  'billing.plan.perYear': '每年 {price}',
  'billing.plan.perMonth': '每月 {price}',
  'billing.plan.limits': '每月 {pageviews}次真人浏览 · 最多 {sites} 个站点',
  'billing.subscription.canceling': '已取消 · {date}前仍有效，之后转为 Free',
  'billing.subscription.pastDue': '付款失败 · Waffo 正在重试',
  'billing.subscription.moves': '{date}起转为 {plan}',
  'billing.subscription.renews': '{date}续费',

  'billing.usage.label': '本月',
  'billing.usage.kicker': '本月 · {span}（UTC）',
  'billing.usage.resets': '{date}重置',
  'billing.usage.ofLimit': '/ {limit} 次真人浏览',
  'billing.usage.pct': '{pct}%',
  'billing.usage.pctOver': '{pct}% · 仍在记录',
  'billing.usage.noLimit': '次真人浏览 · 内测期间不限量',
  'billing.usage.excluded': '本月不计费：<bc>{count}</bc> 次判定为 suspect、bot 或 crawler 的访问。',
  'billing.usage.colSite': '站点',
  'billing.usage.colPageviews': '真人浏览量',
  'billing.usage.colShare': '占比',
  'billing.usage.noSites': '还没有站点。',

  'billing.history.kicker': '最近 6 个月',
  'billing.history.pct': '{pct}%',
  'billing.history.pctOver': '{pct}% · 超出',
  'billing.history.noteBeta': '柱条表示每月的真人浏览量，以浏览量最高的月份为满格。内测期间不设上限。',
  'billing.history.notePlan': '柱条表示每月的真人浏览量，以当前套餐的额度为满格。',

  'billing.after.title': '内测结束后',
  'billing.after.subtitle': '现在无需选择。内测结束后适用以下套餐，与定价页一致。',
  'billing.after.perMonth': '{price} / 月',
  'billing.after.fits': '适合本月用量',
  'billing.after.fitPaid': '按本月 {used} 次真人浏览计算，{plan}（每月 {price}）就够用。',
  'billing.after.fitFree': '按本月 {used} 次真人浏览计算，{plan} 就够用。',
  'billing.after.seePricing': '查看定价 →',
} satisfies Record<keyof typeof en, string>;
