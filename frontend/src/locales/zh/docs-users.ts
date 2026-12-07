import type en from '@/locales/en/docs-users';

/**
 * 中文 docs-users 模块（与 `@/locales/en/docs-users` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - 主词「用户 ID 追踪登录用户」（`docs/seo/2026-12-07-zh-serp.md` §2）：title「用用户 ID 追踪登录用户与留存」，H1 以「用 {brand}」开头；
 *   首段以动作开头，不写「在 Uvmeter 中，」（系统设计 §4）。
 * - 控制台里的叫法先用中文（译名表「控制台的页名与按钮」）：「留存」页；同期群表头 FIRST CAME → 首次访问、All cohorts → 全部同期群、
 *   Not enough history yet → 历史数据还不够、New and returning → 新访客与回访访客；Visitors / Signed-in users 的切换 → 按访客 / 按登录用户。
 *   第 3 期翻控制台时照这里的写法。W1 … W8 是界面上的列名，照写。
 */
export default {
  'docs.users.seo.title': '用用户 ID 追踪登录用户与留存 — {brand}',
  'docs.users.seo.h1': '用 {brand} 追踪登录用户与留存',
  'docs.users.seo.description': '用户登录后调用 identify，就能跨设备认出同一个人；再按周看同期群，了解有多少人回访。只算真人，不需要个人信息。',
  'docs.users.lead':
    '用 {brand} 追踪登录用户，只需在用户登录后调用 <code>uvmeter.identify</code>；之后站点的「<b>留存</b>」页会按周显示首次访问后有多少人回访。所有数字都不含机器人和爬虫；ID 由你自己定，不需要姓名或邮箱。',

  'docs.users.toc.identify': '识别登录用户',
  'docs.users.toc.cohorts': '读懂同期群报表',
  'docs.users.toc.who': '按访客还是按登录用户',
  'docs.users.toc.returning': '回访访客',
  'docs.users.toc.sources': '带来回访的来源',
  'docs.users.toc.computing': '正在计算',

  'docs.users.identify.title': '怎样用 JavaScript 识别登录用户？',
  'docs.users.identify.p1':
    '用户登录后，立即用你自己的用户 ID 调用 <code>uvmeter.identify</code>；退出登录时调用 <code>uvmeter.reset</code>。此后这个浏览器发出的每次浏览和每个事件都带上这个 ID，跨访问一直有效，直到调用 reset 为止。',
  'docs.users.identify.stored': 'ID 超过 64 个字符的部分会截掉，并保存在浏览器的本地存储里，所以这台设备之后的访问不必再调用 identify，也会关联到同一个人。',
  'docs.users.identify.devices': '用户在哪台设备上登录，就在哪台设备上调用一次：这样他的手机和笔记本电脑才会合并为<b>同一个登录用户</b>。',
  'docs.users.identify.reset':
    '<code>reset</code> 会清除这个 ID 并开始一次新的访问，共用设备上的下一个人就会从头算起。浏览器自己的访客 ID 不变。',
  'docs.users.identify.calloutTitle': '用内部 ID，不要用邮箱地址',
  'docs.users.identify.callout':
    '不要在 ID、事件属性或页面地址里发送姓名、邮箱等个人信息。ID 会按你发送的原样保存，我们的<link>服务条款</link>也不允许这样做。',

  'docs.users.cohorts.title': '怎样读懂同期群留存报表？',
  'docs.users.cohorts.p1':
    '打开站点的「<b>留存</b>」页：每一行是一个按周划分的同期群，即首次真人访问落在那一周的人；每个格子显示其中有多少比例的人在之后某一周回访。',
  'docs.users.cohorts.headColumn': '列',
  'docs.users.cohorts.headMeans': '含义',
  'docs.users.cohorts.firstCame': '首次访问',
  'docs.users.cohorts.firstCame.text': '同期群，显示为「… 当周」：首次真人访问落在那一周的所有人。周按 UTC 计算，从周一开始。',
  'docs.users.cohorts.size': '访客数 / 用户数',
  'docs.users.cohorts.size.text': '这个同期群里有多少人。',
  'docs.users.cohorts.weeks': 'W1 … W8',
  'docs.users.cohorts.weeks.text':
    '首周之后的每一周里，至少有一次真人访问的人占同期群的比例：W1 是紧接着的下一周。最早的同期群只到 W7，也就是本周，所以 W8 这一列一直是空的。',
  'docs.users.cohorts.all': '全部同期群',
  'docs.users.cohorts.all.text': '最上面一行：所有已走完那一周的同期群的平均值，按同期群人数加权。',
  'docs.users.cohorts.grid': '表格始终显示<b>最近 8 周</b>的同期群，最新的一行是本周。切换时间范围不会改变它。',
  'docs.users.cohorts.lastCell': '每行最后一个有数的格子是本周，数据还在增加，所以一行最多只有第 1 到第 7 周的数据。空着的格子表示那一周还没到。',
  'docs.users.cohorts.filters':
    '筛选条件作用于<b>首次访问</b>：筛选「渠道为 Search」时，看到的是首次从 Search 渠道来的人；回访不论从哪里来都算。',
  'docs.users.cohorts.humans': '首次访问和回访都只算真人访问。',
  'docs.users.cohorts.note':
    '新站点的表格会显示「<b>历史数据还不够</b>」，并给出第一行开始有数据的日期。下方的「<b>新访客与回访访客</b>」从第一天起就能用。',

  'docs.users.who.title': '按访客还是按登录用户：该看哪一个？',
  'docs.users.who.p1':
    '加上 identify 之前看「<b>按访客</b>」，加上之后切到「<b>按登录用户</b>」：它跟踪的是同一个人在不同浏览器和设备上的访问，而不只是一个浏览器。',
  'docs.users.who.headView': '视角',
  'docs.users.who.headOne': '一个人指的是',
  'docs.users.who.headKnow': '注意事项',
  'docs.users.who.visitors': '按访客',
  'docs.users.who.visitors.one': '一个浏览器，靠 _hm_vid Cookie 识别。',
  'docs.users.who.visitors.know': '不用写代码。同一个人用手机和笔记本电脑访问，会算成两个人。',
  'docs.users.who.users': '按登录用户',
  'docs.users.who.users.one': '你用 identify 发送的一个用户 ID，跨浏览器和设备。',
  'docs.users.who.users.know': '需要接入 identify。只统计用户处于登录状态的访问。',
  'docs.users.who.safari':
    '访客隔 7 天没来，Safari 和 iPhone 上的所有浏览器就会忘掉他；如果你的读者里用这些浏览器的人多，从第 2 周起按访客算的留存会比实际偏低。报表会在表格下方注明这一点。按登录用户算没有这个限制。',
  'docs.users.who.note': '如果你的站点还没发送过任何 ID，「按登录用户」视角显示的不是表格，而是上面那两行代码。',

  'docs.users.returning.title': '什么样的访客算回访访客？',
  'docs.users.returning.p1':
    '回访访客是指在更早的某一天（按 UTC 日计）已有过真人访问的浏览器。「<b>留存</b>」页上的「<b>新访客与回访访客</b>」卡片按天显示两者，并跟随你选的时间范围。',
  'docs.users.returning.p2':
    '{brand} 靠一个第一方 Cookie <code>_hm_vid</code> 认出浏览器，它保存一个随机 ID，有效期约 13 个月。清除 Cookie、使用无痕窗口或换一台设备，同一个人都会重新算作新访客；对会登录的用户，identify 可以补上这个缺口。还会存哪些内容，见<link>安装指南</link>。',

  'docs.users.sources.title': '哪些来源带来的人会回访？',
  'docs.users.sources.p1':
    '「<b>哪些来源带来回访的人</b>」卡片回答这个问题：针对已过完第 4 周的最近几个同期群，按每个人首次访问的渠道，列出人数以及其中在第 4 周回访的人数。',
  'docs.users.sources.filter': '点击某一行，整页就只看首次从这个渠道来的人。',
  'docs.users.sources.channels': '渠道的归类规则与所有报表相同，见<link>流量来源</link>。',
  'docs.users.sources.goals': '想知道哪些来源带来的人会注册或购买，而不只是回访，可以用按首次访问归因的<link>转化目标</link>。',
  'docs.users.sources.note': '同期群走完第 4 周之前，这张卡片只显示说明，不显示表格。',

  'docs.users.computing.title': '留存报表为什么显示「正在计算」？',
  'docs.users.computing.p1':
    '因为它要从最近 8 周的每一次真人访问里算出谁回访了，第一次打开时可能要等一会儿，通常不到 20 秒。你可以先离开这个页面；它会每隔几秒自动检查一次，回来时结果就已经好了。',
  'docs.users.computing.note': '结果会保留下来。如果表格包含今天，5 分钟后会重新计算一次；计算期间显示的是上一次的数字。',
} satisfies Record<keyof typeof en, string>;
