import type en from '@/locales/en/docs-funnels';

/**
 * 中文 docs-funnels 模块（与 `@/locales/en/docs-funnels` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - SEO（系统设计 §4）：title 正文「如何设置转化漏斗，找到流失环节」14 字，H1「用 {brand} 设置转化漏斗」；description 约 55 字。
 *   英文首段 “In {brand}, you build … on your site’s Funnels page” 改以「{brand} 的转化漏斗」作主语。
 * - 控制台上的叫法先按中文控制台写（第 3 期照这里与译名表）：「漏斗」页、「+ 新建漏斗」「+ 添加步骤」「添加漏斗」「取消」、
 *   步骤类型「页面 / 事件」、「步骤发生在」「一次访问内 / 7 天内」「在哪里流失」「渠道 / 设备 / 国家」「未计入」「访问较少」。
 *   截图的 alt 与图说按中文控制台写（KitV2 08：中文页用中文控制台的截图；中文截图在第 3 期之后才有）；
 *   演示站点里的数据名（漏斗名 Pricing to signup、Blog to newsletter）是截图脚本灌的数据，照原样写英文。
 * - 示例数字照英文（1,200 → 312 → 205），一律标「示例」。
 */
export default {
  'docs.funnels.seo.title': '如何设置转化漏斗，找到流失环节 — {brand}',
  'docs.funnels.seo.h1': '用 {brand} 设置转化漏斗',
  'docs.funnels.seo.description':
    '把 2 到 8 个页面或事件串成转化漏斗，选择一次访问内或 7 天内完成，看每一步有多少真人访客到达、在哪里流失。',
  'docs.funnels.lead':
    '{brand} 的转化漏斗在站点的「<b>漏斗</b>」页创建，能看到每一步有多少真人访客到达、其余的人在哪一步流失。按你预期的顺序排好 2 到 8 个页面或事件，选择这些步骤要在一次访问内完成还是 7 天内完成，保存后数据立即覆盖全部历史。',

  'docs.funnels.toc.setup': '设置漏斗',
  'docs.funnels.toc.scope': '一次访问内还是 7 天内',
  'docs.funnels.toc.dropOff': '访客在哪里流失',
  'docs.funnels.toc.calculation': '转化怎么计算',
  'docs.funnels.toc.computing': '计算中',

  // ---- 四步操作 ----
  'docs.funnels.howTo.label': '用 {brand} 设置转化漏斗的步骤',
  'docs.funnels.howTo.open': '打开站点的「<b>漏斗</b>」页，点击「<b>+ 新建漏斗</b>」。',
  'docs.funnels.howTo.open.strip': '「漏斗」页',
  'docs.funnels.howTo.open.alt': '示例站点的「漏斗」页，已有一个漏斗 Blog to newsletter。「+ 新建漏斗」按钮在右上角，紧挨着时间范围。',
  'docs.funnels.howTo.open.caption': '这个站点已经有一个漏斗。「<bc>+ 新建漏斗</bc>」在右上角，紧挨着时间范围。',
  'docs.funnels.howTo.steps':
    '给漏斗起个名字，然后按顺序添加步骤：<b>页面</b> <code>/pricing</code>、<b>事件</b> <code>signup_started</code>、<b>页面</b> <code>/welcome</code>。每加一步，点一次「<b>+ 添加步骤</b>」。',
  'docs.funnels.howTo.steps.strip': '新建漏斗 · 名称与步骤',
  'docs.funnels.howTo.steps.alt':
    '「新建漏斗」弹窗。名称：Pricing to signup。步骤依次为：页面 /pricing、事件 signup_started、页面 /welcome，每行都有上移、下移和删除按钮，下方是「+ 添加步骤」。',
  'docs.funnels.howTo.steps.caption':
    '「<bc>页面</bc>」步骤匹配路径，<code>*</code> 匹配任意内容，例如 <code>/blog/*</code>。「<bc>事件</bc>」步骤精确匹配事件名，区分大小写。↑ ↓ 调整顺序，✕ 删除。',
  'docs.funnels.howTo.scope':
    '在「<b>步骤发生在</b>」下选择「<b>一次访问内</b>」或「<b>7 天内</b>」，再看预览：最近 7 天每一步有多少真人访客完成。',
  'docs.funnels.howTo.scope.strip': '新建漏斗 · 步骤范围与预览',
  'docs.funnels.howTo.scope.alt':
    '「新建漏斗」弹窗的下半部分。「步骤发生在」选中了「一次访问内」，另一个选项是「7 天内」。预览（最近 7 天，真人访客）：1,200、312、205。按钮：「取消」和「添加漏斗」。',
  'docs.funnels.howTo.scope.caption':
    '一次访问内：所有步骤都在同一次访问里完成，30 分钟没有活动这次访问就结束。示例预览 1,200 → 312 → 205。某一步是 0，通常是路径或事件名写错了。',
  'docs.funnels.howTo.report':
    '点击「<b>添加漏斗</b>」。报表会显示每一步的真人访客数、到下一步之前离开了多少人，以及其余的人到达下一步的中位时间。',
  'docs.funnels.howTo.report.strip': '「漏斗」页 · 保存后的漏斗',
  'docs.funnels.howTo.report.alt':
    '「漏斗」页，选中了 Pricing to signup：17.1%，1,200 位真人访客中有 205 位走完。各步骤：/pricing 1,200；signup_started 312，之前离开 888；/welcome 205，之前离开 107；并显示到下一步的中位时间。',
  'docs.funnels.howTo.report.caption':
    '示例数据：1,200 位真人访客中有 205 位走完，约 17%。与「访客在哪一步流失？」下面的示例报表是同一组数字。',

  // ---- #set-up ----
  'docs.funnels.setup.title': '如何设置转化漏斗？',
  'docs.funnels.setup.p1':
    '打开站点的「<b>漏斗</b>」页，点击「<b>+ 新建漏斗</b>」，按你预期访客走的顺序列出 2 到 8 个步骤。每一步可以是一个页面，也可以是一个自定义事件。下面一步步搭出后文示例里的注册漏斗：',
  'docs.funnels.setup.exampleIntro': '一个简单的注册漏斗是这样的：',
  'docs.funnels.setup.headStep': '步骤',
  'docs.funnels.setup.headType': '类型',
  'docs.funnels.setup.headMatches': '匹配',
  'docs.funnels.stepType.page': '页面',
  'docs.funnels.stepType.event': '事件',
  'docs.funnels.setup.eventIntro': '第 2 步是事件，所以访客开始注册时，网站要发送它：',
  'docs.funnels.setup.toolLine':
    '要设置电商结账漏斗？<link>转化漏斗计算器</link>一步步演示了怎么配，另有三个可以照搬的漏斗（SaaS 注册、留资表单、博客到订阅），还能代入你自己的数据计算。',
  'docs.funnels.setup.history':
    '漏斗用你已经发送过的事件计算，所以新漏斗一保存就覆盖全部历史数据，之后也可以随时修改任何部分。如果站点还没有漏斗，页面会根据你访问量最高的页面和第一个目标推荐一个入门漏斗，点一下就能添加，也可以自己搭。',
  'docs.funnels.setup.note': '步骤的匹配规则与<goals>转化目标</goals>相同。还没开始发送自定义事件的话，请先看<install>安装指南</install>。',

  // ---- #scope ----
  'docs.funnels.scope.title': '步骤应该在一次访问内完成，还是 7 天内？',
  'docs.funnels.scope.p1': '如果访客通常一口气走完这条路径，选「<b>一次访问内</b>」；如果做决定需要更长时间，选「<b>7 天内</b>」。',
  'docs.funnels.scope.headHappen': '步骤发生在',
  'docs.funnels.scope.headCounts': '怎样算完成',
  'docs.funnels.scope.headGoodFor': '适合',
  'docs.funnels.scope.visit': '一次访问内',
  'docs.funnels.scope.visit.counts': '所有步骤都在同一次访问里完成。30 分钟没有活动，这次访问就结束。',
  'docs.funnels.scope.visit.goodFor': '一口气就能走完的路径，比如电商结账：商品页 → 购物车 → 结账 → 下单成功。',
  'docs.funnels.scope.days': '7 天内',
  'docs.funnels.scope.days.counts': '后面每一步只要在第 1 步之后 7 天内、由同一个浏览器在任意一次访问里完成，就算数。',
  'docs.funnels.scope.days.goodFor': '需要考虑几天的决定：先看文档，过几天回来，再注册。',
  'docs.funnels.scope.order':
    '两种范围的顺序要求都很严格：每一步必须发生在上一步之后，{brand} 取上一步之后最早的那次匹配。先到了 <code>/welcome</code>、之后才看到 <code>/pricing</code> 的人，不算走完示例漏斗；打开了三次 <code>/pricing</code> 的人，在第 1 步仍然只算一位访客。',
  'docs.funnels.scope.note':
    '两种范围都按浏览器识别访客。在手机上看了价格、回到笔记本电脑上注册的人，在 {brand} 看来是两位访客，所以手机那边会显示为流失。',

  // ---- #drop-off ----
  'docs.funnels.dropOff.title': '访客在哪一步流失？',
  'docs.funnels.dropOff.p1':
    '先找流失最多的那一步。漏斗报表为每一步列出到达的真人访客数、其中在下一步之前离开的人数，以及其余的人到达下一步的中位时间。流失超过九成的步骤会标成红色。',
  'docs.funnels.dropOff.sampleIntro': '示例漏斗的示例报表（数字仅作演示，不是真实数据）：',
  'docs.funnels.dropOff.headStep': '步骤',
  'docs.funnels.dropOff.headVisitors': '真人访客',
  'docs.funnels.dropOff.headLeft': '到下一步前离开',
  'docs.funnels.dropOff.headMedian': '到下一步的中位时间',
  'docs.funnels.dropOff.minutes': '{minutes} 分钟',
  'docs.funnels.dropOff.where':
    '下方的「<b>在哪里流失</b>」按第 1 步所在那次访问的「<b>渠道</b>」「<b>设备</b>」或「<b>国家</b>」拆分漏斗。每一列是上一步的访客中完成了这一步的比例。如果这个比例低于整个漏斗在这一步转化率的 ¾，单元格标成红色：说明这一组访客卡在了这里。点击某一行，所有报表都会按它筛选。',
  'docs.funnels.dropOff.note':
    '示例：如果全部访客中有 26% 从第 1 步走到第 2 步，而手机访客只有 15%，手机那一格就是红色，因为 15% 低于 26% 的 ¾。真人访客少于 30 位的分组会标出「访问较少」，看的时候要谨慎。',

  // ---- #calculation ----
  'docs.funnels.calculation.title': '漏斗转化率怎么计算？',
  'docs.funnels.calculation.p1':
    '漏斗转化率指的是：完成第 1 步的真人访客中，按顺序走完后面每一步的人所占的比例。漏斗卡片上写作「y 位真人访客中有 x 位走完」（上面的示例是 1,200 位中有 205 位，约 17%），并与上一个等长时间段的完成率比较。',
  'docs.funnels.calculation.visitors': '<b>按访客算，不按访问算。</b>同一个浏览器在每一步只算一次，不管重复了多少次。',
  'docs.funnels.calculation.humans':
    '<b>只算真人。</b>只有自身判定为 clean 的匹配浏览或事件，这一步才算完成。如果访客开始或「走完」漏斗时用的浏览或事件判定为 bot 或 suspect，就单独列在「<b>未计入</b>」一行，不进入任何数字。',
  'docs.funnels.calculation.period':
    '<b>时间范围决定谁进入漏斗。</b>第 1 步必须发生在你选的时间范围内，后面的步骤必须在这个时间范围结束前完成，所以临近结束才开始的人可能还在半路上。',
  'docs.funnels.calculation.filters':
    '<b>筛选只作用于第 1 步。</b>报表顶部的筛选（例如某个渠道或国家）决定谁进入漏斗；后面的步骤不论在哪里发生都算数。',

  // ---- #computing ----
  'docs.funnels.computing.title': '为什么漏斗显示「正在计算」？',
  'docs.funnels.computing.p1':
    '时间范围较长时，逐个追踪每位访客走过的步骤需要一点时间，通常不超过 20 秒。如果大约 3 秒内还没算好，页面会先显示同一时间范围上一次的结果，或者一条「正在计算」的提示，并每 3 秒刷新一次，直到结果出来。你可以先离开这个页面，结果会保留到你回来。',
  'docs.funnels.computing.today': '包含今天的时间范围，5 分钟后会重新计算，今天新来的访问会陆续加进来。',
  'docs.funnels.computing.edit': '保存对漏斗的修改后会从头重新计算，所以修改之后会看到一次这个提示。',
} satisfies Record<keyof typeof en, string>;
