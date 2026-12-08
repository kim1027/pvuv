/**
 * 文档「Traffic sources & quality」`/docs/traffic-sources-report`（`pages/DocsTraffic`，2026-12-07）。
 * 渠道规则取自 `uvmeter-core` 的 `ChannelClassifier`（判定顺序与各条措辞的取舍写在 `DocsTrafficContent.CHANNELS` 的注释里）；
 * 报表与卡片的叫法（Sources、Pages、Audience、Traffic quality、Last 30 minutes、FEW VISITS…）取自控制台，那边改了这里要跟着改。
 * `{brand}` 是品牌；判定取值 clean / suspect / bot / crawler 是数据值，表格第一列不进语言包，正文里照原样写。
 */
export default {
  // 主词 traffic sources report 进 title 与 H1；品牌在 title 后缀、H1、首段第一句三处（`docs/seo/2026-12-07-docs-guides-serp.md` §2）
  'docs.traffic.seo.title': 'Traffic Sources Report: Channels, UTM, Bots — {brand}',
  'docs.traffic.seo.h1': 'Read the {brand} traffic sources and quality reports',
  'docs.traffic.seo.description':
    'How {brand} groups visits into channels, reads UTM tags, shows entry and exit pages and audience, and labels every pageview clean, suspect, bot or crawler.',
  'docs.traffic.lead':
    'In {brand}, each site’s <b>Sources</b>, <b>Pages</b>, <b>Audience</b> and <b>Traffic quality</b> reports show where your human visitors came from, what they read and who they are, and how much of the rest was bots or crawlers. Every number counts only pageviews labelled clean; the others are shown apart, on Traffic quality.',

  'docs.traffic.toc.channels': 'Channels',
  'docs.traffic.toc.ai': 'AI assistants',
  'docs.traffic.toc.campaigns': 'UTM parameters',
  'docs.traffic.toc.pages': 'Entry and exit pages',
  'docs.traffic.toc.outbound': 'Outbound links',
  'docs.traffic.toc.audience': 'Audience',
  'docs.traffic.toc.verdicts': 'The four verdicts',
  'docs.traffic.toc.live': 'Last 30 minutes',
  'docs.traffic.toc.filters': 'Period and filters',

  // ---- #channels（设计稿 12 Sources · Channels）----
  'docs.traffic.channels.title': 'How are visits grouped into channels?',
  'docs.traffic.channels.p1':
    'Each visit gets one channel, decided by the first event of the visit: its referrer, its UTM tags and any ad click ID. The rules are checked in this order, and the first match wins:',
  'docs.traffic.channels.headChannel': 'CHANNEL',
  'docs.traffic.channels.headWhen': 'WHEN A VISIT LANDS HERE',
  // 渠道表：按判定顺序 Paid → Email → Social → AI → Search → Referral → Direct；渠道名作表内行 key，须唯一
  'docs.traffic.channel.paid': 'Paid',
  // 点击 ID 只写「such as gclid」：渠道规则只认 gclid / msclkid / ttclid；utm_medium 照 `PAID_MEDIUMS` 原样写取值
  'docs.traffic.channel.paid.rule':
    'An ad click ID such as gclid on the landing address, or utm_medium of cpc, ppc, paid, paid_search, paid_social, display, cpm, banner, retargeting or affiliate (paid-search and paidsearch work too, likewise for paid social).',
  'docs.traffic.channel.email': 'Email',
  'docs.traffic.channel.email.rule': 'utm_medium of email or newsletter, a utm_source containing “newsletter”, or a link clicked in a webmail site.',
  'docs.traffic.channel.social': 'Social',
  'docs.traffic.channel.social.rule':
    'utm_medium of social, a utm_source naming a social platform, or a link from one: Facebook, Instagram, X, Reddit, LinkedIn, YouTube, TikTok, Bluesky, Hacker News, Medium and others.',
  'docs.traffic.channel.ai': 'AI',
  // 来源主机在 `AI_HOSTS` 里，或 utm_source 正好等于其中一个域名（ChatGPT 给外链加 utm_source=chatgpt.com）
  'docs.traffic.channel.ai.rule':
    'A link clicked in an AI assistant: ChatGPT, Perplexity, Gemini, Copilot, Claude, DeepSeek, Mistral, Grok and others, or a utm_source that is one of their addresses, such as chatgpt.com.',
  'docs.traffic.channel.search': 'Search',
  'docs.traffic.channel.search.rule':
    'utm_medium of organic, or a search engine: Google, Bing, DuckDuckGo, Yahoo, Yandex, Brave, Ecosia, Baidu, Kagi and others.',
  'docs.traffic.channel.referral': 'Referral',
  'docs.traffic.channel.referral.rule': 'Any other site linking to you, or a utm_source or utm_medium that matched none of the rules above.',
  'docs.traffic.channel.direct': 'Direct',
  // 只带 utm_campaign 或 fbclid 的也算 Direct，所以不写笼统的「no UTM tags and no click ID」
  'docs.traffic.channel.direct.rule':
    'No external referrer, no utm_source or utm_medium, and no gclid, msclkid or ttclid: typed addresses, bookmarks, links in many apps.',
  // AI 的那一段 2026-12-08 搬去 #ai（设计稿 SeoCopyReview：一页里同一段话不说两遍），这里留一句指过去
  'docs.traffic.channels.ai': 'What the AI channel can and can’t see is in <link>AI referral traffic</link> below.',
  'docs.traffic.channels.report':
    'The <b>Sources</b> report lists the channels with visitors, share, change against the previous period and human share. <b>Referring sites</b> lists the sites behind them, lowercased and without <code>www.</code>; links from your own site don’t count.',
  'docs.traffic.channels.fbclid':
    'A Facebook <code>fbclid</code> on its own doesn’t make a visit Paid: Facebook adds it to ordinary shares too. Tag your ads with a paid <code>utm_medium</code> instead.',

  // ---- #ai（2026-12-08，长尾 track ChatGPT / AI referral traffic，`en-home-longtail-serp.md` §4.3-2：AI 渠道的词落在这篇的一节）----
  // 事实取自 `ChannelClassifier`：AI 排在 Paid / Email / Social 之后、Search 之前；来源主机在 AI_HOSTS 里，或 utm_source 正好是其中一个域名
  'docs.traffic.ai.title': 'How do I track ChatGPT and other AI referral traffic?',
  'docs.traffic.ai.p1':
    'You don’t need to set anything up. A visit from a link in an AI assistant’s answer, such as ChatGPT, Perplexity, Gemini, Copilot or Claude, counts in the <b>AI</b> channel, from the site the click came from or the utm_source the assistant adds (ChatGPT adds <code>utm_source=chatgpt.com</code>).',
  // 每个报表与列今天都有：12 Channels、12 Referring sites、15.3 What brings 按 Channel
  'docs.traffic.ai.where':
    'On <b>Sources</b>, the AI row of <b>Channels</b> shows its human visitors, share and change, and <b>Referring sites</b> shows which assistants they came from, such as chatgpt.com. To see whether that traffic converts, open a goal and break <b>What brings</b> it down by Channel.',
  // AI 的诚实边界（系统设计 site-reports §18 第 5 条「文档照实写」），原在 #channels，2026-12-08 原样搬来
  'docs.traffic.ai.limits':
    '<b>AI</b> counts people who clicked a link in an AI assistant’s answer. When the assistant’s app drops the referrer and adds no UTM tag, the visit counts as Direct. AI crawlers that fetch your pages are not AI visits: most don’t run the script, so they never reach your reports, and the few that do are listed by name under Crawlers on Traffic quality.',

  // ---- #campaigns（长尾 utm parameters channels report，设计稿 12 Campaigns / Paid clicks）----
  // 2026-12-08 H2 带上 utm parameters（原标题没有这个词）；UTM 工具页的 H2 问的是各场景怎么填，两页问法不同
  'docs.traffic.campaigns.title': 'How do UTM parameters show up in the report?',
  'docs.traffic.campaigns.p1':
    'Tag your links with <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code>, and the <b>Campaigns</b> card on <b>Sources</b> shows them under three tabs: Campaign, Source and Medium. This link, for example, is counted under the Email channel:',
  // 设计稿 T1：用「UTM builder」锚文本链到工具页
  'docs.traffic.campaigns.builder': 'To tag a link and see which channel it lands in before you share it, use the free <link>UTM builder</link>.',
  'docs.traffic.campaigns.session':
    'Tags are read from the first event of the visit, so moving to another page doesn’t change its campaign. When someone comes back with a different source, medium or campaign, a new session starts, and each click is credited to its own campaign.',
  // 中性地说「带点击 ID 的访问、按网络、多少是真人」，不说「你付费的点击」
  'docs.traffic.campaigns.paid':
    '<b>Paid clicks</b> lists visits that arrived with an ad click ID in the address, such as <code>gclid</code>, grouped by ad network: ad clicks (bots included), how many were human, how many weren’t, and the human share.',

  // ---- #pages（设计稿 11 Pages）----
  'docs.traffic.pages.title': 'Which pages do people enter and leave on?',
  'docs.traffic.pages.p1':
    'The <b>Pages</b> report answers it: <b>Entry pages</b> lists where visits start, with entries and bounce, and <b>Exit pages</b> where they end, with exits and exit rate. Above them, <b>All pages</b> shows every page with these columns:',
  'docs.traffic.pages.headColumn': 'COLUMN',
  'docs.traffic.pages.headMeans': 'WHAT IT MEANS',
  // All pages 各列的口径（`modules/report` 的页面查询）；列名作表内行 key，须唯一
  'docs.traffic.pages.col.visitors': 'Visitors',
  'docs.traffic.pages.col.visitors.text': 'Distinct human browsers that viewed the page.',
  'docs.traffic.pages.col.views': 'Views',
  'docs.traffic.pages.col.views.text': 'Human pageviews of the page.',
  'docs.traffic.pages.col.visible': 'Visible time',
  'docs.traffic.pages.col.visible.text':
    'Average time per view that the tab was actually on screen. A page left in a background tab doesn’t add up.',
  'docs.traffic.pages.col.bounce': 'Bounce',
  'docs.traffic.pages.col.bounce.text': 'Visits that entered on this page and had exactly one human pageview, divided by entries.',
  'docs.traffic.pages.col.exit': 'Exit',
  'docs.traffic.pages.col.exit.text': 'Visits that ended on this page, divided by views.',
  // 细节 2026-12-08 搬去 #outbound，这里留一句指过去
  'docs.traffic.pages.outbound': '<b>Outbound links</b> lists clicks on links to other sites; see <link>outbound link clicks</link> below.',

  // ---- #outbound（2026-12-08，长尾 track outbound link clicks，§4.1，这篇独占；按钮点击文档换个问法答一句、链过来）----
  // 事实：`packages/sdk/src/tracker.ts` 只认 http(s)、主机名不同就算；11.4 Outbound links 只算真人
  'docs.traffic.outbound.title': 'How do I track outbound link clicks?',
  'docs.traffic.outbound.p1':
    'You don’t need to: the script records a click on any link to another site, and the <b>Pages</b> report lists them under <b>Outbound links</b>, with clicks, human visitors and the page most of them came from.',
  'docs.traffic.outbound.p2':
    'Only web links count (not <code>mailto:</code> or <code>tel:</code>), and another host counts even on your own domain: from example.com, a link to app.example.com is outbound.',
  'docs.traffic.outbound.p3': 'To count one particular link as a conversion, give it its own event and make that a goal: see <link>how to track button clicks</link>.',

  // ---- #audience（设计稿 13 Audience）：位置来自 Cloudflare 边缘、不存 IP；屏宽分档与看板一致 ----
  'docs.traffic.audience.title': 'Where are your visitors and what do they use?',
  'docs.traffic.audience.p1': 'The <b>Audience</b> report shows it, counted in human visitors:',
  'docs.traffic.audience.location':
    '<b>Location</b>, with Country, Region and City tabs and a human share per row. It comes from Cloudflare’s network as the visit passes through; the IP address is not stored.',
  'docs.traffic.audience.devices':
    '<b>Devices</b>: a phone when the screen is narrower than 768 px, a tablet when narrower than 1024 px, otherwise a desktop. Without a screen width, the user agent decides.',
  'docs.traffic.audience.browser': '<b>Browser</b> and <b>System</b>, by name, without versions.',
  'docs.traffic.audience.languages': '<b>Languages</b>: the browser’s main language, so en-US and en-GB both count as en.',
  'docs.traffic.audience.screens':
    '<b>Screen widths</b> in six bands: under 400, 400–767, 768–1023, 1024–1439, 1440–1919 and 1920 px or wider.',

  // ---- #verdicts（设计稿 14 Traffic quality）：只作定义，「识别 / 排除机器人流量」是首页与安装指南的词 ----
  'docs.traffic.quality.title': 'What do clean, suspect, bot and crawler mean?',
  // 只说「给每个 pageview 一个判定」：不写 as it arrives，也不写之后会改判（理由见 `QualitySection` 的注释）
  'docs.traffic.quality.p1':
    'They are the four verdicts {brand} gives each pageview, and only clean is counted in your numbers. A visit is human if it has at least one clean pageview; visitors are distinct browsers.',
  'docs.traffic.quality.headVerdict': 'VERDICT',
  'docs.traffic.quality.headMeans': 'WHAT IT MEANS',
  'docs.traffic.verdict.clean': 'Looks like a person. This is the only verdict counted in your numbers.',
  'docs.traffic.verdict.suspect': 'Shows some bot signals, but not enough to be sure. Not counted, shown on Traffic quality.',
  'docs.traffic.verdict.bot': 'Automated traffic, such as scripts and headless browsers. Not counted, shown on Traffic quality with the reasons.',
  'docs.traffic.verdict.crawler': 'A known crawler that names itself, such as a search engine. Not counted, listed by name and operator.',
  'docs.traffic.quality.links':
    'The home page explains <home>how bot detection works</home>. To add one more trap of your own, see the <honeypot>honeypot link</honeypot> in the install guide. To check whether a user agent is a known crawler, paste it into the <crawlers>crawler user agent checker</crawlers>.',
  'docs.traffic.quality.report':
    'The <b>Traffic quality</b> report is the one place that counts pageviews of every verdict. It opens with a verdict bar, tiles and a daily chart of the not-human share, with unusual days marked. Below it:',
  // 异常日规则取自 `UnusualDayRule`，与看板 14.2 的脚注同一说法
  'docs.traffic.quality.unusual':
    '<b>Unusual days</b>: a day is unusual when its not-human share is at least twice the period’s median, at least 5 percentage points above it, and the day had 50 pageviews or more. Each row shows the not-human share, the usual (median) share, the top reason and the top network, with details for up to 7 days.',
  'docs.traffic.quality.share': '<b>Human share by</b> Source, Page and Country, sorted by not-human pageviews.',
  'docs.traffic.quality.rest':
    '<b>Where the rest comes from</b>: Crawlers by name and operator; Why flagged, by signal and what it means, with the signals that always mean a bot marked (one visit can trip several); and Networks, by organisation and ASN, with data centers marked.',

  // ---- #live（设计稿 W4 Last 30 minutes）：15 秒刷新、不受周期与筛选影响 ----
  'docs.traffic.live.title': 'Who is on the site right now?',
  'docs.traffic.live.p1':
    'The <b>Last 30 minutes</b> card at the top of a site’s <b>Overview</b> shows it: how many human visitors were on the site in that window, plus how many visitors were not human. Per-minute bars sit next to two short lists, <b>Reading now</b> (each person’s latest page, top 4) and <b>Came from</b> (their channels).',
  'docs.traffic.live.p2':
    'When nobody is there, the card says <b>Nobody right now</b> and when the last human visit was. It ignores the period and filters, refreshes every 15 seconds while the tab is visible, and a new visit shows up within about a minute.',

  // ---- #filters（设计稿 W3 ReportHeader）：不是每张表的行都能点，列出例外 ----
  'docs.traffic.filters.title': 'Do filters carry across reports?',
  'docs.traffic.filters.p1':
    'Yes. Filters and the period live in the page address, so they stay on as you move between this site’s reports, and <link>Goals</link> follow them too.',
  'docs.traffic.filters.period': 'The period is the last 7, 30 or 90 days, counted in UTC days and including today.',
  'docs.traffic.filters.rows':
    'Click a row in most tables (channels, referring sites, campaigns, pages, locations, devices and the like) to filter every report by it. Rows in Outbound links, Unusual days, Crawlers, Why flagged and Networks don’t filter. Filters match exactly and combine with AND, up to 10 at a time; remove one with its ✕.',
  'docs.traffic.filters.change': 'Only <b>Channels</b> has a CHANGE column, comparing with the previous period of the same length.',
  'docs.traffic.filters.top':
    'Each table shows its top 20 rows. Rows with fewer than 30 human visitors are tagged FEW VISITS, and rows where less than half the traffic is human are tagged MOSTLY NOT HUMAN.',
};
