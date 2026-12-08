import type en from '@/locales/en/tools-crawlers';

/**
 * 中文 tools-crawlers 模块（与 `@/locales/en/tools-crawlers` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`；
 * 中文选词见 `docs/seo/2026-12-07-zh-serp.md` 工具页一节）。
 *
 * - `/zh/crawler-user-agents` 主词「爬虫 User-Agent 列表」，长尾「AI 爬虫 User-Agent」「是不是爬虫」进 title 与首段；
 *   中文第一页是 Google 官方爬虫文档、博客清单与旧的 UA 汇总，没有在线检查工具。H1 按系统设计 §4 带品牌（英文 H1 没有 `{brand}`，写字面）。
 * - 判定名（Crawler、Bot、Suspect）不译（用户 2026-12-07）；正文里说「判定为 Crawler」。User-Agent 保留英文写法（中文技术文档的通行说法），
 *   不写「用户代理」。爬虫名、运营方、示例 UA 都是代码值，原样。
 * - 控制台的卡片与标签页名（流量质量、其余流量的来源、爬虫、标记原因、其他爬虫、分析）是第 3 期中文控制台要用的名字，这里先定；
 *   「流量质量」照译名表，其余几条交回译名表追加。
 * - `tools.crawlers.ai.text` 接在 `ai.title` 后面：英文以空格开头，中文标题以句号结尾，不留空格。
 */
export default {
  'tools.crawlers.seo.title': '爬虫 User-Agent 列表与在线检查（含 AI 爬虫） — {brand}',
  'tools.crawlers.seo.h1': '爬虫 User-Agent 列表：用 Uvmeter 检查是不是爬虫',
  'tools.crawlers.seo.description':
    '爬虫 User-Agent 列表与检查：粘贴 UA，看是不是 Googlebot、GPTBot 等已知爬虫；列出 {brand} 认识的 {count} 个爬虫，并说明统计脚本看不到哪些。',
  'tools.crawlers.seo.appName': '{brand} 爬虫 User-Agent 检查器',

  'tools.crawlers.intro.lead':
    '粘贴一段 User-Agent，就能知道 {brand} 会不会把它当成爬虫；认得出名字的，还会告诉你是哪一个：Googlebot、GPTBot、ClaudeBot，以及另外 {others} 个。下面列出 {brand} 认识的全部爬虫名，并如实说明统计脚本到底能看到哪些机器人：大多数 AI 爬虫根本不会运行它。',

  'tools.crawlers.card.label': '爬虫 User-Agent 检查器',
  'tools.crawlers.card.field': 'User-Agent',
  'tools.crawlers.card.help': '请求头或服务器日志里「User-Agent:」后面的那段文字。',
  'tools.crawlers.card.headerRemoved': '已去掉开头的「User-Agent:」，检查后面的部分。',
  'tools.crawlers.card.useMine': '用我浏览器的 User-Agent',
  'tools.crawlers.card.picks': '试试：',
  'tools.crawlers.card.picksGroup': '试一个示例 User-Agent',

  'tools.crawlers.result.kicker': '结果',
  'tools.crawlers.result.waiting':
    '粘贴一段 User-Agent，或者用你自己浏览器的。你会看到 {brand} 是否把它当成爬虫、是哪一个，以及这次访问会怎么处理。',
  'tools.crawlers.result.loading': '正在加载检查器…',
  'tools.crawlers.result.failed': '检查器没能加载，请刷新页面再试。',
  'tools.crawlers.verdict.named': '{verdict} · {name}',
  'tools.crawlers.verdict.none': '从名字看不是爬虫',
  'tools.crawlers.who.named': '{operator} · {category}',
  'tools.crawlers.who.unnamed': '不在 {brand} 认识的 {count} 个名字里，但含有「{needle}」。',
  'tools.crawlers.who.script': '看起来是由脚本操控的浏览器，但没有自称爬虫。',
  'tools.crawlers.who.browser': '里面没有「bot」「spider」或「crawl」这类字样。',
  'tools.crawlers.match.named': '命中「{needle}」（不区分大小写）',
  'tools.crawlers.match.keyword': '命中「{needle}」',
  'tools.crawlers.match.none': 'User-Agent',
  'tools.crawlers.in.kicker': '在 {brand} 里',
  'tools.crawlers.in.crawler':
    '如果它运行了 {brand} 的脚本，这次访问会判定为 Crawler，不计入你看到的任何数字，也不计入你的付费用量。',
  'tools.crawlers.in.named':
    '它会按名字列在「流量质量 › 其余来自哪里 › 爬虫」里（访问最多的五个爬虫各占一行，其余归入「其他爬虫」）。',
  'tools.crawlers.in.unnamed': '它会计入「流量质量 › 爬虫」里的「其他爬虫」。',
  'tools.crawlers.in.script':
    '{brand} 会根据其他信号判断这次访问，例如浏览器自己报告正受脚本控制。这类信号通常会让它判定为 Bot，原因列在「流量质量 › 标记原因」里。',
  'tools.crawlers.in.browser':
    '{brand} 会根据其他信号判断这次访问：请求头、网络、屏幕、页面的使用方式，这些都对得上才算真人。粘贴的一段文字体现不了这些，所以检查器不做猜测。',
  'tools.crawlers.ai.title': '你可能永远看不到它。',
  'tools.crawlers.ai.text':
    '大多数 AI 爬虫抓取页面时不运行其中的 JavaScript，所以不会加载 {brand} 的脚本，也就根本进不了你的报表。要看它们，得查服务器或 CDN 日志。',
  'tools.crawlers.result.copy': '复制结果',
  'tools.crawlers.result.copied': '结果已复制',
  'tools.crawlers.result.copyText': '{verdict} — {who}\nUser-Agent：{userAgent}',
  'tools.crawlers.result.note': '在你的浏览器里检查。免费，无需注册。',
  'tools.crawlers.result.ip':
    '这里只读文字。任何人都能照抄爬虫的 User-Agent，所以分不清真的 Googlebot 和冒充的；要分清得看访客的 IP 地址，而这个页面拿不到。',

  'tools.crawlers.category.search_engine': '搜索引擎',
  'tools.crawlers.category.ai': 'AI',
  'tools.crawlers.category.seo_tool': 'SEO 工具',
  'tools.crawlers.category.link_preview': '链接预览',
  'tools.crawlers.operator.linkPreview': '{brand} 链接预览',
  'tools.crawlers.category.other': '其他',
  'tools.crawlers.group.search_engine': '搜索引擎',
  'tools.crawlers.group.search_engine.note': '不少会渲染页面，所以能运行脚本',
  'tools.crawlers.group.ai': 'AI 爬虫',
  'tools.crawlers.group.ai.note': '大多不运行 JavaScript',
  'tools.crawlers.group.seo_tool': 'SEO 工具',
  'tools.crawlers.group.seo_tool.note': '抓取网页，收集外链和排名数据',
  'tools.crawlers.group.link_preview': '链接预览',
  'tools.crawlers.group.link_preview.note': '有人分享链接时抓取页面',
  'tools.crawlers.group.other': '其他爬虫',
  'tools.crawlers.group.other.note': '有名字，但不属于以上几类',

  'tools.crawlers.how.title': '{brand} 怎么判断一个 User-Agent 是爬虫？',
  'tools.crawlers.how.text':
    '只要 User-Agent 里含有下面 {count} 个关键词中的任意一个（不区分大小写），这次访问就算爬虫。守规矩的爬虫都会报上自己的身份，所以这一条几乎能把它们全部认出来；它也是最先检查的一条。',
  'tools.crawlers.how.apart':
    '爬虫和机器人分开统计：搜索引擎读取你的页面不是攻击，混在一起会让机器人的数字显得比实际更糟。两者都不算访客，也都不计入你的套餐用量。',
  'tools.crawlers.how.kicker': 'User-Agent 里含有以下关键词即为爬虫',
  'tools.crawlers.how.name':
    '至于叫什么名字，{brand} 会拿 User-Agent 去下面的列表里查，取第一个命中的。不在列表里的爬虫仍然是爬虫，显示为「其他爬虫」。',

  'tools.crawlers.list.title': '{brand} 能按名字识别哪些爬虫？',
  'tools.crawlers.list.text':
    '一共 {count} 个。「匹配文字」是 {brand} 在 User-Agent 里查找的那一段；版本号和其余部分不影响结果。',
  'tools.crawlers.list.colName': '名称',
  'tools.crawlers.list.colOperator': '运营方',
  'tools.crawlers.list.colNeedle': '匹配文字',

  'tools.crawlers.boundary.title': '在 {brand} 里能看到 GPTBot 这类 AI 爬虫吗？',
  'tools.crawlers.boundary.text':
    '大多看不到。只有页面里的 JavaScript 运行、把访问上报回来，{brand} 才会记下这次访问，而大多数 AI 爬虫抓取页面时不运行 JavaScript。它们读了你的内容，却从不加载脚本，{brand} 和任何统计脚本都无从统计。',
  'tools.crawlers.boundary.sees': '{brand} 能看到并单独列出',
  'tools.crawlers.boundary.sees.crawlers':
    '会运行页面 JavaScript、并报上自己身份的爬虫，例如会渲染页面的搜索引擎。它们判定为 Crawler，{brand} 认识的会写出名字。',
  'tools.crawlers.boundary.sees.bots':
    '运行了脚本、却隐藏身份的机器人。它们由其他信号识别出来，判定为 Bot 或 Suspect，没有名字，原因列在「标记原因」里。',
  'tools.crawlers.boundary.misses': '{brand} 看不到',
  'tools.crawlers.boundary.misses.noJs':
    '一切不运行 JavaScript 的访问：大多数 AI 爬虫、只下载 HTML 的 SEO 工具，以及 <code>curl</code>、<code>python-requests</code> 这类脚本。',
  'tools.crawlers.boundary.misses.files': '只请求文件、图片或 API 的请求：它们不会打开装有统计脚本的页面。',
  'tools.crawlers.boundary.logs':
    '想看到每一个请求（包括 AI 爬虫），请查服务器或 CDN 日志。无论如何，它们都不会影响你在 {brand} 里的数字。',

  'tools.crawlers.case.in': '在 {brand} 里：',
  'tools.crawlers.case.uaKicker': 'User-Agent · 示例，版本号会变',
  'tools.crawlers.case.try': '检查这个 User-Agent ↑',
  'tools.crawlers.case.reasonNamed': '不计入任何数字；运行了脚本的话会按名字列出。',
  'tools.crawlers.case.uaGptbot': 'GPTBot（OpenAI）',
  'tools.crawlers.case.uaClaudebot': 'ClaudeBot（Anthropic）',
  'tools.crawlers.case.uaPerplexitybot': 'PerplexityBot',
  'tools.crawlers.case.uaAhrefsbot': 'AhrefsBot',
  'tools.crawlers.case.uaSlackbot': 'Slackbot',
  'tools.crawlers.case.uaFacebook': 'facebookexternalhit（Meta）',
  'tools.crawlers.case.googlebot.h2': 'Googlebot 的 User-Agent 是什么？',
  'tools.crawlers.case.googlebot.lead':
    'Googlebot 有一种简短写法，现在更常见的是一种长写法，看起来像新版 Chrome，里面带着「Googlebot」。两种都含有 googlebot，所以 {brand} 都能认出名字。Google 还有其他爬虫，例如 AdsBot-Google，各有自己的名字。',
  'tools.crawlers.case.googlebot.short': 'Googlebot，简短写法',
  'tools.crawlers.case.googlebot.smartphone': 'Googlebot，智能手机版',
  'tools.crawlers.case.ai.h2': 'GPTBot、ClaudeBot 这类 AI 爬虫的 User-Agent 是什么？',
  'tools.crawlers.case.ai.lead':
    'AI 爬虫的 User-Agent 会写明是哪家的机器人：比如 GPTBot 的 User-Agent 里有「GPTBot」和指向 openai.com/gptbot 的链接。AI 公司抓取网页，用来训练模型，也用最新的页面回答问题，所以 {brand} 会判定为 Crawler；但大多数从不运行页面的 JavaScript，所以你在 {brand} 里很少能看到它们。',
  'tools.crawlers.case.ai.verdict': '很少出现',
  'tools.crawlers.case.ai.reason': '运行了脚本才会按名字列出，而大多数不运行。',
  'tools.crawlers.case.seo.h2': 'AhrefsBot 这类 SEO 工具为什么会访问我的网站？',
  'tools.crawlers.case.seo.lead':
    'SEO 工具抓取整个网络来建立外链和排名数据，不管你用不用它们，都会来访问你的网站。它们的访问可能很频繁，这也是原始浏览量偏高的原因之一。',
  'tools.crawlers.case.previews.h2': '链接预览为什么算爬虫？',
  'tools.crawlers.case.previews.lead':
    '有人把你的链接粘贴到 Slack、X、Facebook 或 Discord 时，App 会抓取页面来显示标题和图片。这次抓取不是有人在阅读（人要点开链接才会来），所以它是爬虫，不是访客。',
  'tools.crawlers.case.previews.verdict': '链接预览',
  'tools.crawlers.case.previews.reason': '预览不计入；之后有人点开链接，就是一次正常访问。',
  'tools.crawlers.case.disguised.h2': '机器人冒充浏览器怎么办？',
  'tools.crawlers.case.disguised.lead':
    '那它的 User-Agent 里什么也看不出来，这个检查器也分辨不了，只会显示「从名字看不是爬虫」。对这类访问，{brand} 不靠名字判断，而是看脚本难以伪造的信号，例如缺少浏览器请求头、来自数据中心网络，或浏览器报告自己处于自动化控制之下。',
  'tools.crawlers.case.disguised.verdict': '{bot} 或 {suspect}',
  'tools.crawlers.case.disguised.reason': '按信号判断，没有名字；原因列在「标记原因」里。',
  'tools.crawlers.case.disguised.ua': '由脚本操控的 Chrome',

  'tools.crawlers.where.title': '在 {brand} 里哪里能看到爬虫？',
  'tools.crawlers.where.text':
    '在站点的「<b>流量质量</b>」报表里：你的流量有多少是真人、有哪些叫得出名字的爬虫来访过，以及机器人是靠什么识别出来的。',
  'tools.crawlers.where.more': '更多说明见<link>如何读懂流量质量报表</link>。',
  'tools.crawlers.where.stepsLabel': '在 {brand} 里查看爬虫的步骤',
  'tools.crawlers.where.verdicts.text':
    '在侧栏的「<b>分析</b>」下打开「<b>流量质量</b>」。顶部的条形图把所有浏览量分成真人、suspect、bot 和 crawler 四部分。',
  'tools.crawlers.where.verdicts.strip': '流量质量 · 判定',
  'tools.crawlers.where.verdicts.alt':
    '示例站点的流量质量报表：一根条形图把浏览量分成真人、suspect、bot 和 crawler，显示各自占比，下面是按天的折线。',
  'tools.crawlers.where.verdicts.caption': '示例数据。只有真人那部分会出现在其他报表里，并计入你的套餐用量。',
  'tools.crawlers.where.crawlers.text':
    '往下滚到「<b>其余来自哪里</b>」，选「<b>爬虫</b>」：按名字列出每个爬虫、它的运营方和浏览量。',
  'tools.crawlers.where.crawlers.strip': '其余来自哪里 · 爬虫',
  'tools.crawlers.where.crawlers.alt':
    '示例站点的「爬虫」标签页：Googlebot、Bingbot、Applebot 和 AhrefsBot，各自显示运营方、浏览量和在爬虫浏览量里的占比。',
  'tools.crawlers.where.crawlers.caption': '访问最多的五个爬虫各占一行，其余归入<bc>其他爬虫</bc>。',
  'tools.crawlers.where.reasons.text':
    '切换到「<b>标记原因</b>」，可以看到没有报上身份的机器人，以及每一个是靠哪个信号露出马脚的。',
  'tools.crawlers.where.reasons.strip': '其余来自哪里 · 标记原因',
  'tools.crawlers.where.reasons.alt':
    '示例站点的「标记原因」标签页：列出识别出 bot 或 suspect 访问的每个信号、它的含义，以及在多少次浏览中触发。',
  'tools.crawlers.where.reasons.caption': '冒充浏览器的机器人会出现在这里，而不是「爬虫」里。一次浏览可能触发多个信号。',

  'tools.crawlers.faq.title': '关于爬虫和机器人的常见问题',
  'tools.crawlers.faq.bot.q': 'User-Agent 里带「bot」的都会排除在外吗？',
  'tools.crawlers.faq.bot.a':
    '会。User-Agent 里含有 {needles} 的，在 {brand} 里一律算爬虫，不管在不在名字列表里。它不计入你的数字，列在「流量质量」里。',
  'tools.crawlers.faq.plan.q': '爬虫会计入我的套餐用量吗？',
  'tools.crawlers.faq.plan.a':
    '不会。只有真人浏览量计入用量。Crawler、Bot 和 Suspect 的浏览量会显示在「流量质量」里，但不算在用量里。',
  'tools.crawlers.faq.robots.q': '在 robots.txt 里屏蔽爬虫，会改变我在 {brand} 里的数字吗？',
  'tools.crawlers.faq.robots.a':
    '不会，爬虫本来就不计入这些数字。robots.txt 是请爬虫不要抓取某些页面；守规矩的爬虫会照做，你会在「流量质量」和服务器日志里看到爬虫浏览量变少。',
  'tools.crawlers.faq.verify.q': '能凭 User-Agent 证明一次访问真的是 Googlebot 吗？',
  'tools.crawlers.faq.verify.a':
    '不能。任何人都能照抄 User-Agent。搜索引擎公开了核实爬虫 IP 地址的方法；这个页面只读文字，而 {brand} 会把所有自称爬虫的访问都当作爬虫。',

  'tools.crawlers.related.traffic.title': '读懂流量来源与流量质量报表',
  'tools.crawlers.related.traffic.text': '真人、suspect、bot 和 crawler 分别是什么，每个信号代表什么。',
  'tools.crawlers.related.install.title': '添加网站统计代码和隐藏链接',
  'tools.crawlers.related.install.text': '一段 script 标签，再加一个人看不到的链接，专门识别见链接就点的机器人。',
  'tools.crawlers.related.home.title': '能识别机器人的网站流量统计',
  'tools.crawlers.related.home.text': '{brand} 是什么：只算真人的数据，以及目标、漏斗和留存。',

  'tools.crawlers.closing.title': '去掉爬虫和机器人之后的数据',
  'tools.crawlers.closing.text': '{brand} 只统计真人访客，并告诉你排除了哪些。每月真人浏览量 {pageviews}以内免费。',
} satisfies Record<keyof typeof en, string>;
