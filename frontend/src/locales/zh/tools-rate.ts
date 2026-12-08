import type en from '@/locales/en/tools-rate';

/**
 * 中文 tools-rate 模块（与 `@/locales/en/tools-rate` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`；
 * 中文选词见 `docs/seo/2026-12-07-zh-serp.md` 工具页一节）。
 *
 * - 主词「转化率计算器」：中文第一页是几张通用转化率计算器与 SaaS 指标页，页面类型与本页一致；title / H1 / description 主词打头，
 *   H1 按系统设计 §4 带 Uvmeter（英文 H1 不带 `{brand}`，这里写字面「Uvmeter」）。
 * - 「visitors」一律译「访客」、「sessions」译「访问次数」（不用「会话」，译名表）；「Average order」译「客单价」（国内电商的通用说法）。
 * - 控制台的页名、按钮、对话框里的字（Goals、+ New goal、Custom event、Not counted…）用中文并加「」，与第 3 期的中文控制台一致；
 *   译名表没收的几项（「自定义事件」「此事件带收入」「添加目标」）第 3 期翻控制台时照这里对齐。
 * - 判定名 bot / suspect 不译（用户 2026-12-07）；事件名、路径、币种代码原样。
 */
export default {
  'tools.rate.seo.title': '转化率计算器：网站与网店转化率在线计算 — {brand}',
  'tools.rate.seo.h1': '转化率计算器：用 Uvmeter 算网站和网店的转化率',
  'tools.rate.seo.description':
    '转化率计算器：转化数除以访客数即得转化率；填入销售额，还能算出每访客收入和客单价，并估算混在访客里的机器人把转化率拉低了多少。',
  'tools.rate.seo.appName': '{brand} 转化率计算器',

  'tools.rate.intro.lead':
    '转化率怎么算？转化率公式是：转化数 ÷ 访客数 × 100。填入访客数和转化数就能算出转化率，再填上收入，还能看到每访客收入和客单价。这个计算器与 {brand} 的目标报表一样按人数计算，不按访问次数，还能估算混在访客数里的机器人会把转化率拉低多少。',

  'tools.rate.card.label': '转化率计算器',
  'tools.rate.card.required': '· 必填',
  'tools.rate.card.visitors': '访客数',
  'tools.rate.card.visitorsHint': '按人数，不按访问次数：同一浏览器在这段时间里只算一次。',
  'tools.rate.card.conversions': '转化数',
  'tools.rate.card.conversionsHint': '注册、购买、表单提交等，统计时间与访客数相同。',
  'tools.rate.more.title': '转化数比访客数还多。',
  'tools.rate.more.text':
    '你统计的可能是订单数而不是人数：一个人买两次，是两次转化，但只是一位访客。{brand} 的转化率里每位转化的访客只算一次，所以不会超过 100%。',
  'tools.rate.card.revenueGroup': '收入',
  'tools.rate.card.revenueGroupHint': '· 选填，适用于网店',
  'tools.rate.card.revenue': '收入',
  'tools.rate.card.revenueHint': '这些转化带来的全部销售额。',
  'tools.rate.card.currency': '币种',
  'tools.rate.card.currencyHint': '3 个字母。',
  'tools.rate.card.botsGroup': '如果部分访客是机器人呢？',
  'tools.rate.card.botsGroupHint': '· 选填',
  'tools.rate.card.bots': '机器人占访客的比例',
  'tools.rate.card.botsHint': '估一个数，0–95。{brand} 的「流量质量」报表会显示你网站的真实比例。',
  'tools.rate.error.format': '只能填整数，例如 6,666。',
  'tools.rate.error.tooBig': '最多 1 万亿。',
  'tools.rate.error.zeroVisitors': '至少为 1：转化率以它为分母。',
  'tools.rate.error.revenue': '请填数字，例如 1,653 或 1,653.50。',
  'tools.rate.error.currency': '3 个字母，例如 USD。',
  'tools.rate.error.bots': '请填 0 到 {max}% 之间的数。',
  'tools.rate.example.signup': '注册',
  'tools.rate.example.shop': '网店',
  'tools.rate.example.lead': '留资表单',
  'tools.rate.example.newsletter': '邮件订阅',

  'tools.rate.result.kicker': '转化率',
  'tools.rate.wait.empty': '填入同一时间段（一周、一个月或一次活动）的访客数和转化数。',
  'tools.rate.wait.fix': '改正标红的输入框后即可查看转化率。',
  'tools.rate.wait.visitors': '请填入访客数。',
  'tools.rate.wait.conversions': '请填入转化数。',
  'tools.rate.result.line': '{visitors} 位访客，{conversions} 次转化。',
  'tools.rate.result.perVisitor': '每访客收入',
  'tools.rate.result.averageOrder': '客单价',
  'tools.rate.result.humans': '只按真人访客计算',
  'tools.rate.result.humansLine':
    '如果 {visitors} 位访客中有 {share}% 是机器人，真人就是 {humans} 位，{conversions} 次转化对应的转化率是 {rate}。这里假设机器人一次都没有转化；如果机器人还提交了虚假注册，真实转化率会更低。',
  'tools.rate.result.copied': '结果已复制',
  'tools.rate.result.foot': '转化率 = 转化数 ÷ 访客数 × 100。每访客收入 = 收入 ÷ 访客数。客单价 = 收入 ÷ 转化数。',
  'tools.rate.copy.visitors': '访客数',
  'tools.rate.copy.conversions': '转化数',
  'tools.rate.copy.rate': '转化率',
  'tools.rate.copy.revenue': '收入',
  'tools.rate.copy.perVisitor': '每访客收入',
  'tools.rate.copy.averageOrder': '客单价',
  'tools.rate.copy.humans': '只按真人访客计算（估算，机器人占 {share}%）',

  'tools.rate.formula.title': '转化率的计算公式是什么？',
  'tools.rate.formula.p1':
    '用同一时间段的转化数除以访客数，再乘以 100。转化就是你认定的成功行为：一次注册、一笔购买、一次表单提交。',
  'tools.rate.formula.p2':
    '两个数字要用同一时间段，也要是同一批人：拿某次活动带来的访客对比这次活动的转化，不要拿全站访客去对比某一次活动的销售。',
  'tools.rate.formula.colResult': '结果',
  'tools.rate.formula.colHow': '算法',
  'tools.rate.formula.colExample': '示例',
  'tools.rate.formula.rate.name': '转化率',
  'tools.rate.formula.rate.how': '转化数 ÷ 访客数 × 100',
  'tools.rate.formula.perVisitor.name': '每访客收入',
  'tools.rate.formula.perVisitor.how': '收入 ÷ 访客数',
  'tools.rate.formula.averageOrder.name': '客单价',
  'tools.rate.formula.averageOrder.how': '收入 ÷ 转化数',
  'tools.rate.formula.humans.name': '只按真人计算（估算）',
  'tools.rate.formula.humans.how': '转化数 ÷（访客数 ×（1 − 机器人占比））；假设机器人都没有转化',
  'tools.rate.formula.divide': '{a} ÷ {b} = {result}',
  'tools.rate.formula.humansExample': '{conversions} ÷ ({visitors} × {humanShare}) = {result}',

  'tools.rate.sessions.title': '转化率该除以访客数还是访问次数？',
  'tools.rate.sessions.p1':
    '两种算法都有人用，得出的数字不一样。一个人来了三次、买了一次：按访客算是 1 位访客 1 次转化，转化率 100%；按访问次数算是 3 次访问 1 次转化，转化率 33%。很多网店后台用订单数除以访问次数，所以同一家店，它们显示的转化率通常比按访客算的低。',
  'tools.rate.sessions.p2':
    '{brand} 按人数计算：这段时间里<b>完成转化的访客 ÷ 真人访客</b>，每个浏览器只算一次。一个人买两次，会计入两次转化、两笔收入，但只算一位转化访客，所以转化率不会超过 100%。',
  'tools.rate.sessions.bots.kicker': '机器人的影响',
  'tools.rate.sessions.bots.p1':
    '加载页面的机器人会让访客数变多，却从不购买，转化率因此显得比实际低。填写表单的机器人会带来虚假转化，留资表单的转化率因此显得比实际高。',
  'tools.rate.sessions.bots.p2':
    '{brand} 把这两种都排除在外：分母只有真人访客；来自 bot 或 suspect 访问的匹配事件列在「<b>未计入</b>」里，不算进转化率。计算器里的「<b>如果部分访客是机器人呢？</b>」一栏，可以按你估计的比例大致算一算。',

  'tools.rate.scenario.colSetting': '目标设置',
  'tools.rate.scenario.colValue': '取值',
  'tools.rate.scenario.type': '类型',
  'tools.rate.scenario.name': '名称',
  'tools.rate.scenario.eventName': '事件名称',
  'tools.rate.scenario.path': '路径',
  'tools.rate.scenario.revenue': '收入',
  'tools.rate.scenario.page': '页面',
  'tools.rate.scenario.event': '事件',
  'tools.rate.scenario.revenueOn': '开启 · {currency}',
  'tools.rate.scenario.numbers': '{visitors} 位访客中 {conversions} 位转化 · {rate}',
  'tools.rate.scenario.numbersRevenue': '{visitors} 位访客中 {conversions} 位转化 · {rate} · {revenue}',

  'tools.rate.scenario.signup.h2': '注册转化率怎么统计？',
  'tools.rate.scenario.signup.lead':
    '在用户完成注册时发送一个事件，再把它设为目标。从注册代码里发送，而不是在点击按钮时发送，这样只有真正完成的注册才会计入。',
  'tools.rate.scenario.signup.goal': '注册',
  'tools.rate.scenario.signup.code': '账号创建成功时发送的事件',
  'tools.rate.scenario.signup.tip': '事件名称要完全一致才会匹配：Signup 和 signup 是两个不同的事件。选定一种写法，一直用下去。',

  'tools.rate.scenario.shop.h2': '电商转化率和每访客收入怎么算？',
  'tools.rate.scenario.shop.lead':
    '付款成功后发送一个带订单金额的 purchase 事件，并为这个目标开启收入。{brand} 就会把转化率和收入并排显示。',
  'tools.rate.scenario.shop.goal': '购买了菜谱',
  'tools.rate.scenario.shop.code': '订单付款成功时发送的事件',
  'tools.rate.scenario.shop.tip':
    '带上 key（你的订单号），刷新确认页时就只算一次。每访客收入 = 转化率 × 客单价，所以网店可以从这两项中任意一项入手。',

  'tools.rate.scenario.lead.h2': '留资表单的转化率怎么统计？',
  'tools.rate.scenario.lead.lead':
    '如果提交表单后会跳到感谢页，就不用写代码：把这个页面设为目标即可。路径末尾加 *，能匹配这个页面的所有变体。直接粘贴完整网址也可以，{brand} 只保留路径。',
  'tools.rate.scenario.lead.goal': '到达感谢页',
  'tools.rate.scenario.lead.code': '不需要代码 · 要匹配的路径',
  'tools.rate.scenario.lead.tip':
    '表单是垃圾机器人最爱下手的地方。它们的提交会判定为 bot 或 suspect，列在「未计入」下面，不会抬高转化率。',

  'tools.rate.scenario.newsletter.h2': '邮件订阅怎么统计？',
  'tools.rate.scenario.newsletter.lead': '大多数订阅表单提交后不会打开新页面，所以在表单提交成功时发送一个事件。',
  'tools.rate.scenario.newsletter.goal': '邮件订阅',
  'tools.rate.scenario.newsletter.code': '表单提交成功时发送的事件',
  'tools.rate.scenario.newsletter.tip': '想知道订阅者从哪里来，就打开这个目标，看下面列出的渠道和进入页。',

  'tools.rate.where.title': '如何在 {brand} 里查看转化率？',
  'tools.rate.where.text':
    '把这次转化设为「<b>目标</b>」。每个目标的卡片会显示这段时间里完成转化的访客数和转化率，购买类目标还会显示收入，全部只按真人访客计算。',
  'tools.rate.where.more': '每个选项的说明见<link>如何追踪转化目标与收入</link>。',
  'tools.rate.where.stepsLabel': '如何在 Uvmeter 里查看转化率',
  'tools.rate.where.open.text': '在侧栏的「<b>转化</b>」下打开「<b>目标</b>」，点击「<b>+ 新建目标</b>」。',
  'tools.rate.where.open.strip': '目标页',
  // alt 里的目标名照截图写（2026-12-08 中文截图）：目标名是演示数据，中文控制台截图里仍是英文原名（Signup、Bought a cookbook…）；
  // 弹窗里的字段名照中文界面（「统计方式」「事件名」）
  'tools.rate.where.open.alt':
    '一个示例站点的目标页。「+ 新建目标」在顶部，紧挨时间范围。目标卡片：Signup，{signupVisitors} 位访客，转化率 {signupRate}；Newsletter signup；Contact form sent。',
  'tools.rate.where.open.caption': '示例数据。每张卡片是一个目标：显示这段时间里完成转化的访客数和转化率。',
  'tools.rate.where.goal.text':
    '选择「<b>自定义事件</b>」，选中事件 <code>purchase</code>，勾选「<b>此事件带收入</b>」并选择币种，然后点击「<b>添加目标</b>」。',
  'tools.rate.where.goal.strip': '新建目标 · 带收入的事件',
  'tools.rate.where.goal.alt':
    '「添加目标」弹窗。名称：Bought a cookbook。统计方式：自定义事件。事件名：purchase，从这个站点最近 7 天发送过的事件里选取。收入已开启，币种 USD，下方是发送金额的那行代码。按钮：「取消」和「添加目标」。',
  'tools.rate.where.goal.caption':
    '事件名称必须与网站发送的完全一致，包括大小写。网站最近 7 天发送过的事件会列出来供你选择。',
  'tools.rate.where.tile.text':
    '点击这个目标的卡片，可以看到完成转化的访客数、转化率和收入；下方列出带来这些访客的渠道和页面。',
  'tools.rate.where.tile.strip': '目标页 · 一个购买目标',
  'tools.rate.where.tile.alt':
    '目标页，已选中「Bought a cookbook」：{conversions} 位访客，转化率 {rate}，收入 {revenue} 美元，以及带来这些买家的渠道。',
  'tools.rate.where.tile.caption':
    '示例数据：{visitors} 位真人访客中有 {conversions} 位完成购买，转化率 {rate}，与上面网店示例的数字相同。',

  'tools.rate.faq.title': '关于转化率的常见问题',
  'tools.rate.faq.good.q': '转化率多少算好？',
  'tools.rate.faq.good.a':
    '这取决于你统计的是什么、价格高低，以及访客从哪里来，所以别的网站的数字参考价值不大。拿你的转化率和自己上个月比，或者拿一个渠道和另一个渠道比，每次只改一处。',
  'tools.rate.faq.differ.q': '为什么 {brand} 里的转化率和网店后台的不一样？',
  'tools.rate.faq.differ.a':
    '通常有三个原因：{brand} 除以的是访客数，不是访问次数；同一位买家在转化率里只算一次；两个数字里都排除了机器人。每一条都会让转化率变化，所以两边不会完全一致。',
  'tools.rate.faq.twice.q': '一个人买两次，算两次吗？',
  'tools.rate.faq.twice.a':
    '在转化数和收入里算两次；在转化率里不算：转化率是完成转化的访客 ÷ 访客数，所以不会超过 100%。带同一个 key 发送的两个事件只算一次。',
  'tools.rate.faq.currency.q': '收入可以用其他币种统计吗？',
  'tools.rate.faq.currency.a': '可以。每个带收入的目标使用一种币种（3 个字母的代码），不另选就是 USD。发送的金额要用这个币种。',

  'tools.rate.related.goals.title': '追踪转化目标与收入',
  'tools.rate.related.goals.text': '页面目标、事件目标、收入，以及完成转化的人来自哪些来源。',
  'tools.rate.related.funnel.title': '转化漏斗计算器',
  'tools.rate.related.funnel.text': '把通往转化的路径拆成几步，找出访客在哪一步流失。',
  'tools.rate.related.install.title': '把网站统计代码添加到网站',
  'tools.rate.related.install.text': '一个 script 标签，再用 <code>uvmeter.track()</code> 发送你的事件。',
  'tools.rate.related.home.title': '只算真人的网站流量统计与转化分析',
  'tools.rate.related.home.text': '{brand} 是什么：只算真人的数据，以及目标、漏斗和留存。',

  'tools.rate.closing.title': '去掉机器人之后的转化率',
  'tools.rate.closing.text':
    '{brand} 只用真人访客作分母，机器人的转化单独列出。每月 {pageviews}次真人浏览以内免费。',
} satisfies Record<keyof typeof en, string>;
