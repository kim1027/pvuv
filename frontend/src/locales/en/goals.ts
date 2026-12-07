/**
 * 15 Goals 的文案（`pages/SiteGoals`：磁贴、15a–15e、15.2–15.4、目标弹窗 M4–M4c）与目标相关 store 的提示
 * （`stores/goal-editor` 的 toast 与表单错误）。页名、页头一句话与「+ New goal」在 `console.sitePage.*`。
 */
export default {
  'goals.loadFailed': 'Couldn’t load your goals',
  'goals.makeIt': 'Make it a goal',

  // ---- 15.1 磁贴 ----
  'goals.tiles.label': 'Goals',
  'goals.tile.select': 'Show {goal} below',
  'goals.tile.edit': 'Edit {goal}',
  'goals.tile.kind.page': 'PAGE',
  'goals.tile.kind.event': 'EVENT',
  // 口径：转化率 = 有转化的真人访客 ÷ 真人访客；`{rate}` 是格式化好的百分比
  'goals.tile.rate': '{count, plural, one {# visitor} other {# visitors}} · {rate} conversion rate',
  // 带收入的目标这期一笔可用金额都没有：别画成 $0（设计稿：那读起来是「没卖出去」）
  'goals.tile.noRevenue': 'No revenue amount sent yet',
  'goals.tile.revenue': '{money} revenue · {delta}',

  // ---- 15c 还不是目标的事件：`{name}` 是等宽的事件名，`{count}` 是格式化好的条数 ----
  'goals.suggested.lead': '<blue>Your site also sends</blue> events that aren’t goals yet:',
  'goals.suggested.chip': '{name} · {count} · Make it a goal',

  // ---- 15a 还没有目标 ----
  'goals.empty.kicker': 'No goals yet',
  'goals.empty.title': 'Decide what counts as a conversion',
  'goals.empty.lead':
    'A goal is a page people reach or an event your site sends. Goals count your whole history, so if those visits are already here you’ll see numbers straight away. Only human visits count; bot conversions are listed apart.',
  'goals.empty.page.title': 'Count a page',
  // `{first}` `{second}` 是等宽的示例路径（不译）
  'goals.empty.page.body': 'Like {first} or {second}. Works with the script you already have, nothing to change on your site.',
  'goals.empty.page.button': 'Add a page goal',
  'goals.empty.event.title': 'Send an event',
  // `{revenue}` 是等宽的属性名（不译）
  'goals.empty.event.body': 'For things that aren’t a page: a signup, a download, a purchase. Add {revenue} to see money.',
  'goals.empty.event.docs': 'How to track goals and revenue →',
  'goals.empty.seen': 'EVENTS YOUR SITE ALREADY SENDS · LAST {days} DAYS',

  // ---- 15.2「{目标} per day」与 15b Nothing yet ----
  'goals.daily.title': '{goal} per day',
  'goals.daily.legend': 'Conversions (human visits)',
  'goals.daily.chartLabel': '{goal} per day over the last {days} days: {total} conversions, {previous} in the period before.',
  // 一根柱子的读屏名：`{previous}` 是上一周期那天的数（原样，不加千分位）
  'goals.daily.barLabel': '{day}: {count, plural, one {# conversion} other {# conversions}}; {previousDay}: {previous}',
  'goals.daily.tip': '{count, plural, one {# conversion} other {# conversions}} · {rate} of human visitors',
  'goals.daily.nothing': 'Nothing yet',
  // 15b 的为什么：设计稿只有「…, or before」（从来没有过）一种；以前有过、这段时间没有时照实说上次是哪天（后端给的「历史上最近一次」）
  'goals.nothing.why.page.never': 'No human visit reached a page matching {pattern} in the last {days} days, or before.',
  'goals.nothing.why.page.last': 'No human visit reached a page matching {pattern} in the last {days} days. The last one was on {date}.',
  'goals.nothing.why.event.never': 'Your site hasn’t sent the event {pattern} in the last {days} days, or before.',
  'goals.nothing.why.event.last': 'Your site hasn’t sent the event {pattern} in the last {days} days. The last one was on {date}.',
  'goals.nothing.hint.event':
    'Event names are matched exactly, case included. Check the name in uvmeter.track() on your site, or pick one your site already sends when you edit the goal.',
  'goals.nothing.hint.page': 'Paths are matched without the domain or the query string; * matches anything.',
  // `{pages}` 是近似页面的路径，逗号分隔
  'goals.nothing.hint.pageSimilar':
    'Paths are matched without the domain or the query string; * matches anything. Pages seen that start the same way: {pages}. Edit the goal if one of them is it.',

  // ---- 15.3 What brings {目标}（用户 2026-12-04「4 可以」：转化算到转化那次访问或首次访问）----
  'goals.sources.title': 'What brings {goal}',
  'goals.sources.byLabel': 'Break down by',
  'goals.sources.creditLabel': 'Credit',
  'goals.sources.empty': 'No human visits in this period.',
  // `{credit}` 是下面两句 creditNote 之一
  'goals.sources.note': '{credit} Rate = human visitors who converted ÷ human visitors. Click a row to filter every report by it.',
  'goals.creditNote.first': 'Credit: where each converting visitor first came from (same browser, up to 13 months back).',
  'goals.creditNote.visit': 'Credit: where the converting visit came from.',
  'goals.by.channel': 'Channel',
  'goals.by.channel.head': 'CHANNEL',
  'goals.by.source': 'Source',
  'goals.by.source.head': 'SOURCE',
  'goals.by.campaign': 'Campaign',
  'goals.by.campaign.head': 'CAMPAIGN',
  'goals.by.landing_page': 'Landing page',
  'goals.by.landing_page.head': 'LANDING PAGE',
  'goals.credit.visit': 'Converting visit',
  'goals.credit.first': 'First visit',
  'goals.col.value': 'VALUE',
  'goals.col.humanVisitors': 'HUMAN VISITORS',
  'goals.col.conversions': 'CONVERSIONS',
  'goals.col.conversionRate': 'CONVERSION RATE',
  'goals.col.revenue': 'REVENUE',
  // 没有值的行：来源 = 直接访问，活动 = 没带活动（设计稿的写法）
  'goals.value.direct': '(direct)',
  'goals.value.noCampaign': '(no campaign)',
  'goals.value.unknown': 'Unknown',

  // ---- 15.4 Not counted：bot / suspect 访问里的目标事件 ----
  'goals.notCounted.title': 'Not counted',
  'goals.notCounted.lead': 'Goal events from visits judged bot or suspect · in none of the numbers above',
  // MOSTLY NOT HUMAN 是表格里的行标签（`ReportTable` 的 `RowTag`），这里说的是同一个词
  'goals.notCounted.note':
    'Fake signups and form spam land here instead of in your conversion rate. MOSTLY NOT HUMAN: more than half of the goal’s events came from bot or suspect visits — worth a captcha or a honeypot on that form.',
  'goals.notCounted.empty': 'Nothing to leave out: every goal event in this period came from a human visit.',
  'goals.col.goal': 'GOAL',
  'goals.col.notCounted': 'NOT COUNTED',
  'goals.col.ofAllEvents': 'OF ALL EVENTS',
  'goals.col.topReason': 'TOP REASON',
  'goals.col.topNetwork': 'TOP NETWORK',

  // ---- 目标弹窗（设计稿 GoalModal · M4 新建 / 编辑 · M4a 页面 · M4b 删除确认 · M4c 重名）----
  'goals.modal.kicker.edit': 'Edit goal',
  'goals.modal.kicker.new': 'New goal',
  'goals.modal.title.edit': 'Edit {name}',
  'goals.modal.title.editUnnamed': 'Edit goal',
  'goals.modal.title.add': 'Add a goal',
  'goals.modal.name': 'Name',
  'goals.modal.name.hint': 'What you’ll see on the tile, like “Signup” or “Bought a cookbook”.',
  'goals.modal.counts': 'Counts',
  'goals.modal.kind': 'Goal kind',
  'goals.modal.kind.event': 'Custom event',
  'goals.modal.kind.page': 'Page visit',
  // 设计稿只画了编辑事件目标的那句（「for a page」）；编辑页面目标时说另一种
  'goals.modal.kindFixed': 'A goal’s kind can’t change. Add a new goal for {kind, select, event {a page} other {an event}} instead.',
  'goals.modal.footnote.edit': 'Saving recounts this goal over your whole history.',
  'goals.modal.footnote.add': 'Counts your whole history as soon as you add it — no waiting. Only human visits count.',
  'goals.modal.notSaved': 'Not saved',
  'goals.modal.delete': 'Delete goal',
  'goals.modal.cancel': 'Cancel',
  'goals.modal.saving': 'Saving…',
  'goals.modal.save': 'Save',
  'goals.modal.add': 'Add goal',
  // M4b：设计稿第一条原文是「The goal and its numbers leave Goals, Funnels that use it, and filters」，
  // 但漏斗存的是自己的步骤、不引用目标，目标也不是筛选维度 —— 删目标只影响 Goals，照实写（2026-12-05，回写设计稿）
  'goals.modal.confirm.title': 'Delete “{name}”?',
  'goals.modal.confirm.leaves': 'The goal and its numbers leave Goals.',
  // `{pattern}` 是等宽的事件名 / 路径
  'goals.modal.confirm.stays':
    'Your {pattern} {kind, select, page {visits} other {events}} stay. Add the goal again and every number comes back.',
  'goals.modal.confirm.keep': 'Keep it',
  'goals.modal.confirm.deleting': 'Deleting…',
  'goals.modal.event': 'Event name',
  'goals.modal.event.loading': 'Loading the events your site sends…',
  'goals.modal.event.taken': 'already a goal',
  'goals.modal.event.other': 'Another name',
  'goals.modal.event.other.hint': 'The exact name you pass to uvmeter.track(), case included.',
  'goals.modal.event.typeOther': '+ Another name (an event your site doesn’t send yet)',
  'goals.modal.event.hint': 'Events your site sent in the last 7 days, with how many. Names match exactly, case included.',
  'goals.modal.revenue': 'This event carries revenue',
  // 后面紧跟币种下拉框；`{revenue}` 是等宽的属性名
  'goals.modal.revenue.read': 'Read the amount from {revenue}, in',
  'goals.modal.revenue.currency': 'Currency',
  'goals.modal.revenue.other': 'Events in another currency still count as conversions; their amount isn’t added.',
  'goals.modal.page': 'Page path',
  // `{pattern}` 是输入框的示例通配、`{match}` 是它也算进去的一个路径
  'goals.modal.page.hint': 'Without the domain or the query string. * matches anything: {pattern} also counts {match}.',
  'goals.modal.page.matches': 'MATCHES · PAGES SEEN',
  // 原文不分单复数（1 也写 views），照原样
  'goals.modal.page.views': '{views} views',
  'goals.modal.page.none': 'No page seen matches yet. That’s fine if the page isn’t live; it starts counting when it is.',

  // ---- toast 与表单错误（`stores/goal-editor`；只报「已完成」，错误就地显示）----
  'goals.toast.saved': 'Goal saved. Recounting its whole history',
  'goals.toast.added': 'Goal added. Counting your whole history',
  'goals.toast.deleted': 'Goal deleted. Its events stay',
  'goals.error.deleteFailed': 'Couldn’t delete the goal. Please try again.',
  'goals.error.unknown': 'Something went wrong. Please try again.',
  'goals.error.saveFailed': 'Couldn’t save the goal. Please try again.',
};
