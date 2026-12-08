import type en from '@/locales/en/docs-traffic';

/**
 * 中文 docs-traffic 模块（与 `@/locales/en/docs-traffic` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - 主词「流量来源分析」，长尾「UTM 参数 渠道报表」（`docs/seo/2026-12-07-zh-serp.md` §2）：title「流量来源报表：渠道、UTM 与机器人」，
 *   H1「读懂 {brand} 的流量来源与流量质量报表」。存档里写的「六个渠道」已过时：现在是七个（含 AI），以英文为准。
 * - 渠道名（Paid、Email、Social、AI、Search、Referral、Direct）与判定名（clean、suspect、bot、crawler）不译（用户 2026-12-07）；
 *   渠道表第一列就是渠道名，照英文写。
 * - 控制台的报表与卡片名先用中文（译名表「控制台的页名与按钮」，表里没有的在这里定，第 3 期照用）：Campaigns → UTM 活动
 *   （标签页 活动 / 来源 / 媒介）、Referring sites → 来源网站、Paid clicks → 付费点击、Entry / Exit / All pages → 进入页 / 离开页 / 全部页面、
 *   Outbound links → 出站链接、Location → 位置、Devices → 设备、Browser → 浏览器、System → 操作系统、Languages → 语言、
 *   Screen widths → 屏幕宽度、Unusual days → 异常日、Human share by → 真人占比、Where the rest comes from → 其余流量从哪来
 *   （Crawlers → 爬虫、Why flagged → 标记原因、Networks → 网络）、Reading now → 正在看、Came from → 来自、Nobody right now → 现在没有人、
 *   CHANGE → 变化、FEW VISITS → 访问较少、MOSTLY NOT HUMAN → 多数非真人。
 */
export default {
  'docs.traffic.seo.title': '流量来源报表：渠道、UTM 与机器人 — {brand}',
  'docs.traffic.seo.h1': '读懂 {brand} 的流量来源与流量质量报表',
  'docs.traffic.seo.description':
    '用 {brand} 做流量来源分析：访问如何归入渠道、UTM 参数怎么读、进入页与离开页、受众，以及每次浏览的 clean、suspect、bot、crawler 判定。',
  'docs.traffic.lead':
    '{brand} 为每个站点提供「<b>来源</b>」「<b>页面</b>」「<b>受众</b>」和「<b>流量质量</b>」四张报表，告诉你真人访客从哪里来、看了什么、是什么人，以及其余流量里有多少是机器人或爬虫。所有数字只算判定为 clean 的浏览，其余的单独列在「流量质量」里。',

  'docs.traffic.toc.channels': '渠道',
  'docs.traffic.toc.ai': 'AI 助手',
  'docs.traffic.toc.campaigns': 'UTM 参数',
  'docs.traffic.toc.pages': '进入页与离开页',
  'docs.traffic.toc.outbound': '出站链接',
  'docs.traffic.toc.audience': '受众',
  'docs.traffic.toc.verdicts': '四种判定',
  'docs.traffic.toc.live': '最近 30 分钟',
  'docs.traffic.toc.filters': '时间范围与筛选',

  'docs.traffic.channels.title': '访问是怎样归入渠道的？',
  'docs.traffic.channels.p1':
    '每次访问只归入一个渠道，由这次访问的第一个事件决定：看它的来源页、UTM 参数和广告点击 ID。规则按下面的顺序逐条检查，命中第一条即停：',
  'docs.traffic.channels.headChannel': '渠道',
  'docs.traffic.channels.headWhen': '什么样的访问归到这里',
  'docs.traffic.channel.paid': 'Paid',
  'docs.traffic.channel.paid.rule':
    '落地地址上带有 gclid 这类广告点击 ID，或者 utm_medium 是 cpc、ppc、paid、paid_search、paid_social、display、cpm、banner、retargeting 或 affiliate（写成 paid-search、paidsearch 也算，paid social 同理）。',
  'docs.traffic.channel.email': 'Email',
  'docs.traffic.channel.email.rule': 'utm_medium 是 email 或 newsletter，utm_source 里含有「newsletter」，或者是从网页版邮箱里点进来的链接。',
  'docs.traffic.channel.social': 'Social',
  'docs.traffic.channel.social.rule':
    'utm_medium 是 social，utm_source 是某个社交平台，或者是从社交平台点进来的链接：Facebook、Instagram、X、Reddit、LinkedIn、YouTube、TikTok、Bluesky、Hacker News、Medium 等。',
  'docs.traffic.channel.ai': 'AI',
  'docs.traffic.channel.ai.rule':
    '从 AI 助手里点进来的链接：ChatGPT、Perplexity、Gemini、Copilot、Claude、DeepSeek、Mistral、Grok 等；或者 utm_source 正好是它们的某个网址，例如 chatgpt.com。',
  'docs.traffic.channel.search': 'Search',
  'docs.traffic.channel.search.rule':
    'utm_medium 是 organic，或者来自搜索引擎：Google、Bing、DuckDuckGo、Yahoo、Yandex、Brave、Ecosia、Baidu、Kagi 等。',
  'docs.traffic.channel.referral': 'Referral',
  'docs.traffic.channel.referral.rule': '其他链接到你网站的站点，或者 utm_source、utm_medium 不符合以上任何一条规则。',
  'docs.traffic.channel.direct': 'Direct',
  'docs.traffic.channel.direct.rule':
    '没有外部来源页，没有 utm_source 或 utm_medium，也没有 gclid、msclkid 或 ttclid：直接输入网址、书签，以及很多 App 里的链接。',
  'docs.traffic.channels.ai': 'AI 渠道能看到什么、看不到什么，见下文<link>来自 AI 助手的流量</link>。',

  'docs.traffic.ai.title': '如何统计来自 ChatGPT 等 AI 助手的流量？',
  'docs.traffic.ai.p1':
    '不用做任何设置。从 AI 助手回答里的链接进来的访问（ChatGPT、Perplexity、Gemini、Copilot、Claude 等）会算进 <b>AI</b> 渠道，依据是点击来源的网站，或助手自己加上的 utm_source（ChatGPT 会加 <code>utm_source=chatgpt.com</code>）。',
  'docs.traffic.ai.where':
    '在「<b>来源</b>」报表里，「<b>渠道</b>」的 AI 一行显示真人访客数、占比和变化，「<b>来源网站</b>」显示具体来自哪个助手，比如 chatgpt.com。想知道这些访客有没有转化，打开一个目标，把「<b>带来 … 的来源</b>」按渠道细分。',
  'docs.traffic.ai.limits':
    '<b>AI</b> 统计的是在 AI 助手的回答里点了链接进来的人。如果助手的 App 去掉了来源页、又没有加 UTM 参数，这次访问会算作 Direct。抓取你网页的 AI 爬虫不算 AI 访问：它们大多不执行统计脚本，根本进不了报表；少数执行了的，会在「流量质量」的「爬虫」里按名字列出。',
  'docs.traffic.channels.report':
    '「<b>来源</b>」报表按渠道列出访客数、占比、与上一周期相比的变化以及真人占比。「<b>来源网站</b>」列出背后具体是哪些网站，统一小写并去掉 <code>www.</code>；从你自己网站点过来的链接不算。',
  'docs.traffic.channels.fbclid':
    '只带 Facebook 的 <code>fbclid</code> 不会让访问算作 Paid：Facebook 在普通分享链接上也会加它。给广告链接加上表示付费的 <code>utm_medium</code> 才行。',

  'docs.traffic.campaigns.title': 'UTM 参数在报表里怎么看？',
  'docs.traffic.campaigns.p1':
    '给链接加上 <code>utm_source</code>、<code>utm_medium</code> 和 <code>utm_campaign</code>，「<b>来源</b>」报表的「<b>活动</b>」卡片就会按活动、来源、媒介三个标签页列出来。比如下面这个链接会算在 Email 渠道下：',
  'docs.traffic.campaigns.builder': '想在分享之前给链接加参数、并看看它会归到哪个渠道，可以用免费的 <link>UTM 链接生成器</link>。',
  'docs.traffic.campaigns.session':
    'UTM 参数从这次访问的第一个事件里读取，所以跳到别的页面不会改变它所属的活动。如果有人带着不同的来源、媒介或活动再次进来，就会开始一次新的访问，每次点击各自记在对应的活动下。',
  'docs.traffic.campaigns.paid':
    '「<b>付费点击</b>」列出地址里带有广告点击 ID（例如 <code>gclid</code>）的访问，按广告网络分组：广告点击数（含机器人）、其中多少是真人、多少不是，以及真人占比。',

  'docs.traffic.pages.title': '访客从哪些页面进入、从哪些页面离开？',
  'docs.traffic.pages.p1':
    '看「<b>页面</b>」报表：「<b>进入页</b>」列出访问从哪里开始，附进入次数和跳出率；「<b>离开页</b>」列出访问在哪里结束，附离开次数和离开率。上方的「<b>全部页面</b>」列出每个页面，各列含义如下：',
  'docs.traffic.pages.headColumn': '列',
  'docs.traffic.pages.headMeans': '含义',
  'docs.traffic.pages.col.visitors': '访客',
  'docs.traffic.pages.col.visitors.text': '浏览过这个页面的真人浏览器数（去重）。',
  'docs.traffic.pages.col.views': '浏览量',
  'docs.traffic.pages.col.views.text': '这个页面的真人浏览量。',
  'docs.traffic.pages.col.visible': '可见时长',
  'docs.traffic.pages.col.visible.text': '每次浏览中，标签页实际显示在屏幕上的平均时长。页面放在后台标签页里的时间不算。',
  'docs.traffic.pages.col.bounce': '跳出率',
  'docs.traffic.pages.col.bounce.text': '从这个页面进入、且只有一次真人浏览的访问数，除以进入次数。',
  'docs.traffic.pages.col.exit': '离开率',
  'docs.traffic.pages.col.exit.text': '在这个页面结束的访问数，除以浏览量。',
  'docs.traffic.pages.outbound': '「<b>出站链接</b>」列出访客点击的外部网站链接，详见下文<link>出站链接点击</link>。',

  'docs.traffic.outbound.title': '如何统计出站链接（外链）点击？',
  'docs.traffic.outbound.p1':
    '不用设置：访客点击指向其他网站的链接，脚本会自动记录；「<b>页面</b>」报表的「<b>出站链接</b>」列出点击次数、真人访客数，以及大多数点击来自哪个页面。',
  'docs.traffic.outbound.p2':
    '只统计网页链接（<code>mailto:</code> 和 <code>tel:</code> 不算）；主机名不同就算出站，哪怕是你自己的域名：从 example.com 点到 app.example.com 也算。',
  'docs.traffic.outbound.p3': '想把某个链接单独算作转化，给它发一个自己的事件并设为目标，见<link>如何统计按钮点击</link>。',

  'docs.traffic.audience.title': '访客在哪里，用的是什么设备？',
  'docs.traffic.audience.p1': '「<b>受众</b>」报表回答这个问题，按真人访客计：',
  'docs.traffic.audience.location':
    '「<b>位置</b>」，分国家、地区、城市三个标签页，每行附真人占比。位置在访问经过 Cloudflare 网络时取得，不保存 IP 地址。',
  'docs.traffic.audience.devices':
    '「<b>设备</b>」：屏幕宽度小于 768 px 算手机，小于 1024 px 算平板，其余算桌面设备。拿不到屏幕宽度时，按 User-Agent 判断。',
  'docs.traffic.audience.browser': '「<b>浏览器</b>」和「<b>操作系统</b>」，只按名称，不分版本。',
  'docs.traffic.audience.languages': '「<b>语言</b>」：浏览器的主语言，所以 en-US 和 en-GB 都算作 en。',
  'docs.traffic.audience.screens':
    '「<b>屏幕宽度</b>」分六档：400 以下、400–767、768–1023、1024–1439、1440–1919，以及 1920 px 及以上。',

  'docs.traffic.quality.title': 'clean、suspect、bot、crawler 分别是什么意思？',
  'docs.traffic.quality.p1':
    '这是 {brand} 给每次浏览的四种判定，只有 clean 计入你的数据。一次访问只要有一次 clean 浏览，就算真人访问；访客按浏览器去重计数。',
  'docs.traffic.quality.headVerdict': '判定',
  'docs.traffic.quality.headMeans': '含义',
  'docs.traffic.verdict.clean': '看起来是真人。只有这种判定计入你的数据。',
  'docs.traffic.verdict.suspect': '出现了一些机器人信号，但还不足以确定。不计入，显示在「流量质量」里。',
  'docs.traffic.verdict.bot': '自动化流量，例如脚本和无头浏览器。不计入，显示在「流量质量」里并附上原因。',
  'docs.traffic.verdict.crawler': '自报身份的已知爬虫，例如搜索引擎。不计入，按名称和运营方列出。',
  'docs.traffic.quality.links':
    '首页介绍了<home>机器人识别的工作原理</home>。想自己再加一道陷阱，见安装指南里的<honeypot>蜜罐链接</honeypot>。想知道某个 User-Agent 是不是已知爬虫，把它粘贴到<crawlers>爬虫 User-Agent 检查工具</crawlers>里。',
  'docs.traffic.quality.report':
    '「<b>流量质量</b>」报表是唯一把所有判定的浏览都算进来的地方。最上面是判定比例条、数字卡片和非真人占比的每日走势图，异常的日子会标出来。下面依次是：',
  'docs.traffic.quality.unusual':
    '「<b>异常日</b>」：某一天的非真人占比达到这段时间中位数的两倍以上、比中位数高出至少 5 个百分点，且当天浏览量不少于 50，就算异常。每行显示非真人占比、这段时间的中位数占比、最主要的原因和最主要的网络，最多给出 7 天的明细。',
  'docs.traffic.quality.share': '「<b>真人占比</b>」，按来源、页面和国家分别列出，按非真人浏览量排序。',
  'docs.traffic.quality.rest':
    '「<b>其余来自哪里</b>」：「爬虫」按名称和运营方列出；「标记原因」列出各个信号及其含义，一出现就必定判为 bot 的信号会单独标出（一次访问可能同时触发好几个）；「网络」按组织和 ASN 列出，并标出数据中心。',

  'docs.traffic.live.title': '现在有谁在网站上？',
  'docs.traffic.live.p1':
    '站点「<b>概览</b>」页顶部的「<b>最近 30 分钟</b>」卡片显示这段时间里网站上有多少真人访客，以及多少非真人访客。每分钟的柱状图旁边是两张短列表：「<b>正在看</b>」（每个人最近看的页面，前 4 个）和「<b>来自</b>」（他们的渠道）。',
  'docs.traffic.live.p2':
    '没有人在的时候，卡片显示「<b>现在没有人</b>」，以及上一次真人访问是什么时候。它不受时间范围和筛选条件影响，标签页显示在屏幕上时每 15 秒刷新一次，新的访问大约一分钟内就会出现。',

  'docs.traffic.filters.title': '筛选条件会在各报表之间保留吗？',
  'docs.traffic.filters.p1': '会。筛选条件和时间范围都记在页面地址里，所以在这个站点的各报表之间切换时会一直保留，「<link>目标</link>」页也沿用这些筛选。',
  'docs.traffic.filters.period': '时间范围可选最近 7、30 或 90 天，按 UTC 日计算，包含今天。',
  'docs.traffic.filters.rows':
    '大多数表格（渠道、来源网站、UTM 活动、页面、位置、设备等）点击某一行，就会用它筛选所有报表。出站链接、异常日、爬虫、标记原因和网络这几张表的行不能点。筛选条件精确匹配，多个条件之间是「且」的关系，最多 10 个；点 ✕ 可以去掉一个。',
  'docs.traffic.filters.change': '只有「<b>渠道</b>」表有「变化」一列，与上一个等长时间段比较。',
  'docs.traffic.filters.top':
    '每张表显示前 20 行。真人访客少于 30 的行标为「访问较少」，真人流量不到一半的行标为「多数非真人」。',
} satisfies Record<keyof typeof en, string>;
