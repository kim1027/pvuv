/**
 * 16 Funnels 的文案（`pages/SiteFunnels`：磁贴、16a–16e、16.2 步骤、16.3 Where they drop、漏斗弹窗 M5–M5c）与漏斗相关 store 的提示
 * （`stores/funnels` 起步漏斗、`stores/funnel-editor` 的 toast 与表单错误）。页名、页头一句话与「+ New funnel」在 `console.sitePage.*`。
 * 文档截图脚本 `scripts/docs-shots/` 按这里的 key 取字找按钮（「Add funnel」「+ Add step」…，`ShotText`，2026-12-08 起中英文同一套）：
 * 改文案不用同步脚本；改 key 名时 typecheck 会报到脚本那边。
 */
export default {
  'funnels.loadFailed': 'Couldn’t load your funnels',
  // 步骤的类型标签（16.2、16a 起步漏斗）
  'funnels.kind.page': 'PAGE',
  'funnels.kind.event': 'EVENT',

  // ---- 16.1 磁贴：比的是完成率（流量涨了、转化没变，不该显示成「▲」）----
  'funnels.tiles.label': 'Funnels',
  'funnels.tile.select': 'Show {funnel} below',
  'funnels.tile.edit': 'Edit {funnel}',
  // `{span}`：days = 7 天内，visit = 同一次访问
  'funnels.tile.shape': '{count, plural, one {# step} other {# steps}} · {span, select, days {within 7 days} other {in one visit}}',
  'funnels.tile.computing': 'Working it out…',
  'funnels.tile.of': '{finished} of {entered} human visitors made it',

  // ---- 16a 还没有漏斗 ----
  'funnels.empty.kicker': 'No funnels yet',
  'funnels.empty.title': 'See where people drop out on the way to a goal',
  'funnels.empty.lead':
    'A funnel is the path you expect: a few pages or events, in order. Uvmeter counts how many humans make each step, and works it out over your whole history, so the numbers are there as soon as you save.',
  'funnels.empty.starter.goal': 'A starter, from your top pages and your goal “{goal}”',
  'funnels.empty.starter': 'A starter, from your top pages',
  'funnels.empty.addStarter': 'Add this funnel',
  'funnels.empty.adding': 'Adding…',
  'funnels.empty.buildOwn': 'Build your own',
  'funnels.empty.build': 'Build a funnel',

  // ---- 16c 还在算 ----
  'funnels.computing.title': 'Working out {name} over {days} days…',
  'funnels.computing.body':
    'Following every visitor through the steps takes a moment for long ranges — usually under 20 seconds. You can leave this page; it’ll be ready when you’re back, and the next time is instant.',

  // ---- 16.2 每一步 ----
  'funnels.steps.within.7d': 'Steps within 7 days of step 1 · human visitors',
  'funnels.steps.within.visit': 'Steps in one visit · human visitors',
  // 两步之间那行：`{lost}` 格式化好的人数，`{pct}` 一位小数的百分比，`{time}` 中位时长
  'funnels.step.left': '{lost} left · {pct}',
  'funnels.step.went': '{pct} went on',
  'funnels.step.median': 'median {time} to the next step',
  // 16.2 末尾：被排除的 bot / suspect 访客
  'funnels.notCounted':
    'Not counted: {started} bot or suspect visitors started this funnel and {finished} of them “finished” it. They’re in none of the numbers above.',

  // ---- 16b 有一步没人到：`{step}` 是上一步的序号；`{span}`：days = 7 天内，visit = 同一次访问 ----
  'funnels.nobody.title': 'Nobody got to step {n}',
  'funnels.nobody.edit': 'Edit the funnel →',
  'funnels.nobody.event':
    'No human visitor sent the event {pattern} after step {step} {span, select, days {within 7 days.} other {in the same visit.}} Event names match exactly, case included.',
  'funnels.nobody.page':
    'No human visitor reached a page matching {pattern} after step {step} {span, select, days {within 7 days.} other {in the same visit.}} A typo in the path is the usual reason.',
  // `{pages}` 是近似页面的路径，逗号分隔
  'funnels.nobody.pageSimilar':
    'No human visitor reached a page matching {pattern} after step {step} {span, select, days {within 7 days.} other {in the same visit.}} Pages seen that start the same way: {pages}. A typo in the path is the usual reason.',

  // ---- 16.3 Where they drop（低于整体那一步的 ¾ 标红）----
  'funnels.drop.title': 'Where they drop',
  'funnels.drop.splitBy': 'Split by',
  'funnels.drop.empty': 'No human visitor started this funnel in this period.',
  'funnels.drop.note':
    'Each column: the share of visitors on the step before who made this step. <red>Red</red> = under ¾ of the funnel’s own rate for that step, where this group stalls. Click a row to filter every report by it.',
  'funnels.by.channel': 'Channel',
  'funnels.by.channel.head': 'CHANNEL',
  'funnels.by.device': 'Device',
  'funnels.by.device.head': 'DEVICE',
  'funnels.by.country': 'Country',
  'funnels.by.country.head': 'COUNTRY',
  'funnels.col.value': 'VALUE',
  'funnels.col.entered': 'ENTERED',
  'funnels.col.toStep': '→ STEP {n}',
  'funnels.col.madeIt': 'MADE IT',
  'funnels.value.unknown': 'Unknown',

  // ---- 漏斗弹窗（设计稿 FunnelModal · M5 新建 / 编辑 · M5a 不够两步 · M5b 删除确认 · M5c 到 8 步）----
  'funnels.modal.kicker.edit': 'Edit funnel',
  'funnels.modal.kicker.new': 'New funnel',
  'funnels.modal.title.edit': 'Edit {name}',
  'funnels.modal.title.editUnnamed': 'Edit funnel',
  'funnels.modal.title.add': 'Build a funnel',
  'funnels.modal.name': 'Name',
  'funnels.modal.steps': 'Steps, in order',
  'funnels.modal.step.kind': 'Step {n} kind',
  'funnels.modal.step.page': 'Page',
  'funnels.modal.step.event': 'Event',
  'funnels.modal.step.pattern': 'Step {n} {kind, select, page {page path} other {event name}}',
  'funnels.modal.step.up': 'Move step {n} up',
  'funnels.modal.step.down': 'Move step {n} down',
  'funnels.modal.step.remove': 'Remove step {n}',
  'funnels.modal.addStep': '+ Add step',
  'funnels.modal.full': '{max} steps is the most. Long paths read better as two funnels.',
  // `{any}` 是等宽的「*」
  'funnels.modal.stepsHint':
    'Page: the path without the domain, {any} matches anything. Event: the name your site sends, exactly. Your goals’ pages and events work as steps too.',
  // M5「Steps happen」的两项与各自的说明（设计稿 M5 原文）
  'funnels.modal.within': 'Steps happen',
  'funnels.within.visit': 'In one visit',
  'funnels.within.visit.hint': 'Every step in the same visit (a visit ends after 30 minutes without activity).',
  'funnels.within.7d': 'Within 7 days',
  'funnels.within.7d.hint': 'Each later step counts if it happens within 7 days of step 1, in any visit from the same browser.',
  'funnels.modal.preview': 'PREVIEW · LAST 7 DAYS · HUMAN VISITORS',
  'funnels.modal.preview.fill': 'Fill in two steps to see the numbers',
  'funnels.modal.preview.zero': 'A step with 0: check its path or event name.',
  'funnels.modal.notSaved': 'Not saved',
  'funnels.modal.delete': 'Delete funnel',
  'funnels.modal.cancel': 'Cancel',
  'funnels.modal.saving': 'Saving…',
  'funnels.modal.save': 'Save',
  'funnels.modal.add': 'Add funnel',
  'funnels.modal.confirm.title': 'Delete “{name}”?',
  'funnels.modal.confirm.body': 'The funnel leaves this page. Your pages and events stay; build it again and every number comes back.',
  'funnels.modal.confirm.keep': 'Keep it',
  'funnels.modal.confirm.deleting': 'Deleting…',

  // ---- toast 与表单错误（`stores/funnels`、`stores/funnel-editor`；toast 只报成功，错误就地说）----
  'funnels.toast.saved': 'Funnel saved. Worked out again over your history',
  'funnels.toast.added': 'Funnel added. It covers your history too',
  'funnels.toast.deleted': 'Funnel deleted. Your pages and events are kept',
  // M5a：`{min}` 是最少几步（`FunnelEditorStore.MIN_STEPS`）
  'funnels.error.tooFew': 'A funnel needs at least {min} steps with a page or an event filled in.',
  'funnels.error.deleteFailed': 'Couldn’t delete the funnel. Please try again.',
  'funnels.error.unknown': 'Something went wrong. Please try again.',
  'funnels.error.saveFailed': 'Couldn’t save the funnel. Please try again.',
  // 16a 起步漏斗加失败（后端没给原因时），挂在按钮下面
  'funnels.error.starterFailed': 'Couldn’t add the funnel. Try building your own.',
};
