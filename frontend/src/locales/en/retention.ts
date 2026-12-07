/**
 * 17 Retention 的文案（`pages/SiteRetention`：17.1 同期群与 17a / 17b、17.2 新老访客、17.3 哪些来源带来会回来的人、17c / 17d）。
 * 页名与页头一句话在 `console.sitePage.*`。
 * 「访客 / 登录用户」在各句里用 ICU select：`{who, select, users {…} other {…}}`（`who` 是 `visitors` / `users`），不拼名词进句子。
 */
export default {
  'retention.loadFailed': 'Couldn’t load Retention',

  // ---- 17.1 同期群：最近 8 周（周一起，UTC），不受上面的周期影响 ----
  'retention.cohorts.title': 'Who came back, by the week they first came',
  'retention.cohorts.lead': 'Last 8 weeks · weeks start Monday (UTC) · not affected by the period above',
  'retention.cohorts.computing':
    'Working out who came back over the last 8 weeks. This usually takes under 20 seconds; you can leave this page and it’ll be ready when you’re back.',
  'retention.who.label': 'Who counts',
  'retention.who.visitors': 'Visitors',
  'retention.who.users': 'Signed-in users',
  'retention.grid.label': 'Share of {who, select, users {signed-in users} other {visitors}} who came back, by week of first visit',
  'retention.grid.firstCame': 'FIRST CAME',
  'retention.grid.who': '{who, select, users {USERS} other {VISITORS}}',
  'retention.grid.week': 'W{n}',
  'retention.grid.all': 'All cohorts',
  'retention.grid.weekOf': 'Week of {date}',
  // 一格的悬停说明：`{week}` 是同期群那周（短日期），`{k}` 第几周，`{back}` `{size}` 格式化好的人数，`{rate}` 百分比
  'retention.cell.notYet': '{week}: week {k} hasn’t happened yet',
  'retention.cell.nobody': 'No {who, select, users {signed-in users} other {visitors}} first came the week of {week}',
  'retention.cell.done': 'First came the week of {week}: {back} of {size} came back in week {k} ({rate})',
  // 每行最后一格是本周，还在进行：说「so far」，免得把还在长的数读成低谷（与设计稿的出入，记在系统设计 §16）
  'retention.cell.running': 'First came the week of {week}: {back} of {size} came back so far in week {k} (still running) ({rate})',
  // All cohorts 行只平均已过完那一周的同期群（设计稿「Average of the cohorts that reached week k」）
  'retention.cell.averageNone': 'No cohort has finished week {k} yet',
  'retention.cell.average':
    'Week {k}, across the {count, plural, one {# cohort} other {# cohorts}} that finished it: {back} of {size} came back ({rate})',
  'retention.legend.fewer': 'Fewer came back',
  'retention.legend.more': 'More came back',
  'retention.legend.note':
    '· Week 1 = the 7 days after the first week, and so on. The last cell in each row is this week, still filling in. Blank cells haven’t happened yet.',
  // Safari 的琥珀条（系统设计 §6.5 已知限制，界面如实说）：`{share}` 是用 Safari / iPhone 浏览器的比例
  'retention.safari':
    '<amber>Safari undercounts returns after a week.</amber> Safari and every iPhone browser forget a visitor after 7 days away ({share} of these {who, select, users {signed-in users} other {visitors}} use them), so from week 2 on the real rates are higher than shown. The Signed-in users tab doesn’t have this limit.',

  // ---- 17a 登录用户还没有（还没调 identify）----
  'retention.noIdentify.title': 'Your site doesn’t tell Uvmeter who is signed in yet',
  'retention.noIdentify.body':
    'Call identify once your visitor signs in, with your own user id. Then a person who reads on their phone and buys on their laptop counts once, and Safari’s 7-day cookie limit stops mattering. Use an id, not an email: it’s stored as you send it.',
  'retention.noIdentify.docs': 'How to track signed-in users →',

  // ---- 17b 历史不够：有没有访问 × 知不知道第一行哪天有数，各一整句；`{days}` 按 UTC 天算，0 说 today ----
  'retention.young.title': 'Not enough history yet',
  // 站点名还没拿到时的兜底
  'retention.young.thisSite': 'This site',
  'retention.young.none': '{site} hasn’t had a human visit yet. New vs returning, below, works as soon as people arrive.',
  'retention.young.none.ready':
    '{site} hasn’t had a human visit yet. The first row fills in once a full week has passed after a full first week, on {date}. New vs returning, below, works as soon as people arrive.',
  'retention.young.started':
    '{site} started collecting {days, plural, =0 {today} one {# day ago} other {# days ago}}. New vs returning, below, works already.',
  'retention.young.started.ready':
    '{site} started collecting {days, plural, =0 {today} one {# day ago} other {# days ago}}. The first row fills in once a full week has passed after a full first week, on {date}. New vs returning, below, works already.',

  // ---- 17.2 新老访客（跟周期）：「回访」= 更早的某天来过（后端按首访日判）----
  'retention.newReturning.title': 'New and returning {who, select, users {signed-in users} other {visitors}}',
  'retention.newReturning.legend.returning': 'Returning · {rate}',
  'retention.newReturning.legend.new': 'New · {rate}',
  'retention.newReturning.computing': 'Counting new and returning {who, select, users {signed-in users} other {visitors}}…',
  'retention.newReturning.chartLabel':
    'New and returning {who, select, users {signed-in users} other {visitors}} per day: {rate} returning over the period.',
  'retention.newReturning.barLabel': '{day}: {returning} returning, {fresh} new',
  'retention.newReturning.tip.returning': 'Returning {count}',
  'retention.newReturning.tip.new': 'New {count}',
  'retention.newReturning.note': 'Per day, human {who, select, users {signed-in users} other {visitors}}. Returning = seen on an earlier day.',

  // ---- 17.3 哪些来源带来会回来的人（第 4 周已过完的同期群）----
  'retention.sources.title': 'Which sources bring people who come back',
  'retention.sources.notYet': 'Shows once a cohort has finished its fourth week back. The oldest row in the table above gets there first.',
  'retention.sources.caption':
    '{who, select, users {Signed-in users} other {Visitors}} who first came {from} – {to} (the newest cohorts with a finished week 4), by the channel of that first visit.',
  'retention.sources.col.from': 'FIRST CAME FROM',
  'retention.sources.col.new': 'NEW',
  'retention.sources.col.back': 'BACK IN WEEK 4',
  'retention.sources.col.rate': 'RATE',
};
