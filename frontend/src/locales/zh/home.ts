import type en from '@/locales/en/home';

/**
 * 中文 home 模块（与 `@/locales/en/home` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - **主词与 SEO**（系统设计 §4、§8 OPEN 1，用户 2026-12-07 定「网站流量统计 + 自定义转化分析」；存档 `docs/seo/2026-12-07-zh-serp.md` §6）：
 *   title 正文「网站流量统计与自定义转化分析」14 字；H1「用 Uvmeter 统计网站流量、分析自定义转化」；description 约 70 字，前 60 字讲完。
 *   中文首页不是英文首页的逐句对译：主词、H1、首段按中文样张写。
 * - **首屏、工作原理三张卡、示意卡**照设计稿中文样张 `HomeScreenZh`（01 首页 · 中文，2026-12-07 第 2 轮文案）。出入：
 *   ① 样张把四个判定写成「真人、可疑、机器人或爬虫」，用户同日定判定名不译，这里写 clean / suspect / bot / crawler；
 *   ② 样张的「1 万」在这里是参数 `{pageviews}`（`10,000`，数字只在 `PlanCatalog`）；
 *   ③ 第 3 张卡英文正文没有链接标签，样张里那句「设置方法见……」去掉（链接在下面转化一节的卡片里）；
 *   ④ 工作原理的导语按英文译（样张那句「一分钟内就能看到第一次访问」与英文这一句讲的不是一件事，以英文为准）。
 * - 「示例」：示意卡的数字是演示数据（英文 Sample data / Illustrative numbers）。
 */
export default {
  'home.seo.title': '网站流量统计与自定义转化分析 — {brand}',
  'home.seo.description':
    '只算真人的网站流量统计与转化分析：{brand} 检查每次浏览，把机器人和爬虫排除在外，再统计转化目标、收入、转化漏斗与留存。',

  'home.startFree': '免费开始 →',
  'home.soon': '即将推出',

  'home.hero.kicker': '网站流量统计 · 转化分析',
  'home.hero.title': '用 Uvmeter 统计网站流量、分析自定义转化',
  'home.hero.lead':
    '{brand} 自动区分爬虫和真人流量，访客数、浏览量和转化都只算真人。注册、购买等任意事件或页面都可以设为转化目标，并附带收入金额；再用转化漏斗看清访客在哪一步流失，用留存同期群看哪些人会回来。',
  'home.hero.seeHow': '了解工作原理',
  'home.hero.note': '添加一段统计代码即可使用。每月 {pageviews}次真人浏览以内免费，无需绑定信用卡。',
  'home.hero.sample.kicker': 'example.com · 最近 7 天',
  'home.hero.sample.tag': '示例数据',
  'home.hero.sample.human': '真人浏览量',
  'home.hero.sample.notCounted': '单独列出的非真人浏览量',
  'home.hero.sample.qualityLabel': '流量质量：clean {clean}%，suspect {suspect}%，bot {bot}%，crawler {crawler}%',
  'home.hero.sample.goals': '转化目标 · 只算真人访客',
  'home.hero.sample.signup': '注册',
  'home.hero.sample.purchase': '购买',
  'home.hero.sample.botConversions': '机器人触发的 21 次转化未计入。',
  'home.hero.sample.caption': '以上为示例数据，看板里显示的是你自己网站的流量。',

  'home.how.kicker': '工作原理',
  // 样张 H2「先分清真人，再看转化」；英文带 `{brand}`（骨架要一致），所以以 Uvmeter 作主语接上
  'home.how.title': '{brand} 是怎么工作的？',
  'home.how.lead':
    '只需添加一段统计代码。每次浏览在进入报表前都要先过一遍检查；目标、漏斗和留存也都用同一批真人访问来计算。',
  'home.how.step1.title': '添加统计代码',
  'home.how.step1.text':
    '把统计代码粘贴到网站的 head 里。代码只上报页面浏览、你的自定义事件和几项「是 / 否」形式的浏览器信号，不采集原始指纹。不同建站方式的安装方法见<link>如何添加网站统计代码</link>。',
  'home.how.step2.title': '真人和机器人分开统计',
  'home.how.step2.text':
    '每次浏览都会得到 0–100 分和一个判定：clean、suspect、bot 或 crawler。只有 clean 计入统计，其余的单独列出，不会丢弃。',
  'home.how.step3.title': '自定义转化分析',
  'home.how.step3.text':
    '把注册、购买设为转化目标，把各个步骤串成转化漏斗，再看哪些来源和活动带来的访客会留下来。',

  'home.detection.kicker': '机器人识别',
  // 2026-12-08 两个长尾（识别机器人流量 · 只统计真人访客）落在回答它们的这一节（设计稿 SeoCopyReview）；H1 与首屏 lead 是已定的，不动
  'home.detection.title': '如何识别机器人流量，只统计真人访客？',
  'home.detection.lead':
    '{brand} 是自带机器人识别的网站统计工具：有的机器人一次请求就会露出马脚，有的要把很多次访问放在一起看才能发现。搜索引擎和其他自报身份的爬虫按名字单独统计。',
  'home.detection.browser.title': '在浏览器里',
  'home.detection.browser.text':
    '自动化标记、无头浏览器留下的全局变量、设备与屏幕信息自相矛盾，以及真人从来不会点的蜜罐链接。',
  'home.detection.edge.title': '在边缘节点',
  'home.detection.edge.text':
    '数据中心网络、缺少浏览器应有的请求头、协议细节。这些信号在 Cloudflare 的网络上读取，客户端无法伪造。',
  'home.detection.visits.title': '综合全部访问',
  'home.detection.visits.text': '每天扫描一遍，找出来自同一网络或同一来源的集中访问和突增流量，并重新给这些访问打分。',
  'home.detection.crawlerLink':
    '日志里有个 User-Agent 拿不准？粘贴到免费的<link>爬虫 User-Agent 检查工具</link>里，看看 {brand} 会不会把它算作爬虫、是哪一家的爬虫。',

  'home.reports.kicker': '报表',
  'home.reports.title': '能看到哪些报表？',
  'home.reports.intro': '还是你熟悉的那些数字，只不过全部只算真人。在一张报表上设好的筛选，切到下一张时依然保留。',
  'home.reports.docsLink': '了解如何读懂<link>流量来源报表</link>。',
  'home.reports.point.pages': '<b>页面</b>：浏览量、访客数，以及根据标签页是否可见算出的真实停留时间',
  'home.reports.point.sources': '<b>来源</b>：渠道、来源网站、UTM 活动和广告点击 ID',
  'home.reports.point.audience': '<b>受众</b>：国家、设备、浏览器和语言',
  'home.reports.point.quality': '<b>流量质量</b>：哪些访问没有计入、原因是什么、有哪些爬虫、来自哪些网络',
  'home.reports.point.live': '<b>最近 30 分钟</b>：此刻谁在你的网站上',
  'home.reports.point.domains': '<b>多个域名</b>和子域名合在一个站点里统计',

  'home.conversions.kicker': '转化',
  'home.conversions.title': '如何追踪转化和收入？',
  'home.conversions.lead':
    '选一个代表「转化成功」的页面或事件，{brand} 就会统计到达这里的真人访客。转化率 = 完成转化的真人访客 ÷ 真人访客，所以机器人注册和虚假下单不会把它抬高。',
  'home.conversions.goals.title': '目标',
  'home.conversions.goals.text': '任意事件或页面都能设为目标，各有自己的转化率，可按来源和活动查看。',
  'home.conversions.goals.link': '追踪转化目标 →',
  'home.conversions.revenue.title': '收入',
  'home.conversions.revenue.text': '发送事件时带上金额，就能按目标、按来源查看收入，只算真人的购买。',
  'home.conversions.revenue.link': '追踪收入 →',
  'home.conversions.funnels.title': '漏斗：访客在哪一步流失',
  'home.conversions.funnels.text': '把从落地页到购买的各个步骤按顺序串起来，看每一步流失多少人。',
  'home.conversions.funnels.link': '设置转化漏斗 →',
  'home.conversions.retention.title': '留存',
  'home.conversions.retention.text': '按周划分的同期群显示哪些人回访了：可以按访客看，也可以在用户登录后按你自己的用户 ID 看。',
  'home.conversions.retention.link': '登录用户的留存同期群 →',
  'home.conversions.toolsLine':
    '手头已经有现成的数据？试试免费的<rate>转化率计算器</rate>或<funnel>转化漏斗计算器</funnel>。',

  'home.privacy.kicker': '隐私',
  // 2026-12-08 「注重隐私」→「隐私友好」：zh 存档 §2 的长尾，且与英文 privacy-friendly 一一对应（译名表同日补了这一条）
  'home.privacy.title': '这是隐私友好的网站统计吗？',
  'home.privacy.intro':
    '是的，从设计上就是：{brand} 只保留统计真人所必需的信息，多一样都不留。<link>隐私政策</link>列出了我们保留的全部内容。',
  'home.privacy.point.ip': 'IP 地址在边缘节点就做哈希处理，从不存储',
  'home.privacy.point.signals': '只收集「是 / 否」形式的浏览器信号，不采集原始指纹',
  'home.privacy.point.cookie': '只在你自己的网站上设一个第一方 Cookie，不跨站共享',
  'home.privacy.point.retention': '原始访问记录 24 个月后删除，所有套餐都一样',

  'home.campaigns.kicker': '推广活动',
  'home.campaigns.title': '邮件、社交媒体和广告的链接怎么加标记？',
  'home.campaigns.text':
    '在链接上加 <code>utm_source</code>、<code>utm_medium</code> 和 <code>utm_campaign</code>。<link>免费的 UTM 链接生成器</link>帮你生成链接，并告诉你这次访问会算进哪个渠道。',
  'home.campaigns.button': '打开 UTM 链接生成器 →',

  'home.pricing.kicker': '价格',
  'home.pricing.title': '只为真人付费，机器人一律不收费。',
  'home.pricing.text': '所有套餐只按 clean 浏览量计费。suspect、bot 和 crawler 的访问照样显示在看板上，但不计费。',
  'home.pricing.freePageviews': '每月 {pageviews}次真人浏览',
  'home.pricing.from': '{price} 起',
  'home.pricing.yearly': '每月；按年付则为 {price} / 年',
  'home.pricing.compare': '比较各套餐 →',

  'home.faq.kicker': '常见问题',
  'home.faq.title': '大家常问的问题',
  'home.faq.bots.question': '{brand} 会把机器人算进访客或转化吗？',
  'home.faq.bots.answer':
    '不会。访客、浏览量、目标、收入、漏斗、留存，每一个数字都只算判定为 clean 的访问。suspect、bot 和 crawler 的访问在「流量质量」里单独列出，你能看到哪些没有计入，以及原因。',
  'home.faq.rate.question': '转化率是怎么算的？',
  'home.faq.rate.answer':
    '同一时间段内到达目标的真人访客 ÷ 全部真人访客。同一个访客转化两次，在转化率里只算一次；转化次数里两次都会算上。',
  'home.faq.spa.question': '支持单页应用吗？',
  'home.faq.spa.answer':
    '支持。默认会把通过浏览器 history API 完成的页面切换计为浏览，React、Vue 这类应用不用额外写代码。如何关闭见安装指南。',
  'home.faq.spa.link': '安装指南',
  'home.faq.data.question': '我的数据存在哪里？',
  'home.faq.data.answer':
    '访问数据在 Cloudflare 的网络上采集，存储在 {brand} 的数据库里。IP 地址在边缘节点就做哈希处理、从不存储，原始访问记录 24 个月后删除。我们保留的全部内容见隐私政策。',
  'home.faq.data.link': '隐私政策',
  'home.faq.blockers.question': '广告拦截插件会拦住它吗？',
  'home.faq.blockers.answer':
    '有些可能会。我们计划支持从你自己的域名加载脚本，避开公共拦截列表。目前自己搭代理转发也能用，但会削弱机器人识别，原因见安装指南。',
  'home.faq.blockers.link': '安装指南',

  'home.closing.title': '这周就看清你的真人流量和转化',
  'home.closing.text': '用 Google 账号或邮箱登录，添加站点，粘贴一行代码。免费开始。',
} satisfies Record<keyof typeof en, string>;
