/**
 * 定价页 `/pricing` 的文案（`pages/Pricing`，设计稿 07 Pricing）：`<head>`、首屏、套餐卡、内测横幅的固定字、「Every plan includes」、
 * 「How usage is counted」与计费问答（同时进 FAQPage 结构化数据）。
 * 价签与内测的标题 / 正文 / 问答在 `plans` 模块（Plan & usage 也用）；套餐名不译。
 * `{pageviews}` 是千分位写法，`{price}` 是格式化好的美元金额，`{cap}` 是暂停线的百分数（`PlanCatalog.CAP_MULTIPLE` × 100），`{email}` 是支持邮箱。
 * 每条计费规则都是 2026-12-03 产品负责人定的：只算 clean · 80% / 100% 发邮件 · 200% 暂停到下月 1 日、升级 1 分钟内恢复 ·
 * 连续两个月超额请升级 · 扣款失败邮件 + Waffo 重试、仍失败回免费档 · 取消与降级当期结束生效。
 */
export default {
  // ---- <head>（`docs/seo/2026-12-03-docs-pricing-serp.md`：品牌导航型页面）：title 带类别词 bot-filtered web analytics；description 137 字符 ----
  'pricing.seo.title': 'Pricing for Bot-Filtered Web Analytics — {brand}',
  'pricing.seo.description':
    'Free up to {pageviews} human pageviews a month. Paid plans from {price}. {brand} counts only real visitors, so bots and crawlers are never billed.',
  // 结构化数据里每个付费价一条 Offer 的名字；`{plan}` 是套餐名
  'pricing.seo.offer.monthly': '{plan} (monthly)',
  'pricing.seo.offer.yearly': '{plan} (yearly)',
  // 面包屑 BreadcrumbList 里这一级
  'pricing.seo.breadcrumb': 'Pricing',

  // ---- 首屏：唯一的 H1 + 直接回答的第一段 + 月 / 年切换 ----
  'pricing.kicker': 'Pricing',
  'pricing.title': '{brand} pricing',
  'pricing.lead':
    'Start free with {pageviews} human pageviews a month. Paid plans start at {price} a month and count only clean pageviews — bots, suspect visits and crawlers are never billed.',
  'pricing.period.label': 'Billing period',
  'pricing.period.month': 'Monthly',
  'pricing.period.year': 'Yearly · 2 months free',

  // ---- 套餐区 ----
  'pricing.plansLabel': 'Plans',
  // 免费档按钮、内测横幅按钮（访客版）同一句
  'pricing.startFree': 'Start free',
  'pricing.card.pageviews': '<b>{pageviews}</b> human pageviews a month',
  'pricing.card.sites': '{sites, plural, one {Up to # site} other {Up to # sites}}',
  'pricing.card.botsFree': 'Bots and crawlers never billed',
  // 付费档按钮：Phase 3 接上结账之前一律用访客版的字（已登录的 Upgrade / Move to 还没做）
  'pricing.card.choose': 'Choose {plan}',
  // 内测里按钮换成虚线框的一句说明（设计稿 07d / 07e：内测里什么都不卖）
  'pricing.card.beta.free': 'Stays free after the beta',
  'pricing.card.beta.paid': 'Available after the beta',
  'pricing.larger': '<b>More than {pageviews} human pageviews a month?</b> We’ll set up a plan that fits.',
  'pricing.currencyNote': 'Prices in US dollars. Waffo Pancake handles checkout and sales tax as the merchant of record.',

  // ---- 免费内测横幅（设计稿 07d 访客 / 07e 已登录 / 07f 通知期）的固定字；标题与正文在 `plans.beta.*` ----
  'pricing.beta.label': 'Free beta',
  'pricing.beta.tag': 'Free beta',
  'pricing.beta.signedIn': 'Go to your sites',

  // ---- Every plan includes：所有档位功能一样，只差量与站点数；2026-12-07 去掉「Ad guard for AdSense · Soon」（AdSense 上线前不提）----
  'pricing.includes.title': 'Every plan includes',
  'pricing.includes.verdict': 'A verdict on every pageview: clean, suspect, bot or crawler',
  'pricing.includes.crawlers': 'Crawlers by name, why visits were flagged, and the networks they came from',
  'pricing.includes.reports': 'Visitors, pageviews, sources, UTM tags and ad click IDs, time on page',
  'pricing.includes.events': 'Custom events and signed-in users recorded',
  'pricing.includes.privacy': 'IP addresses hashed at the edge, never stored; raw visits kept 24 months',

  // ---- How usage is counted ----
  'pricing.counting.title': 'How usage is counted',
  'pricing.counting.clean': 'Only pageviews judged clean count, across all your sites, per calendar month (UTC).',
  'pricing.counting.emails': 'We email you at 80% and at 100% of your plan.',
  'pricing.counting.cap': 'Going over keeps recording up to twice your plan. At {cap}%, collection pauses until the 1st of next month, or until you upgrade.',
  'pricing.counting.overTwice': 'If you’re over two months in a row, we’ll ask you to move to a plan that fits.',
  'pricing.counting.changes': 'Upgrades start at once. Downgrades and cancellations take effect when the period you paid for ends.',

  // ---- 计费问答（只在这一页；首页 FAQ 一条都没有）----
  'pricing.faq.title': 'Billing questions',
  'pricing.faq.pageview.question': 'What counts as a pageview?',
  'pricing.faq.pageview.answer':
    'Each page a person opens on one of your sites, including address changes in single-page apps. Only pageviews judged clean count toward your plan. Custom events and time-on-page reports are free.',
  'pricing.faq.bots.question': 'Do bots count toward my plan?',
  'pricing.faq.bots.answer':
    'No. Visits judged suspect, bot or crawler are shown on your dashboard but never billed, so a bot attack doesn’t raise your bill.',
  'pricing.faq.over.question': 'What happens if I go over my plan?',
  'pricing.faq.over.answer':
    'We email you at 80% and 100% and keep recording, with no extra charge. At {cap}% of your plan we pause collection until the 1st of next month and email you again; upgrading restarts it within a minute. If you’re over two months in a row, we’ll ask you to move to a plan that fits.',
  'pricing.faq.failed.question': 'What if a payment fails?',
  'pricing.faq.failed.answer':
    'We email you, and Waffo Pancake tries the charge again over the next few days. If none of the tries goes through, your account moves to Free. Your sites and data stay.',
  'pricing.faq.cancel.question': 'Can I cancel anytime?',
  'pricing.faq.cancel.answer':
    'Yes, from Plan & usage in your account. Your plan stays active until the end of the period you paid for, then your account moves to Free. Your data stays.',
  'pricing.faq.payment.question': 'Who handles payment?',
  'pricing.faq.payment.answer':
    'Waffo Pancake is the merchant of record: it runs checkout, charges your card and handles sales tax and VAT. Prices are in US dollars.',
  'pricing.faq.refunds.question': 'Do you offer refunds?',
  'pricing.faq.refunds.answer':
    'Payments are final, except duplicate charges, charges after a cancellation took effect, and where consumer law in your country requires one. Email {email} before disputing a charge with your bank.',
};
