import type en from '@/locales/en/docs-goals';

/**
 * 中文 docs-goals 模块（与 `@/locales/en/docs-goals` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - SEO（系统设计 §4）：title 正文「如何追踪转化目标与收入」11 字，H1「用 {brand} 追踪转化目标与收入」；description 约 50 字。
 *   英文首段 “In {brand}, you track … on your site’s Goals page” 不直译成「在 Uvmeter 中」，改以「{brand} 的转化目标」作主语。
 * - 控制台上的叫法先按中文控制台写（第 3 期照这里与译名表）：「目标」页、「设为目标」「此事件带收入」「未计入」「大多不是真人」
 *   「页面访问 / 自定义事件」「归因」「转化所在的访问 / 首次访问」「渠道 / 来源 / 活动 / 进入页」「尚未收到收入金额」；
 *   界面名外面加「」，名字本身照英文用 `<b>` / `<em>` 加粗或斜体。
 * - 判定名（clean / bot / suspect）原样不译（用户 2026-12-07）；示例数字标「示例」。
 */
export default {
  'docs.goals.seo.title': '如何追踪转化目标与收入 — {brand}',
  'docs.goals.seo.h1': '用 {brand} 追踪转化目标与收入',
  'docs.goals.seo.description':
    '把注册、购买和感谢页设为转化目标，查看转化次数、转化率、收入以及带来转化的来源，全部只按真人计算。',
  'docs.goals.lead':
    '{brand} 的转化目标在站点的「<b>目标</b>」页设置：把访客到达的页面或网站发送的事件设为目标，就能看到转化次数、转化率、收入和带来转化的来源。只有判定为 clean 的浏览和事件才计入；判定为 bot 或 suspect 的单独列出，不计入总数。',

  'docs.goals.toc.setup': '添加目标',
  'docs.goals.toc.revenue': '发送收入',
  'docs.goals.toc.counting': '目标怎么计数',
  'docs.goals.toc.sources': '按来源看收入',
  'docs.goals.toc.bots': '机器人的转化',
  'docs.goals.toc.rules': '目标规则',

  'docs.goals.setup.title': '如何把注册和购买设为目标？',
  'docs.goals.setup.p1': '在站点的「<b>目标</b>」页添加目标，从两种类型里选一种：',
  'docs.goals.setup.page':
    '<b>页面目标</b>（<em>页面访问</em>）：访客到达某个页面，例如 <code>/thank-you</code> 或 <code>/welcome</code>。除了已经装好的统计代码，不需要再写代码。',
  'docs.goals.setup.event':
    '<b>事件目标</b>（<em>自定义事件</em>）：网站发送一个事件，例如注册后发送 {signup}、结账后发送 <code>purchase</code>。没有独立页面的动作都用它，带收入的也用它。',
  'docs.goals.setup.p2':
    '目标编辑窗口里的事件列表列出网站最近 7 天发送过的自定义事件及次数：选一个，或者直接输入网站还没发送过的事件名。「<b>目标</b>」页还会列出当前时间范围里出现过、但还不是目标的事件，每个旁边都有「<b>设为目标</b>」，点击后会打开编辑窗口，并预先选好这个事件。还没发过事件？请看<link>如何发送第一个事件</link>。',
  'docs.goals.setup.note': '新目标会用已有的访问和事件计算，所以一建好就能看到全部历史数据；修改目标后也会这样重新计算。',
  'docs.goals.setup.signIn': '目标在看板里按站点设置：<link>登录</link>后即可添加。',

  'docs.goals.revenue.title': '如何随事件发送收入？',
  'docs.goals.revenue.p1':
    '发送事件时用 <code>revenue</code> 传金额、用 <code>currency</code> 传币种，再在事件目标上勾选「<b>此事件带收入</b>」，并选择同一种币种。',
  'docs.goals.revenue.number':
    '<code>revenue</code> 必须是数字：写 <code>29</code>，不要写 {quoted}。金额按币种的主单位计，所以 <code>29</code> 表示 29 美元，而不是 29 美分。',
  'docs.goals.revenue.currency':
    '<code>currency</code> 是 3 个大写字母的币种代码，要与目标设置的币种一致（不另选就是 USD）。每个目标只有一种币种。',
  'docs.goals.revenue.other': '用其他币种发送、或没带币种的购买，照样算一次转化，只是金额不会加进收入。',
  'docs.goals.revenue.none': '收到第一笔金额之前，目标上显示「<em>尚未收到收入金额</em>」。',

  'docs.goals.counting.title': '目标是每次都计数，还是每位访客只算一次？',
  'docs.goals.counting.p1': '两种都算，分别显示为不同的数字。每个目标的卡片上显示：',
  'docs.goals.counting.conversions':
    '大号数字是转化次数：每一次匹配、且自身判定为 clean 的浏览或事件都算。同一个人买了两次，就算两次。',
  'docs.goals.counting.visitors':
    '下面一行「<em>N 位访客 · X% 转化率</em>」：完成转化的访客数（同一个浏览器不管转化几次只算一次），以及这个数除以该时间范围内全部真人访客得到的转化率。',
  'docs.goals.counting.example':
    '示例：1,600 位真人访客中，有 32 位访客完成了 40 次购买，转化率是 2%。每张卡片还会和上一个等长时间段比较。',
  'docs.goals.counting.toolLine': '如果手上已经有数字，想直接算出转化率，可以用免费的<link>转化率计算器</link>。',
  'docs.goals.counting.key':
    '如果同一笔购买可能发送两次（比如访客刷新了感谢页，或在两个标签页里打开了它），请把订单号这类唯一值作为第三个参数传入 key。事件名和 key 都相同的事件只算一次，收入也只加一次。',
  'docs.goals.counting.note':
    '以最先记录的那一次为准，判定也沿用它的，即使后来的重复落在另一个时间范围里。key 最长 64 个字符；没带 key 的事件每次都计入。',

  'docs.goals.sources.title': '如何按流量来源查看转化和收入？',
  'docs.goals.sources.p1':
    '选中一个目标的卡片，在下方「<b>带来转化的来源</b>」一栏查看：真人访客、转化次数、转化率和收入，可以按「<b>渠道</b>」「<b>来源</b>」「<b>活动</b>」或「<b>进入页</b>」细分（每种最多 20 行）。',
  'docs.goals.sources.credit': '「<b>归因</b>」决定转化算在哪一次访问上：',
  'docs.goals.sources.converting': '「<b>转化所在的访问</b>」（默认）：完成转化的那次访问从哪里来。',
  'docs.goals.sources.first':
    '「<b>首次访问</b>」：这个浏览器最早从哪里来，最多往前追溯 13 个月。适合访客今天读了文章、下周才购买的情况。',
  'docs.goals.sources.note': '你在这个站点其他报表上设置的时间范围和筛选在这里同样生效。点击某一行，所有报表都会按它筛选。',

  'docs.goals.bots.title': '机器人触发的转化怎么处理？',
  'docs.goals.bots.p1':
    '它们不计入上面任何一个数字，而是在「<b>未计入</b>」卡片里单独列出：每个目标下判定为 bot 或 suspect 的匹配浏览和事件、它们占该目标全部事件的比例、最常见的标记原因，以及最主要的来源网络。已知爬虫完全不算在内。',
  'docs.goals.bots.p2':
    '这样，虚假注册和垃圾表单提交就不会抬高你的转化率。如果一个目标超过一半的事件判定为 bot 或 suspect，目标上会标出「<b>多数非真人</b>」：这时就该给那个表单加上验证码或蜜罐链接了。',

  'docs.goals.rules.title': '页面目标和事件目标有哪些规则？',
  'docs.goals.rules.p1': '页面目标按路径匹配，事件目标按事件名精确匹配；只有事件目标能带收入。具体规则如下：',
  'docs.goals.rules.rule': '规则',
  'docs.goals.rules.means': '说明',
  'docs.goals.rules.page': '页面目标',
  'docs.goals.rules.page.text':
    '只匹配路径，不含域名和查询参数。* 匹配任意内容，所以 /thank-you* 也会匹配 /thank-you/pro。粘贴完整网址时只保留路径部分。',
  'docs.goals.rules.event': '事件目标',
  'docs.goals.rules.event.text': '精确匹配事件名，区分大小写，长度 1–64 个字符。Signup 和 signup 是两个不同的事件。',
  'docs.goals.rules.kind': '目标类型',
  'docs.goals.rules.kind.text': '添加目标时选定，之后不能修改。要换类型，请新建一个目标。',
  'docs.goals.rules.name': '目标名称',
  'docs.goals.rules.name.text': '同一站点内不能重名。',
  'docs.goals.rules.revenue': '收入',
  'docs.goals.rules.revenue.text':
    '仅限事件目标。每个目标只能设一种币种（3 个字母的代码，默认 USD）。只有 revenue 是数字、且 currency 与目标的币种一致时，金额才会累加。',
  'docs.goals.rules.repeats': '重复事件',
  'docs.goals.rules.repeats.text': '事件名相同、key 也相同的事件只算一次，以最先记录的那次为准。没带 key 的事件每次都计入。',
  'docs.goals.rules.history': '历史数据',
  'docs.goals.rules.history.text': '新建或修改的目标会用已有的事件计算，立即覆盖全部历史数据。',
  'docs.goals.rules.who': '计入哪些',
  'docs.goals.rules.who.text':
    '只计入判定为 clean 的匹配浏览和事件。判定为 bot 或 suspect 的放进「未计入」；爬虫完全不算在内。',
  'docs.goals.rules.funnels': '<link>漏斗步骤</link>按同样的规则匹配页面和事件，所以能用作目标的路径或事件名，也能用作漏斗步骤。',
} satisfies Record<keyof typeof en, string>;
