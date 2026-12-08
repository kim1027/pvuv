import type en from '@/locales/en/retention';

/**
 * 中文 retention 模块（与 `@/locales/en/retention` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。机翻初稿，待第 4 期 APP 批母语审校。
 *
 * - `{who, select, users {…} other {…}}` 的分支名保持不变（访客 / 登录用户）；中文没有单复数，复数只留 `other`（`=0` 照留）。
 * - 同期群、留存、回访访客照译名表；`{week}` `{date}` 是「11月3日」这类短日期。
 */
export default {
  'retention.loadFailed': '留存数据没有加载出来',

  'retention.cohorts.title': '按首次访问的那一周，看谁回来了',
  'retention.cohorts.lead': '最近 8 周 · 每周从周一开始（UTC）· 不受上方时间范围影响',
  'retention.cohorts.computing': '正在统计最近 8 周回来的人，一般不到 20 秒。你可以先离开这个页面，回来时就算好了。',
  'retention.who.label': '统计对象',
  'retention.who.visitors': '访客',
  'retention.who.users': '登录用户',
  'retention.grid.label': '按首次访问所在周，{who, select, users {登录用户} other {访客}}的回访比例',
  'retention.grid.firstCame': '首次访问',
  'retention.grid.who': '{who, select, users {登录用户} other {访客}}',
  'retention.grid.week': '第 {n} 周',
  'retention.grid.all': '全部同期群',
  'retention.grid.weekOf': '{date} 那一周',
  'retention.cell.notYet': '{week}：第 {k} 周还没到',
  'retention.cell.nobody': '{week} 那一周没有首次访问的{who, select, users {登录用户} other {访客}}',
  'retention.cell.done': '{week} 那一周首次访问：{size} 人中有 {back} 人在第 {k} 周回来（{rate}）',
  'retention.cell.running': '{week} 那一周首次访问：{size} 人中目前有 {back} 人在第 {k} 周回来（本周还没过完）（{rate}）',
  'retention.cell.averageNone': '还没有同期群过完第 {k} 周',
  'retention.cell.average': '第 {k} 周，已过完这一周的 {count, plural, other {# 个同期群}}：{size} 人中有 {back} 人回来（{rate}）',
  'retention.legend.fewer': '回来的少',
  'retention.legend.more': '回来的多',
  'retention.legend.note': '· 第 1 周 = 首次访问那一周之后的 7 天，以此类推。每行最后一格是本周，还在累计。空白格表示那一周还没到。',
  'retention.safari':
    '<amber>Safari 会少算一周后的回访。</amber>Safari 和 iPhone 上的所有浏览器在访客离开 7 天后就不再认得他（这些{who, select, users {登录用户} other {访客}}中有 {share} 在用它们），所以从第 2 周起，实际回访率比这里显示的高。「登录用户」标签页没有这个限制。',

  'retention.noIdentify.title': '你的网站还没有告诉 Uvmeter 谁登录了',
  'retention.noIdentify.body':
    '访客登录后，用你自己的用户 ID 调用一次 identify。这样，一个人在手机上浏览、在电脑上下单，也只算一次，Safari 的 7 天 Cookie 限制也不再有影响。请用 ID，不要用邮箱：我们按你发来的原样存储。',
  'retention.noIdentify.docs': '如何追踪登录用户 →',

  'retention.young.title': '历史数据还不够',
  'retention.young.thisSite': '这个站点',
  'retention.young.none': '{site} 还没有真人访问。下方的「新访客与回访访客」在有人访问后就能用。',
  'retention.young.none.ready':
    '{site} 还没有真人访问。第一行要在完整的首周之后再过完整的一周才有数，也就是 {date}。下方的「新访客与回访访客」在有人访问后就能用。',
  'retention.young.started': '{site} {days, plural, =0 {今天} other {# 天前}}开始采集。下方的「新访客与回访访客」已经可以用了。',
  'retention.young.started.ready':
    '{site} {days, plural, =0 {今天} other {# 天前}}开始采集。第一行要在完整的首周之后再过完整的一周才有数，也就是 {date}。下方的「新访客与回访访客」已经可以用了。',

  'retention.newReturning.title': '{who, select, users {新登录用户与回访登录用户} other {新访客与回访访客}}',
  'retention.newReturning.legend.returning': '回访 · {rate}',
  'retention.newReturning.legend.new': '新 · {rate}',
  'retention.newReturning.computing': '正在统计{who, select, users {新登录用户与回访登录用户} other {新访客与回访访客}}…',
  'retention.newReturning.chartLabel': '每天的{who, select, users {新登录用户与回访登录用户} other {新访客与回访访客}}：这段时间回访占 {rate}。',
  'retention.newReturning.barLabel': '{day}：回访 {returning}，新 {fresh}',
  'retention.newReturning.tip.returning': '回访 {count}',
  'retention.newReturning.tip.new': '新 {count}',
  'retention.newReturning.note': '按天统计，只算真人{who, select, users {登录用户} other {访客}}。回访 = 更早的某一天来过。',

  'retention.sources.title': '哪些来源带来回访的人',
  'retention.sources.notYet': '要等有同期群过完第 4 周才会显示。上表最早的那一行会最先到。',
  'retention.sources.caption':
    '{from} – {to} 首次访问的{who, select, users {登录用户} other {访客}}（已过完第 4 周的最新几个同期群），按首次访问的渠道分。',
  'retention.sources.col.from': '首次来自',
  'retention.sources.col.new': '新增',
  'retention.sources.col.back': '第 4 周回访',
  'retention.sources.col.rate': '回访率',
} satisfies Record<keyof typeof en, string>;
