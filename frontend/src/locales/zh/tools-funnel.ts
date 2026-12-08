import type en from '@/locales/en/tools-funnel';

/**
 * 中文 tools-funnel 模块（与 `@/locales/en/tools-funnel` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`；
 * 中文选词见 `docs/seo/2026-12-07-zh-serp.md` 工具页一节）。
 *
 * - 主词「转化漏斗计算器」，长尾「漏斗转化率计算」「流失率」：中文第一页是通用转化率计算器与帮助文档，没有专门的多步漏斗计算器；
 *   title / H1 / description 主词打头，H1 按系统设计 §4 带 Uvmeter（英文 H1 不带 `{brand}`，这里写字面「Uvmeter」）。
 * - 控制台的页名与按钮（Funnels、+ New funnel、In one visit、Not counted…）用译名表「控制台的页名与按钮」那张表的中文并加「」，
 *   与第 3 期的中文控制台一致；截图的 alt 同样按中文界面写。
 * - 判定名 bot / suspect 不译（用户 2026-12-07）；事件名、路径、属性名原样。
 * - `faq.rate.link` 的字必须原样出现在 `faq.rate.a` 里（页面按这几个字切出链接）。
 */
export default {
  'tools.funnel.seo.title': '转化漏斗计算器：算出每一步的流失率 — {brand}',
  'tools.funnel.seo.h1': '转化漏斗计算器：用 Uvmeter 看访客在哪一步流失',
  'tools.funnel.seo.description':
    '转化漏斗计算器：填入 2–8 个步骤各自的人数，算出每一步的转化率与流失率，并附四个可以照着在 {brand} 里搭建的漏斗示例。',
  'tools.funnel.seo.appName': '{brand} 转化漏斗计算器',

  'tools.funnel.intro.lead':
    '这个转化漏斗计算器根据每一步（2 到 8 步）的人数，算出每一步有多少人继续、多少人流失，以及整个漏斗的总转化率，并标出流失最多的那一步。它的口径与 {brand} 的漏斗报表相同，只是报表里的人数直接来自你网站的真人访客，不用手动填写。',

  'tools.funnel.card.label': '转化漏斗计算器',
  'tools.funnel.card.steps': '你的步骤 · 按顺序',
  'tools.funnel.card.stepsHint': '到达每一步的人数',
  'tools.funnel.card.nameLabel': '第 {n} 步名称',
  'tools.funnel.card.countLabel': '到达第 {n} 步的人数',
  'tools.funnel.card.remove': '删除第 {n} 步',
  'tools.funnel.card.stepName': '第 {n} 步',
  'tools.funnel.card.placeholder.1': '浏览商品',
  'tools.funnel.card.placeholder.2': '加入购物车',
  'tools.funnel.card.placeholder.3': '进入结账页',
  'tools.funnel.card.placeholder.4': '完成购买',
  'tools.funnel.card.add': '+ 添加步骤',
  'tools.funnel.card.addNote': '已有 {count} 步，最多 {max} 步。末尾的空行不参与计算。',
  'tools.funnel.card.full': '最多 {max} 步，{brand} 的漏斗也是这个上限。路径更长时，拆成两个漏斗。',
  'tools.funnel.error.format': '只能填整数，例如 1,200。',
  'tools.funnel.error.tooBig': '每一步最多 1 万亿（1,000,000,000,000）。',
  'tools.funnel.error.zeroStart': '第 1 步至少要有 1 人：所有比例都以它为分母。',
  'tools.funnel.grew.title': '第 {n} 步（{count}）比第 {previous} 步（{previousCount}）还多。',
  'tools.funnel.grew.text':
    '漏斗的每一步只统计完成了上一步的人，所以人数不可能增加。你可能统计的是浏览量或访问次数而不是人数，或者算进了跳过第 {previous} 步的人。下面的结果仍按你填写的数字计算。',
  'tools.funnel.example.checkout': '电商结账',
  'tools.funnel.example.saas': 'SaaS 注册',
  'tools.funnel.example.lead': '留资表单',
  'tools.funnel.example.newsletter': '博客 → 邮件订阅',

  'tools.funnel.result.kicker': '结果',
  'tools.funnel.wait.empty': '从第 1 步开始，填入到达每一步的人数。只要有两步填了数字，就能看到流失情况。',
  'tools.funnel.wait.fix': '改正第 {step} 步后即可查看结果。',
  'tools.funnel.wait.gap': '请填写第 {step} 步：第一步和最后一步之间的每一步都要有数字。',
  'tools.funnel.wait.oneStep': '再填入第 2 步的人数。漏斗至少要有两步。',
  'tools.funnel.wait.zeroStart': '第 1 步至少要有 1 人：所有比例都以它为分母。',
  'tools.funnel.result.overall': '{first} 人中有 {last} 人从第 1 步走到了第 {steps} 步。',
  'tools.funnel.result.biggest': '<b>流失最多：</b>第 {from} 步 → 第 {to} 步（{fromName} → {toName}），{pct} 的人离开。',
  'tools.funnel.result.dropped': '↓ 流失 {lost} 人 · {pct}',
  'tools.funnel.result.more': '↑ 下一步多出 {more} 人',
  'tools.funnel.result.went': '{pct} 继续',
  'tools.funnel.result.nobody': '无人继续',
  'tools.funnel.result.biggestTag': '流失最多',
  'tools.funnel.result.copied': '结果已复制为表格',
  'tools.funnel.result.foot':
    '流失率 =（这一步人数 − 下一步人数）÷ 这一步人数。总转化率 = 最后一步 ÷ 第 1 步。保留一位小数，与 {brand} 的漏斗报表一致。',
  'tools.funnel.copy.step': '步骤',
  'tools.funnel.copy.people': '人数',
  'tools.funnel.copy.ofFirst': '占第 1 步的比例',
  'tools.funnel.copy.dropped': '流失人数',
  'tools.funnel.copy.dropRate': '流失率',
  'tools.funnel.copy.wentOn': '继续率',
  'tools.funnel.copy.overall': '总转化率',

  'tools.funnel.formulas.title': '漏斗流失率怎么算？',
  'tools.funnel.formulas.p1':
    '流失率是某一步的人里没有走到下一步的比例：这一步的人数减去下一步的人数，再除以这一步的人数。总转化率是最后一步的人数除以第一步的人数。',
  'tools.funnel.formulas.p2':
    '先看标着<b>流失最多</b>的那一步：在那里改进，能多留住的人最多。流失超过 90% 会标红，通常是这一步不好找，或者页面路径、事件名称对不上。',
  'tools.funnel.formulas.p3': '计算器的结果取决于你填的人数是否准确。结果保留一位小数，与漏斗报表一致。',
  'tools.funnel.formulas.colResult': '结果',
  'tools.funnel.formulas.colHow': '算法',
  'tools.funnel.formulas.colSample': '结账示例',
  'tools.funnel.formulas.ofFirst.name': '占第 1 步的比例',
  'tools.funnel.formulas.ofFirst.how': '这一步人数 ÷ 第 1 步人数',
  'tools.funnel.formulas.dropped.name': '流失人数',
  'tools.funnel.formulas.dropped.how': '这一步人数 − 下一步人数',
  'tools.funnel.formulas.dropRate.name': '流失率',
  'tools.funnel.formulas.dropRate.how': '流失人数 ÷ 这一步人数',
  'tools.funnel.formulas.wentOn.name': '继续率',
  'tools.funnel.formulas.wentOn.how': '下一步人数 ÷ 这一步人数',
  'tools.funnel.formulas.overall.name': '总转化率',
  'tools.funnel.formulas.overall.how': '最后一步人数 ÷ 第 1 步人数',
  'tools.funnel.formulas.divide': '{a} ÷ {b} = {result}',
  'tools.funnel.formulas.minus': '{a} − {b} = {result}',

  'tools.funnel.scenario.colIndex': '#',
  'tools.funnel.scenario.colStep': '步骤',
  'tools.funnel.scenario.colMatches': '匹配',
  'tools.funnel.scenario.colMeans': '含义',
  'tools.funnel.scenario.within': '步骤发生在：',
  'tools.funnel.scenario.code': '网站要发送的事件',
  'tools.funnel.scenario.numbers': '{steps} · 总转化率 {overall}',

  'tools.funnel.scenario.checkout.h2': '电商结账漏斗怎么设置？',
  'tools.funnel.scenario.checkout.lead':
    '从商品页到付款完成共四步。两个页面步骤不用额外设置；add_to_cart 和 purchase 是你的网店在对应操作发生时发送的事件。',
  'tools.funnel.scenario.checkout.step1': '浏览了任意商品页。',
  'tools.funnel.scenario.checkout.step2': '点击了「加入购物车」。',
  'tools.funnel.scenario.checkout.step3': '进入了结账页。',
  'tools.funnel.scenario.checkout.step4': '完成了付款。',
  'tools.funnel.scenario.checkout.withinWhy': '结账通常一次完成；30 分钟没有活动，这次访问就结束。',
  'tools.funnel.scenario.checkout.tip':
    '把真实的订单金额作为 revenue 发送，订单号作为 key 发送：这样即使有人刷新了确认页，「目标」里也不会把同一笔订单算两次。',

  'tools.funnel.scenario.saas.h2': 'SaaS 注册漏斗怎么设置？',
  'tools.funnel.scenario.saas.lead':
    '从价格页到注册后的第一个页面。很多人看完价格就离开，下次访问时才注册，所以这个漏斗给各步骤留出一周时间。',
  'tools.funnel.scenario.saas.step1': '看过价格页。',
  'tools.funnel.scenario.saas.step2': '打开了注册表单。',
  'tools.funnel.scenario.saas.step3': '完成了注册。',
  'tools.funnel.scenario.saas.withinWhy':
    '每一步都在第 1 步之后 7 天内、在同一个浏览器里完成。只想统计当场注册的人，就选「一次访问内」。',
  'tools.funnel.scenario.saas.tip':
    '如果注册后应用打开的是另一个地址，把那个路径作为最后一步；也可以发送一个注册事件，用它作为最后一步。',

  'tools.funnel.scenario.lead.h2': '留资表单漏斗怎么设置？',
  'tools.funnel.scenario.lead.lead':
    '适合带有联系表单或预约演示表单的落地页。把「开始填写」和「提交」分成两步，就能看出访客是填到一半放弃了，还是根本没开始填。',
  'tools.funnel.scenario.lead.step1': '进入了落地页。',
  'tools.funnel.scenario.lead.step2': '开始在表单里输入。',
  'tools.funnel.scenario.lead.step3': '提交了表单。',
  'tools.funnel.scenario.lead.step4': '看到了感谢页。',
  'tools.funnel.scenario.lead.withinWhy': '表单通常在一次访问内填完。',
  'tools.funnel.scenario.lead.codeStarted': '只发一次：访客第一次在表单里输入时',
  'tools.funnel.scenario.lead.codeSubmitted': '表单提交时',
  'tools.funnel.scenario.lead.tip':
    '自动填写表单的垃圾机器人会判定为 bot 或 suspect，不会进入这些步骤，而是显示在报表的「未计入」一行。',

  'tools.funnel.scenario.newsletter.h2': '博客到邮件订阅的漏斗怎么设置？',
  'tools.funnel.scenario.newsletter.lead':
    '博客读者能不能找到订阅页？找到之后会不会订阅？中间这一步能告诉你，两个问题里该先解决哪一个。',
  'tools.funnel.scenario.newsletter.step1': '读过任意一篇博客文章。',
  'tools.funnel.scenario.newsletter.step2': '打开了订阅页。',
  'tools.funnel.scenario.newsletter.step3': '完成了订阅。',
  'tools.funnel.scenario.newsletter.withinWhy': '读者往往过几天再回来才订阅。',
  'tools.funnel.scenario.newsletter.tip':
    '如果每篇文章底部都有订阅表单，可以去掉 /newsletter 这一步：从 /blog/* 到订阅事件的两步漏斗就够了。',

  'tools.funnel.preset.checkout.1': '浏览商品',
  'tools.funnel.preset.checkout.2': '加入购物车',
  'tools.funnel.preset.checkout.3': '进入结账页',
  'tools.funnel.preset.checkout.4': '完成购买',
  'tools.funnel.preset.saas.1': '看过价格页',
  'tools.funnel.preset.saas.2': '开始注册',
  'tools.funnel.preset.saas.3': '进入欢迎页',
  'tools.funnel.preset.lead.1': '落地页',
  'tools.funnel.preset.lead.2': '开始填写表单',
  'tools.funnel.preset.lead.3': '提交表单',
  'tools.funnel.preset.lead.4': '感谢页',
  'tools.funnel.preset.newsletter.1': '读博客文章',
  'tools.funnel.preset.newsletter.2': '打开 /newsletter',
  'tools.funnel.preset.newsletter.3': '完成订阅',

  'tools.funnel.build.title': '如何在 {brand} 里建这个漏斗？',
  'tools.funnel.build.text':
    '下面用一个示例站点演示：在「<b>漏斗</b>」报表里按同样的结账配方建好漏斗，数字是这个站点自己的数据。{brand} 会用你的真人访客自动填入各步人数，不用每周手动填写。',
  'tools.funnel.build.more': '每个选项的说明见<link>如何设置转化漏斗</link>。',
  'tools.funnel.build.stepsLabel': '如何在 Uvmeter 里建结账漏斗',
  'tools.funnel.build.open.text': '在侧栏的「<b>转化</b>」下打开「<b>漏斗</b>」，点击「<b>+ 新建漏斗</b>」。',
  'tools.funnel.build.open.strip': '漏斗页',
  // alt 里的漏斗名照截图写（2026-12-08 中文截图）：漏斗名是演示数据，中文控制台截图里仍是英文原名 Blog to newsletter / Checkout
  'tools.funnel.build.open.alt':
    '一个示例站点的漏斗页，已有一个漏斗「Blog to newsletter」。「+ 新建漏斗」按钮在右上角，紧挨时间范围。',
  'tools.funnel.build.open.caption': '这个站点已经有一个漏斗。<bc>+ 新建漏斗</bc>在右上角。',
  'tools.funnel.build.steps.text':
    '把它命名为「<b>结账</b>」，按顺序加入四个步骤：<b>页面</b> <code>/products/*</code>、<b>事件</b> <code>add_to_cart</code>、<b>页面</b> <code>/checkout</code>、<b>事件</b> <code>purchase</code>。',
  'tools.funnel.build.steps.strip': '新建漏斗 · 名称与步骤',
  'tools.funnel.build.steps.alt':
    '「新建漏斗」弹窗。名称：Checkout。按顺序的步骤：页面 /products/*、事件 add_to_cart、页面 /checkout、事件 purchase，每一步都有上移、下移和删除按钮，下方是「+ 添加步骤」。',
  'tools.funnel.build.steps.caption':
    '<code>/products/*</code> 匹配所有商品页。<bc>事件</bc>步骤的名称必须与网站发送的完全一致，包括大小写。',
  'tools.funnel.build.scope.text':
    '「<b>步骤发生在</b>」保持「<b>一次访问内</b>」（结账通常一次完成），保存前看一眼预览。',
  'tools.funnel.build.scope.strip': '新建漏斗 · 步骤范围与预览',
  'tools.funnel.build.scope.alt':
    '「新建漏斗」弹窗的下半部分。步骤发生在：已选「一次访问内」。预览（最近 7 天，真人访客）：{counts}。按钮：「取消」和「添加漏斗」。',
  'tools.funnel.build.scope.caption':
    '30 分钟没有活动，这次访问就结束。预览里某一步是 0，通常是路径或事件名写错了。',
  'tools.funnel.build.report.text':
    '点击「<b>添加漏斗</b>」。报表的读法和这个计算器一样：每一步的人数、走到下一步之前离开了多少人，以及总转化率。',
  'tools.funnel.build.report.strip': '漏斗页 · 保存后的漏斗',
  'tools.funnel.build.report.alt':
    '漏斗页，已选中「Checkout」：{overall}，{first} 位真人访客中有 {last} 位走完全程。各步骤：/products/* {first}；add_to_cart {second}，此前离开 {lost} 人；/checkout {third}；purchase {last}。',
  'tools.funnel.build.report.caption':
    '示例数据：{first} 位真人访客中有 {last} 位完成购买，转化率 {overall}。bot 和 suspect 访客单独列在<bc>未计入</bc>一行，不进入各步骤。',

  'tools.funnel.faq.title': '关于漏斗转化率的常见问题',
  'tools.funnel.faq.good.q': '漏斗转化率多少算好？',
  'tools.funnel.faq.good.a':
    '没有统一的标准：它取决于步骤是什么、有几步，以及访客从哪里来。拿漏斗和它自己比，比如这个月对比上个月、一个渠道对比另一个渠道，然后先改进流失最多的那一步。',
  'tools.funnel.faq.fewer.q': '为什么漏斗第一步的人数比页面浏览量少？',
  'tools.funnel.faq.fewer.a':
    '漏斗统计的是人数，不是浏览量：一个人打开五个商品页，在第 1 步也只算一个人。在 {brand} 里，漏斗还只统计真人访客，bot 和 suspect 的访问单独列在另一行。',
  'tools.funnel.faq.rate.q': '漏斗和转化率有什么区别？',
  'tools.funnel.faq.rate.a':
    '转化率是一个数字：多少访客完成了某件事。漏斗把完成这件事的过程拆成几步，让你看到访客在哪一步停下。只需要那一个数字时，用转化率计算器。',
  'tools.funnel.faq.rate.link': '转化率计算器',
  'tools.funnel.faq.edit.q': '漏斗建好后还能修改步骤吗？',
  'tools.funnel.faq.edit.a':
    '可以。{brand} 每次打开报表时都会从你的访问数据重新计算，所以改过的漏斗会立刻用新步骤显示过去的数据。',

  'tools.funnel.related.doc.title': '设置转化漏斗',
  'tools.funnel.related.doc.text': '步骤、「一次访问内」与「7 天内」的区别，以及报表怎么读。',
  'tools.funnel.related.rate.title': '转化率计算器',
  'tools.funnel.related.rate.text': '只有一个目标、没有步骤：转化数 ÷ 访客数，以及每访客收入。',
  'tools.funnel.related.goals.title': '追踪转化目标与收入',
  'tools.funnel.related.goals.text': '发送 <code>add_to_cart</code> 和 <code>purchase</code> 事件，并带上收入。',
  'tools.funnel.related.home.title': '只算真人的网站流量统计与转化分析',
  'tools.funnel.related.home.text': '{brand} 是什么：只算真人的数据，以及目标、漏斗和留存。',

  'tools.funnel.closing.title': '不用再手动填人数',
  'tools.funnel.closing.text':
    '{brand} 用你的真人访客自动填入每一步，机器人不会混进漏斗。每月 {pageviews}次真人浏览以内免费。',
} satisfies Record<keyof typeof en, string>;
