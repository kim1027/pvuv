import type en from '@/locales/en/funnels';

/**
 * 中文 funnels 模块（与 `@/locales/en/funnels` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。2026-12-08 第 4 期 APP 批母语审校：「走完」「{pct} 继续」与公开的文档、漏斗计算器一致，保留。
 *
 * - `funnels.within.visit` / `funnels.within.7d` 第 2 期已译（公开的漏斗计算器页借用这两个名字），不改；
 * - 「Steps happen」「Where they drop」「流失 / 继续率」照译名表；判定名 bot / suspect 不译；
 * - `{span, select, days {…} other {…}}` 与 `{kind, select, …}` 的分支名保持不变。
 */
export default {
  'funnels.loadFailed': '漏斗加载失败',
  'funnels.kind.page': '页面',
  'funnels.kind.event': '事件',

  'funnels.tiles.label': '漏斗',
  'funnels.tile.select': '在下方查看 {funnel}',
  'funnels.tile.edit': '编辑 {funnel}',
  'funnels.tile.shape': '{count, plural, other {# 步}} · {span, select, days {7 天内} other {一次访问内}}',
  'funnels.tile.computing': '正在计算…',
  'funnels.tile.of': '{entered} 位真人访客中有 {finished} 位走完',

  'funnels.empty.kicker': '还没有漏斗',
  'funnels.empty.title': '看看访客在完成目标前从哪一步流失',
  'funnels.empty.lead':
    '漏斗就是你预期访客走的路径：按顺序排列的几个页面或事件。Uvmeter 统计每一步有多少真人到达，并回溯全部历史数据，保存后马上就能看到数字。',
  'funnels.empty.starter.goal': '根据你的热门页面和目标「{goal}」生成的起步漏斗',
  'funnels.empty.starter': '根据你的热门页面生成的起步漏斗',
  'funnels.empty.addStarter': '添加这个漏斗',
  'funnels.empty.adding': '正在添加…',
  'funnels.empty.buildOwn': '自己建一个',
  'funnels.empty.build': '新建漏斗',

  'funnels.computing.title': '正在计算 {name} 最近 {days} 天的数据…',
  'funnels.computing.body': '时间范围较长时，逐一跟踪每位访客走过的步骤需要一点时间，通常不到 20 秒。你可以先离开此页，回来时就算好了，下次打开会立即显示。',

  'funnels.steps.within.7d': '第 1 步之后 7 天内的步骤 · 真人访客',
  'funnels.steps.within.visit': '一次访问内的步骤 · 真人访客',
  'funnels.step.left': '流失 {lost} · {pct}',
  'funnels.step.went': '{pct} 继续',
  'funnels.step.median': '到下一步的中位用时 {time}',
  'funnels.notCounted': '未计入：{started} 位判定为 bot 或 suspect 的访客进入了这个漏斗，其中 {finished} 位「走完」了。这些访客不计入上方任何数字。',

  'funnels.nobody.title': '没有人到达第 {n} 步',
  'funnels.nobody.edit': '编辑漏斗 →',
  'funnels.nobody.event':
    '在第 {step} 步之后{span, select, days {的 7 天内} other {的同一次访问中}}，没有真人访客触发事件 {pattern}。事件名需完全一致，区分大小写。',
  'funnels.nobody.page':
    '在第 {step} 步之后{span, select, days {的 7 天内} other {的同一次访问中}}，没有真人访客访问匹配 {pattern} 的页面。通常是路径写错了。',
  'funnels.nobody.pageSimilar':
    '在第 {step} 步之后{span, select, days {的 7 天内} other {的同一次访问中}}，没有真人访客访问匹配 {pattern} 的页面。开头相同的已有页面：{pages}。通常是路径写错了。',

  'funnels.drop.title': '在哪里流失',
  'funnels.drop.splitBy': '拆分维度',
  'funnels.drop.empty': '这段时间没有真人访客进入这个漏斗。',
  'funnels.drop.note':
    '每一列表示上一步的访客中到达这一步的比例。<red>红色</red> = 低于整个漏斗在这一步比例的 ¾，说明这组访客卡在这一步。点击某一行，可按它筛选所有报表。',
  'funnels.by.channel': '渠道',
  'funnels.by.channel.head': '渠道',
  'funnels.by.device': '设备',
  'funnels.by.device.head': '设备',
  'funnels.by.country': '国家',
  'funnels.by.country.head': '国家',
  'funnels.col.value': '值',
  'funnels.col.entered': '进入',
  'funnels.col.toStep': '→ 第 {n} 步',
  'funnels.col.madeIt': '走完',
  'funnels.value.unknown': '未知',

  'funnels.modal.kicker.edit': '编辑漏斗',
  'funnels.modal.kicker.new': '新建漏斗',
  'funnels.modal.title.edit': '编辑 {name}',
  'funnels.modal.title.editUnnamed': '编辑漏斗',
  'funnels.modal.title.add': '新建漏斗',
  'funnels.modal.name': '名称',
  'funnels.modal.steps': '步骤（按顺序）',
  'funnels.modal.step.kind': '第 {n} 步的类型',
  'funnels.modal.step.page': '页面',
  'funnels.modal.step.event': '事件',
  'funnels.modal.step.pattern': '第 {n} 步的{kind, select, page {页面路径} other {事件名}}',
  'funnels.modal.step.up': '第 {n} 步上移',
  'funnels.modal.step.down': '第 {n} 步下移',
  'funnels.modal.step.remove': '删除第 {n} 步',
  'funnels.modal.addStep': '+ 添加步骤',
  'funnels.modal.full': '最多 {max} 步。路径太长的话，拆成两个漏斗看得更清楚。',
  'funnels.modal.stepsHint': '页面：不含域名的路径，{any} 匹配任意内容。事件：网站发送的事件名，需完全一致。已设为目标的页面和事件也可以作为步骤。',
  'funnels.modal.within': '步骤发生在',
  'funnels.within.visit': '一次访问内',
  'funnels.within.visit.hint': '所有步骤都在同一次访问中（30 分钟没有活动，这次访问就结束）。',
  'funnels.within.7d': '7 天内',
  'funnels.within.7d.hint': '后面每一步只要在第 1 步之后 7 天内发生就计入，可以是同一浏览器的任意一次访问。',
  'funnels.modal.preview': '预览 · 最近 7 天 · 真人访客',
  'funnels.modal.preview.fill': '填好两个步骤就能看到数字',
  'funnels.modal.preview.zero': '有步骤为 0：请检查它的路径或事件名。',
  'funnels.modal.notSaved': '未保存',
  'funnels.modal.delete': '删除漏斗',
  'funnels.modal.cancel': '取消',
  'funnels.modal.saving': '正在保存…',
  'funnels.modal.save': '保存',
  'funnels.modal.add': '添加漏斗',
  'funnels.modal.confirm.title': '删除「{name}」？',
  'funnels.modal.confirm.body': '该漏斗会从本页移除。页面和事件数据会保留，重新建立后所有数字都会恢复。',
  'funnels.modal.confirm.keep': '保留',
  'funnels.modal.confirm.deleting': '正在删除…',

  'funnels.toast.saved': '漏斗已保存，已按历史数据重新计算',
  'funnels.toast.added': '漏斗已添加，已包含历史数据',
  'funnels.toast.deleted': '漏斗已删除，页面和事件数据仍保留',
  'funnels.error.tooFew': '漏斗至少需要 {min} 个步骤，每一步都要填写页面或事件。',
  'funnels.error.deleteFailed': '删除漏斗失败，请重试。',
  'funnels.error.unknown': '出了点问题，请重试。',
  'funnels.error.saveFailed': '保存漏斗失败，请重试。',
  'funnels.error.starterFailed': '添加漏斗失败，试试自己建一个。',
} satisfies Record<keyof typeof en, string>;
