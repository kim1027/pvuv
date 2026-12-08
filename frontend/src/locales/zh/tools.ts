import type en from '@/locales/en/tools';

/**
 * 中文 tools 模块（与 `@/locales/en/tools` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`；
 * 中文选词见 `docs/seo/2026-12-07-zh-serp.md` 工具页一节）。
 *
 * - `/zh/utm-builder` 主词「UTM 链接生成器」（同义「UTM 参数生成器」进首段）：中文第一页是在线工具页与 GA 帮助，与本页类型一致；
 *   H1 按系统设计 §4 带品牌、以动作开头（英文 H1 没有 `{brand}`，所以写字面的 Uvmeter）。
 * - 渠道名（Paid、Email、Social、AI、Search、Referral、Direct）与参数名、参数取值（`utm_medium=email`、`cpc`…）不译：
 *   用户 2026-12-07「渠道名……不翻译」，取值是用户要原样敲进链接的代码。
 * - 控制台的页名 / 卡片名（来源、渠道、活动、付费点击、分析）照译名表的控制台一节，用「」括起；第 3 期翻控制台时照这里对齐。
 * - `tools.utm.hint.suggest` / `known` 接在 `hint.title` 后面（英文以逗号开头），中文以全角逗号开头。
 */
export default {
  'tools.catalog.utmBuilder.nav': 'UTM 链接生成器',
  'tools.catalog.funnelCalculator.nav': '转化漏斗计算器',
  'tools.catalog.funnelCalculator.title': '转化漏斗计算器',
  'tools.catalog.rateCalculator.nav': '转化率计算器',
  'tools.catalog.crawlerAgents.nav': '爬虫 User-Agent 列表',
  'tools.catalog.crawlerAgents.title': '爬虫 User-Agent 列表与检查器',

  'tools.common.breadcrumbLabel': '面包屑',
  'tools.common.home': '首页',
  'tools.common.kicker': '免费工具',
  'tools.common.related': '相关内容',
  'tools.common.sample': '示例',
  'tools.common.sampleNumbers': '示例数字',
  'tools.common.estimate': '估算',
  'tools.common.tryExample': '试试示例：',
  'tools.common.tryExampleGroup': '载入示例',
  'tools.common.tryNumbers': '把这组数字填进上面的计算器 ↑',
  'tools.common.copyResults': '复制结果',
  'tools.common.clear': '清空',
  'tools.common.inBrowser': '免费，无需注册，在你的浏览器里计算。',
  'tools.common.copyFailed': '无法自动复制：浏览器禁止访问剪贴板。',
  'tools.common.closingAction': '免费开始 →',

  'tools.utm.seo.title': 'UTM 链接生成器：免费生成带参数的推广链接 — {brand}',
  'tools.utm.seo.h1': '用 Uvmeter 生成 UTM 链接，看它归到哪个渠道',
  'tools.utm.seo.description':
    'UTM 链接生成器：给邮件、社交媒体和广告链接加上 UTM 参数，一键复制，还能看到 {brand} 会把访问归入哪个渠道（Paid、Email、Social、AI 等）。',
  'tools.utm.seo.appName': '{brand} {name}',

  'tools.utm.intro.lead':
    '这个免费的 UTM 链接生成器（也叫 UTM 参数生成器）会给任意页面地址加上 <code>utm_source</code>、<code>utm_medium</code> 和 <code>utm_campaign</code>，生成可以直接复制的推广链接。它还会按「来源」报表同样的规则，告诉你 {brand} 会把这次访问归入哪个渠道：Paid、Email、Social、AI、Search 或 Referral。',

  'tools.utm.form.required': '· 必填',
  'tools.utm.form.optional': '· 选填',
  'tools.utm.form.address': '页面地址',
  'tools.utm.form.addressHint': '访客点开链接后到达的页面。地址里原有的参数会保留。',
  'tools.utm.form.addressFormat': '请填写以 https:// 开头的完整页面地址，例如 https://example.com/pricing。',
  'tools.utm.form.sourceHint': '链接投放在哪里，例如 newsletter、facebook、google。',
  'tools.utm.form.mediumHint': '流量的类型，大多数渠道由它决定。',
  'tools.utm.form.campaignHint': '这是哪一次推广，会在「来源 › 活动」里显示为一行。',
  'tools.utm.form.optionalTitle': 'utm_term 和 utm_content',
  'tools.utm.form.termHint': '搜索广告的付费关键词。',
  'tools.utm.form.contentHint': '同一次推广有多个链接或广告时，区分是哪一个。',
  'tools.utm.form.picksLabel': '媒介：',
  'tools.utm.form.picksGroup': '常用媒介',
  'tools.utm.hint.title': 'Uvmeter 无法识别媒介「{medium}」',
  'tools.utm.hint.suggest': '，所以不会用它判断渠道。你是不是想写 {suggestion}？',
  'tools.utm.hint.known':
    '，所以不会用它判断渠道。能识别的媒介有：email、social、cpc、paid_social、affiliate、organic，写 referral 也可以。',
  'tools.utm.hint.use': '改成 {suggestion}',

  'tools.utm.builder.label': 'UTM 链接生成器',
  'tools.utm.builder.result': '生成的链接',
  'tools.utm.builder.copy': '复制链接',
  'tools.utm.builder.copied': '链接已复制',
  'tools.utm.builder.clear': '清空',
  'tools.utm.builder.note': '免费，无需注册。你填写的内容不会保存。',
  'tools.utm.wait.invalid': '改正页面地址后才能生成链接。',
  'tools.utm.wait.empty': '填好页面地址和三个必填参数后，链接会显示在这里。',
  'tools.utm.wait.missing': '再填上 {missing} 就能生成链接。',

  'tools.utm.result.kicker': '在 Uvmeter 里归入',
  'tools.utm.result.idle': '填写 utm_source 或 utm_medium 后显示渠道。',
  'tools.utm.result.checking': '正在判断渠道…',
  'tools.utm.result.rejected': '改正页面地址后才能显示渠道。',
  'tools.utm.result.failed': '暂时没能判断渠道，生成的链接照常可用。',
  'tools.utm.result.rail': '渠道规则，按顺序取第一条命中的',
  'tools.utm.result.rules':
    '这是「来源」报表用的规则，按顺序取第一条命中的。规则看链接里的参数和地址；没带参数的链接，按点击时所在的网站决定渠道。',

  'tools.utm.reason.paid': 'utm_medium 是付费媒介，或者地址里已经带有广告点击 ID，这次访问就算 Paid。',
  'tools.utm.reason.email': 'utm_medium 是邮件媒介，或者 utm_source 里含有 newsletter，就算 Email。',
  'tools.utm.reason.social': 'utm_medium 是社交媒介，或者 utm_source 是某个社交网络，就算 Social。',
  'tools.utm.reason.ai': 'AI 助手会给它带出的链接加上这个 utm_source，所以算 AI。',
  'tools.utm.reason.search': 'utm_medium=organic 算 Search。',
  'tools.utm.reason.referral': '链接带了参数，但两个参数的取值都不属于 Paid、Email、Social、AI 或 Search。',
  'tools.utm.reason.direct': '链接里没有 Uvmeter 用来判断渠道的参数，所以算 Direct。',

  'tools.utm.channels.title': '{brand} 怎么决定渠道？',
  'tools.utm.channels.order':
    '每次访问只归入一个渠道，依据是这次访问的第一个页面。{brand} 从上到下逐条检查规则，遇到第一条命中的就停下，所以一封邮件简报里带 <code>utm_medium=cpc</code> 的链接仍然算 Paid。',
  'tools.utm.channels.case':
    '判断渠道时不区分大小写：<code>Email</code> 和 <code>email</code> 都算 Email。只带 <code>fbclid</code> 不会让访问算作 Paid，因为 Facebook 给用户免费分享的链接也会加上它。',
  'tools.utm.channels.colChannel': '渠道',
  'tools.utm.channels.colWhen': '条件',
  'tools.utm.rule.paid':
    'utm_medium 是 cpc、ppc、paid、paid_search、paid_social、display、cpm、banner、retargeting 或 affiliate；或者地址里带有广告点击 ID：gclid、msclkid 或 ttclid。',
  'tools.utm.rule.email': 'utm_medium 是 email、e-mail 或 newsletter，或者 utm_source 里含有 newsletter。不带参数时：从网页版邮箱里点进来。',
  'tools.utm.rule.social':
    'utm_medium 是 social（或 social_media、social-network、sm），或者 utm_source 是某个社交网络：facebook、instagram、x、linkedin、pinterest、reddit、youtube、tiktok……不带参数时：从社交网站上点进来。',
  'tools.utm.rule.ai': 'utm_source 是 AI 助手自己加上的取值，例如 chatgpt.com 或 perplexity.ai。不带参数时：从 AI 助手里点进来。',
  'tools.utm.rule.search': 'utm_medium 是 organic。不带参数时：从搜索引擎点进来。',
  'tools.utm.rule.referral': '其他任何 utm_source 或 utm_medium 取值，或者从其他网站上的链接点进来。',
  'tools.utm.rule.direct': '没有 utm_source 和 utm_medium，没有广告点击 ID，也看不出是从哪个网站点进来的。',

  'tools.utm.scenario.colParameter': '参数',
  'tools.utm.scenario.colValue': '取值',
  'tools.utm.scenario.colWhy': '说明',
  'tools.utm.scenario.link': '生成的链接',
  'tools.utm.scenario.in': '在 {brand} 里：',
  'tools.utm.scenario.try': '把这组取值填进上面的生成器 ↑',

  'tools.utm.scenario.email.h2': '邮件简报的链接该用哪些 UTM 参数？',
  'tools.utm.scenario.email.lead':
    '邮件里的每个链接都用同一组参数，不同链接只改 utm_content。很多邮件客户端打开链接时不会带上来源，所以没加参数的简报访问看起来就像 Direct。',
  'tools.utm.scenario.email.source': '发给哪个邮件列表。',
  'tools.utm.scenario.email.medium': '让它算作 Email。',
  'tools.utm.scenario.email.campaign': '这一期简报。',
  'tools.utm.scenario.email.content': '邮件里的哪个链接。',
  'tools.utm.scenario.email.reason': 'utm_medium=email 是邮件媒介。',
  'tools.utm.scenario.email.tip':
    '只要 utm_source 里含有 newsletter 就够了。从网页版邮箱（Gmail、Outlook、Yahoo、Proton）点进来、没带参数的访问也算 Email。',
  'tools.utm.scenario.facebookAds.h2': 'Facebook 和 Instagram 广告该用哪些 UTM 参数？',
  'tools.utm.scenario.facebookAds.lead':
    '把参数写进广告的网址或「网址参数」一栏，媒介填付费媒介。Facebook 会给每个外链加上 fbclid，不管是不是广告，所以 Uvmeter 不会只凭 fbclid 就算作广告点击。',
  'tools.utm.scenario.facebookAds.source': '也可以按版位写 instagram。',
  'tools.utm.scenario.facebookAds.medium': '付费媒介：让它算作 Paid。',
  'tools.utm.scenario.facebookAds.campaign': '广告活动的名称。',
  'tools.utm.scenario.facebookAds.content': '哪一条广告，方便对比。',
  'tools.utm.scenario.facebookAds.reason': 'utm_medium=paid_social 是付费媒介。',
  'tools.utm.scenario.facebookAds.tip':
    '去掉 utm_medium，同一个链接就算 Social，因为 utm_source=facebook 指的是社交网站。写 paid、cpc 或 paidsocial 同样算 Paid。',
  'tools.utm.scenario.googleAds.h2': 'Google Ads 该用哪些 UTM 参数？',
  'tools.utm.scenario.googleAds.lead':
    '开启自动标记后，Google 会给每次广告点击加上 gclid，Uvmeter 已经把这些访问算作 Paid，并列在「来源 › 付费点击」里。想在「活动」里按名称看到广告活动和关键词，再加上 UTM 参数。',
  'tools.utm.scenario.googleAds.source': '广告平台。',
  'tools.utm.scenario.googleAds.medium': '付费媒介：让它算作 Paid。',
  'tools.utm.scenario.googleAds.campaign': '广告活动的名称。',
  'tools.utm.scenario.googleAds.term': '关键词；空格会变成 +。',
  'tools.utm.scenario.googleAds.reason': 'utm_medium=cpc 是付费媒介；只带 gclid 也会算 Paid。',
  'tools.utm.scenario.googleAds.tip':
    'Microsoft Ads（msclkid）和 TikTok 广告（ttclid）也一样：只要带着点击 ID，这次访问就算 Paid。',
  'tools.utm.scenario.socialPost.h2': '在 X 或 LinkedIn 上发帖，该用哪些 UTM 参数？',
  'tools.utm.scenario.socialPost.lead':
    '不花钱的帖子用 utm_medium=social，来源写社交网络的名字。社交 App 常常在自带的浏览器里打开链接，也不带上来源，所以要靠参数才能看到是哪次推广。',
  'tools.utm.scenario.socialPost.source': '也可以写 x、reddit、youtube……',
  'tools.utm.scenario.socialPost.medium': '让它算作 Social。',
  'tools.utm.scenario.socialPost.campaign': '它属于哪一次推广。',
  'tools.utm.scenario.socialPost.reason': 'utm_medium=social 是社交媒介。',
  'tools.utm.scenario.socialPost.tip':
    '不带参数时，只要还能看出是从哪里点进来的（t.co、lnkd.in、linkedin.com……），也算 Social，只是没有活动名称。',
  'tools.utm.scenario.affiliate.h2': '合作伙伴或联盟推广的链接该用哪些 UTM 参数？',
  'tools.utm.scenario.affiliate.lead':
    '给每个合作伙伴一个自己的 utm_source。按点击或销售付费的，用 utm_medium=affiliate，让它们和其他付费流量放在一起；不付费的推荐用 referral。',
  'tools.utm.scenario.affiliate.source': '合作伙伴。',
  'tools.utm.scenario.affiliate.medium': '付费媒介：让它算作 Paid。',
  'tools.utm.scenario.affiliate.campaign': '对方的推广位置。',
  'tools.utm.scenario.affiliate.reason': 'utm_medium=affiliate 是付费媒介。',
  'tools.utm.scenario.affiliate.tip':
    '写 utm_medium=referral 时，同一个链接算 Referral：链接带了参数，但 referral 不属于 Paid、Email、Social、AI 或 Search 的媒介。',

  'tools.utm.where.title': '在 {brand} 里哪里能看到 UTM 活动？',
  'tools.utm.where.text':
    '在站点的「<b>来源</b>」报表里：「<b>渠道</b>」显示每次访问归入了哪个渠道，「<b>活动</b>」列出你的 <code>utm_campaign</code>、<code>utm_source</code> 和 <code>utm_medium</code> 取值，只统计真人访客。',
  'tools.utm.where.more': '更多说明见<link>如何读懂流量来源报表</link>。',
  'tools.utm.where.stepsLabel': '在 Uvmeter 里查看 UTM 活动的步骤',
  'tools.utm.where.channels.text': '在侧栏的「<b>分析</b>」下打开「<b>来源</b>」，最上面就是「<b>渠道</b>」。',
  'tools.utm.where.channels.strip': '来源 · 渠道',
  'tools.utm.where.channels.alt': '示例站点的来源报表：渠道表列出每个渠道的真人访客数，以及各自的占比、变化和真人占比。',
  'tools.utm.where.channels.caption':
    '示例数据。每次真人访问只出现在一行里；带 <code>utm_medium=email</code> 的简报链接就在 <bc>Email</bc> 那一行。',
  'tools.utm.where.campaigns.text': '往下滚到「<b>活动</b>」卡片，在「<b>活动</b>」「<b>来源</b>」「<b>媒介</b>」三个标签页之间切换。',
  'tools.utm.where.campaigns.strip': '来源 · 活动',
  'tools.utm.where.campaigns.alt': '示例站点「活动」卡片的「活动」标签页，列出 dec-newsletter 等 UTM 活动及各自的真人访客数。',
  'tools.utm.where.campaigns.caption':
    '示例数据：<code>dec-newsletter</code> 就是上面邮件示例里的活动。取值按收到的原样列出，所以 <code>Newsletter</code> 和 <code>newsletter</code> 会是两行。',
  'tools.utm.where.filtered.text':
    '点击一个活动，即可按它筛选。之后打开「<b>页面</b>」「<b>目标</b>」或「<b>漏斗</b>」时筛选条件仍然保留，可以看到这次活动带来的访客看了什么、有多少人完成了转化。',
  'tools.utm.where.filtered.strip': '来源 · 按活动筛选',
  // 筛选标签照中文界面的写法「活动：dec-newsletter」（`report.chip.utm_campaign`，2026-12-08 中文截图核对）
  'tools.utm.where.filtered.alt': '来源报表顶部，标题下方有一个筛选标签「活动：dec-newsletter」。',
  'tools.utm.where.filtered.caption': '标题下方是筛选标签 <bc>活动：dec-newsletter</bc>，点 ✕ 取消。',

  'tools.utm.faq.names.q': 'UTM 链接生成器、UTM 参数生成器和推广链接生成器是一回事吗？',
  'tools.utm.faq.names.a':
    '是一回事。它们都是给链接加上 utm_source、utm_medium 和 utm_campaign，让统计工具认出访问从哪里来。这个生成器还会告诉你链接会归入 Uvmeter 的哪个渠道。',
  'tools.utm.faq.case.q': 'UTM 参数区分大小写吗？',
  'tools.utm.faq.case.a':
    '判断渠道时不区分：Uvmeter 会先把 utm_source 和 utm_medium 转成小写再判断。「活动」表里区分：每个取值按收到的原样列出，所以 Facebook 和 facebook 会是两行。建议统一用小写。',
  'tools.utm.faq.internal.q': '自己网站内部的链接要加 UTM 参数吗？',
  'tools.utm.faq.internal.a':
    '不要。Uvmeter 只看一次访问第一个页面上的参数，所以站内带参数的链接不会改变已经开始的访问；但如果有人之后通过这个链接再回来，就会开始一次新的访问，归到你自己加的参数上。只在其他网站上的链接、邮件和广告里使用 UTM 参数。',
  'tools.utm.faq.ai.q': 'ChatGPT 或 Perplexity 带来的访问需要加 UTM 参数吗？',
  'tools.utm.faq.ai.a':
    '不需要。访客在 AI 助手里点击你的链接时，Uvmeter 会根据来源网站，或助手自己加上的 utm_source（ChatGPT 会加 utm_source=chatgpt.com），把访问算作 AI。两者都没有的点击算 Direct。读取你网页的 AI 爬虫不运行 Uvmeter 的脚本，所以不会出现在报表里。',
  'tools.utm.faq.query.q': '页面地址里已经有 ? 怎么办？',
  'tools.utm.faq.query.a':
    '原样粘贴即可。生成器会保留你原有的参数，用 & 把 UTM 参数接在后面，# 之后的部分仍然放在最后。如果地址里已经有 UTM 参数，生成器会换成你在这里填写的值。',
  'tools.utm.faq.title': '关于 UTM 链接的常见问题',

  'tools.utm.related.traffic.title': '读懂流量来源报表',
  'tools.utm.related.traffic.text': '渠道、UTM 活动，以及每个来源里有多少是真人。',
  'tools.utm.related.install.title': '把网站统计代码添加到网站',
  'tools.utm.related.install.text': '只需一段 script 标签；带参数的链接一分钟内就会出现在报表里。',
  'tools.utm.related.home.title': '只算真人的网站流量统计与转化分析',
  'tools.utm.related.home.text': 'Uvmeter 是什么：只算真人的数据，以及目标、漏斗和留存。',

  'tools.utm.closing.title': '看清哪些活动带来的是真人，而不是机器人',
  'tools.utm.closing.text': '{brand} 只统计真人访客，按渠道和活动展示。每月真人浏览量 {pageviews}以内免费。',

  'tools.resultBox.copyFailed': '没能自动复制，请选中链接后手动复制',
} satisfies Record<keyof typeof en, string>;
