/**
 * 站点看板与报表 11–14 的文案（`pages/SiteDashboard`、`pages/SiteReport`、报表用的组件），以及控制台报表共用的标签：
 * 筛选胶囊与维度值（`core/report/report-labels.ts`）、涨跌与上一周期（`core/report/period-change.ts`）、信号（`core/stats/signal.ts`）。
 */
export default {
  // ---- 与上一个等长周期比（`PeriodChange`，15.1 / 16.1）----
  'report.period.new': 'New',
  'report.period.noChange': 'No change',
  'report.period.before': 'the period before',
  // 同月的一段日子（`PeriodChange.span`）：`{first}` 是 `Nov 22`，`{day}` 是最后一天的日号
  'report.period.sameMonth': '{first}–{day}',

  // ---- 筛选胶囊（`ReportLabels.chip`，设计稿各表的 `filter` 文案）：`{value}` 是值的显示名 ----
  'report.chip.channel': 'Channel is {value}',
  'report.chip.source': 'Source is {value}',
  'report.chip.utm_source': 'UTM source is {value}',
  'report.chip.utm_medium': 'UTM medium is {value}',
  'report.chip.utm_campaign': 'Campaign is {value}',
  'report.chip.ad_network': 'Ad network is {value}',
  'report.chip.landing_page': 'Entry page is {value}',
  'report.chip.exit_page': 'Exit page is {value}',
  'report.chip.country': 'Country is {value}',
  'report.chip.region': 'Region is {value}',
  'report.chip.city': 'City is {value}',
  'report.chip.device': 'Device is {value}',
  'report.chip.browser': 'Browser is {value}',
  'report.chip.os': 'System is {value}',
  'report.chip.lang': 'Language is {value}',
  'report.chip.screen': 'Screen width is {value}',
  'report.chip.page': 'Page is {value}',
  // 不认识的维度（地址被手改）：维度键原样
  'report.chip.other': '{dimension} is {value}',

  // ---- 屏宽档（后端 `ScreenBucket::ALL`）与设备 ----
  'report.screen.lt400': 'under 400 px',
  'report.screen.400-767': '400–767 px',
  'report.screen.768-1023': '768–1023 px',
  'report.screen.1024-1439': '1024–1439 px',
  'report.screen.1440-1919': '1440–1919 px',
  'report.screen.ge1920': '1920 px and up',
  'report.device.phone': 'Phone',
  'report.device.tablet': 'Tablet',
  'report.device.desktop': 'Desktop',

  // ---- 信号（`SignalMeta`，设计稿 04 · Traffic quality · Why flagged）：键是后端 `BotFlags` 位名的小写 ----
  'report.signal.webdriver': 'Automated browser',
  'report.signal.webdriver.help': 'The browser reported it is driven by a script (WebDriver).',
  'report.signal.automation_globals': 'Automation leftovers',
  'report.signal.automation_globals.help': 'Traces that headless tools leave in the page.',
  'report.signal.honeypot': 'Clicked the hidden link',
  'report.signal.honeypot.help': 'Followed a link people can’t see.',
  'report.signal.sec_fetch_missing': 'Missing browser headers',
  'report.signal.sec_fetch_missing.help': 'No Sec-Fetch headers. Every real browser sends them.',
  'report.signal.datacenter_asn': 'Data-center network',
  'report.signal.datacenter_asn.help': 'Came from a cloud or hosting provider, not a home or mobile connection.',
  'report.signal.device_mismatch': 'Screen doesn’t add up',
  'report.signal.device_mismatch.help': 'Screen size or touch support doesn’t match the device it claims to be.',
  'report.signal.ua_client_hints_mismatch': 'Browser story doesn’t match',
  'report.signal.ua_client_hints_mismatch.help': 'The user agent and the browser’s client hints disagree.',
  'report.signal.timezone_mismatch': 'Time zone doesn’t match',
  'report.signal.timezone_mismatch.help': 'The browser’s time zone is far from where the connection comes from.',
  'report.signal.no_interaction_no_leave': 'Never touched the page',
  'report.signal.no_interaction_no_leave.help': 'No scroll, click or key, and never left the page normally.',
  'report.signal.software_webgl': 'No real graphics card',
  'report.signal.software_webgl.help': 'Graphics drawn in software, as on servers and headless browsers.',
  'report.signal.mechanical_timing': 'Machine-like timing',
  'report.signal.mechanical_timing.help': 'Visits spaced too evenly to be a person.',
  'report.signal.blocklist_cluster': 'Known bad cluster',
  'report.signal.blocklist_cluster.help': 'Part of a group of visits already caught elsewhere.',
  'report.signal.android_no_motion': 'Phone that never moves',
  'report.signal.android_no_motion.help': 'An Android phone with no motion sensor readings at all.',
  'report.signal.motion_static': 'Perfectly still device',
  'report.signal.motion_static.help': 'Motion sensors report no movement, as in an emulator.',

  // ---- 周期切换（04 看板与 W3 报表页头共用，7 / 30 / 90 天）----
  'report.periodPicker.label': 'Period',
  'report.periodPicker.days': '{days} days',

  // ---- W3 报表页头（`components/ReportHeader`）----
  'report.header.filters': 'FILTERS',
  'report.header.removeFilter': 'Remove filter {label}',
  // 筛选在地址里、在本站各报表之间保留；没有筛选时提示「点表格的行来筛选」（设计稿的「+ Filter」没画打开什么，所以不放按钮）
  'report.header.hint.kept': 'Kept across this site’s reports · days in UTC',
  'report.header.hint.click': 'Click any row in a table to filter by it · days in UTC',

  // ---- 报表表格（`components/ReportTable`）----
  'report.table.filterRow': '{title} · click to filter',
  'report.table.filterThis': 'Click to filter by this',
  // 标签格后面的小标（设计稿：真人占比 < 50% / 真人访客 < 30）
  'report.table.tag.mostlyNotHuman': 'MOSTLY NOT HUMAN',
  'report.table.tag.fewVisits': 'FEW VISITS',
  // `delta` 列：上一周期为 0、这一周期有数
  'report.table.delta.new': 'new',

  // ---- 判定条 + 四格（`components/VerdictSummary`，04 与 14.1 共用）----
  'report.verdictSummary.item': '{name} {percent}',

  // ---- Top 列表（`components/TopList`，04）----
  'report.topList.head': 'VISITORS · VIEWS',
  'report.topList.empty': 'Nothing in this period.',

  // ---- 每天的浏览量（`components/TrendChart`，04）：数字都是已格式化的字符串 ----
  'report.trend.title': 'Pageviews per day',
  'report.trend.legend.human': 'Human',
  'report.trend.legend.notHuman': 'Not human (suspect, bot, crawler)',
  'report.trend.legend.unusual': 'Unusual day',
  'report.trend.chart': 'Pageviews per day over the last {days} days: {human} human and {excluded} not human.',
  'report.trend.bar': '{date}: {human} human, {excluded} not human',
  'report.trend.bar.unusual': '{date}: {human} human, {excluded} not human, unusual day',
  'report.trend.tip.human': 'Human {count}',
  'report.trend.tip.notHuman': 'Not human {count}',
  'report.trend.tip.unusual': 'Unusual day · see Traffic quality',

  // ---- 04 站点看板（`pages/SiteDashboard`）----
  'report.dashboard.domains': '{domains} · days in UTC',
  'report.dashboard.loadFailed': 'Couldn’t load the numbers',
  // 04b 还没有数据：三条自查 + 嵌入代码。`{head}` 是字面的 `<head>`（作参数传：写进消息会被当成富文本标签）
  'report.dashboard.empty.kicker': 'Waiting for the first visit',
  'report.dashboard.empty.title': 'No pageviews yet',
  'report.dashboard.empty.text':
    'Once the code is on your pages, visits show up here within a minute. If nothing arrives after you’ve loaded a page yourself, check these:',
  'report.dashboard.empty.check.head': 'The script tag is inside {head} on the page you opened.',
  'report.dashboard.empty.check.domain': 'The page’s domain is in this site’s domain list.',
  'report.dashboard.empty.check.blocker': 'An ad blocker on your browser isn’t blocking it.',
  'report.dashboard.empty.settings': 'Edit domains or copy the code',
  // 指标卡（04 · tiles）：口径除「Not human」外只算 clean
  'report.dashboard.tile.visitors': 'Visitors',
  'report.dashboard.tile.visitors.note': 'Unique, humans only',
  'report.dashboard.tile.pageviews': 'Pageviews',
  'report.dashboard.tile.pageviews.note': 'Humans only',
  'report.dashboard.tile.sessions': 'Sessions',
  'report.dashboard.tile.sessions.note': '30 min of inactivity ends one',
  'report.dashboard.tile.duration': 'Avg. time on page',
  'report.dashboard.tile.duration.note': 'Time the tab was visible',
  'report.dashboard.tile.notHuman': 'Not human',
  'report.dashboard.tile.notHuman.note': '{percent} of all pageviews',
  'report.dashboard.topPages': 'Top pages',
  'report.dashboard.topPages.head': 'PAGE',
  'report.dashboard.sources': 'Sources',
  'report.dashboard.sources.head': 'SOURCE',
  'report.dashboard.sources.foot': 'UTM source wins over the referring site. (direct) = no referrer, or a link from your own pages.',
  // 04 的流量质量（2026-12-04 收短）：一句非真人占比，带上一周期（上一周期一条浏览都没有时不写括号，04f）
  'report.dashboard.quality.title': 'Traffic quality',
  'report.dashboard.quality.sub': 'All pageviews in the period, by verdict',
  'report.dashboard.quality.notHuman': '{percent} of pageviews were not human.',
  'report.dashboard.quality.notHumanBefore': '{percent} of pageviews were not human ({previous} the period before).',
  'report.dashboard.quality.allHuman': 'Every pageview in this period was human.',
  'report.dashboard.quality.more': 'Where it comes from, in Traffic quality →',

  // ---- W4 最近 30 分钟（`pages/SiteDashboard/LiveCard`）----
  'report.live.label': 'Last 30 minutes',
  'report.live.title': 'LAST 30 MINUTES',
  'report.live.failed': 'Couldn’t load the last 30 minutes. It retries every 15 seconds on its own.',
  'report.live.humanVisitors': 'human visitors',
  // `{count}` 是已格式化的人数
  'report.live.excluded': 'plus {count} not human (bots, suspect, crawlers)',
  'report.live.noBotsEither': 'and no bots either',
  'report.live.noBots': 'and no bots',
  'report.live.nobody': 'Nobody right now',
  // W4a：`{ago}` 是「2 hours ago」，`{time}` 是「7:41 pm UTC」
  'report.live.lastSeen':
    'The last human visit was {ago} ({time}). This card fills in as soon as someone arrives — usually within a minute of their first page.',
  'report.live.neverSeen':
    'No human visit has arrived yet. This card fills in as soon as someone arrives — usually within a minute of their first page.',
  'report.live.chart': 'Human visitors per minute over the last 30 minutes, up to {max}.',
  'report.live.bar.thisMinute': 'This minute',
  'report.live.bar.minutesAgo': '{minutes} min ago',
  'report.live.bar': '{when}: {count, plural, one {# human visitor} other {# human visitors}}',
  // 最后一根是还没走完的这一分钟
  'report.live.bar.soFar': '{when}: {count, plural, one {# human visitor} other {# human visitors}} (so far)',
  'report.live.axis.start': '30 min ago',
  'report.live.axis.now': 'now',
  'report.live.readingNow': 'READING NOW',
  'report.live.cameFrom': 'CAME FROM',
  'report.live.foot': 'Visitors with a human pageview in the last 30 minutes. Not affected by the period · updates every 15 seconds',
  'report.live.foot.updated':
    'Visitors with a human pageview in the last 30 minutes. Not affected by the period · updates every 15 seconds · updated {time}',

  // ---- 报表页 11–14 的外框（`pages/SiteReport/index.tsx`）----
  'report.page.loadFailed': 'Couldn’t load {page}',
  'report.page.empty.kicker': 'No data yet',
  'report.page.empty.title': 'No visits in this period',
  'report.page.empty.text': 'No visit has arrived in the last {days} days. Once the code is on your pages, new visits show up within a minute.',
  'report.page.empty.settings': 'Check the embed code',
  // 11d 筛选没匹配：`{filters}` 是一串胶囊文字，两两之间用 `report.page.noMatch.and` 连起来（筛选之间是 AND）
  'report.page.noMatch.title': 'No human visits match {filters}',
  'report.page.noMatch.and': '{left} and {right}',
  'report.page.noMatch.text': 'Filters combine with AND. Remove one to widen the view.',
  'report.page.noMatch.clear': 'Clear filters',
  // 一个 view 没有行时的通用说法（设计稿 12a / 12b / 14b 以外的表）
  'report.card.empty.title': 'Nothing in this period',
  'report.card.empty.text': 'No human visits fell into this table in the period.',
  'report.card.exampleCopied': 'Example link copied',

  // ---- 14.1 Verdicts（`pages/SiteReport/VerdictsCard`）：`<amber>` 是琥珀色的圆点 ----
  'report.verdicts.legend': 'NOT-HUMAN SHARE PER DAY · <amber>●</amber> UNUSUAL DAY',
  'report.verdicts.chart': 'Not-human share per day, {days} days, highest {max}%.',
  'report.verdicts.chart.unusual': 'Not-human share per day, {days} days, highest {max}%, {unusual} unusual.',
  'report.verdicts.bar': '{date}: {percent} not human',
  'report.verdicts.bar.unusual': '{date}: {percent} not human (unusual)',

  // ---- 报表的表头（`pages/SiteReport/report-sections.ts`，设计稿 AnalyticsReport 的列；等宽大写标签）----
  'report.head.page': 'PAGE',
  'report.head.visitors': 'VISITORS',
  'report.head.views': 'VIEWS',
  'report.head.visibleTime': 'VISIBLE TIME',
  'report.head.bounce': 'BOUNCE',
  'report.head.exit': 'EXIT',
  'report.head.entries': 'ENTRIES',
  'report.head.exits': 'EXITS',
  'report.head.exitRate': 'EXIT RATE',
  'report.head.link': 'LINK',
  'report.head.clicks': 'CLICKS',
  'report.head.mostlyFrom': 'MOSTLY FROM',
  'report.head.channel': 'CHANNEL',
  'report.head.share': 'SHARE',
  'report.head.change': 'CHANGE',
  'report.head.humanShare': 'HUMAN SHARE',
  'report.head.site': 'SITE',
  'report.head.campaign': 'CAMPAIGN',
  'report.head.utmSource': 'UTM SOURCE',
  'report.head.utmMedium': 'UTM MEDIUM',
  'report.head.adNetwork': 'AD NETWORK',
  'report.head.adClicks': 'AD CLICKS',
  'report.head.human': 'HUMAN',
  'report.head.notHuman': 'NOT HUMAN',
  'report.head.country': 'COUNTRY',
  'report.head.region': 'REGION',
  'report.head.city': 'CITY',
  'report.head.device': 'DEVICE',
  'report.head.browser': 'BROWSER',
  'report.head.system': 'SYSTEM',
  'report.head.language': 'LANGUAGE',
  'report.head.width': 'WIDTH',
  'report.head.source': 'SOURCE',
  'report.head.day': 'DAY',
  'report.head.usual': 'USUAL',
  'report.head.topReason': 'TOP REASON',
  'report.head.topNetwork': 'TOP NETWORK',
  'report.head.crawler': 'CRAWLER',
  'report.head.who': 'WHO',
  'report.head.pageviews': 'PAGEVIEWS',
  'report.head.signal': 'SIGNAL',
  'report.head.meaning': 'MEANING',
  'report.head.network': 'NETWORK',
  'report.head.asn': 'ASN',
  'report.head.type': 'TYPE',
  // 14.4 Pages 的两色条列（2026-12-08）
  'report.head.botCrawler': 'BOT / CRAWLER',

  // ---- 区块里的 tab ----
  'report.view.all': 'All',
  'report.view.campaign': 'Campaign',
  'report.view.source': 'Source',
  'report.view.medium': 'Medium',
  'report.view.country': 'Country',
  'report.view.region': 'Region',
  'report.view.city': 'City',
  'report.view.browser': 'Browser',
  'report.view.system': 'System',
  'report.view.page': 'Page',
  'report.view.crawlers': 'Crawlers',
  'report.view.reasons': 'Why flagged',
  'report.view.networks': 'Networks',
  'report.view.pages': 'Pages',

  // ---- 表格里的值 ----
  'report.value.unknown': 'Unknown',
  // 14.3 按来源：没有来源的访问
  'report.value.direct': '(direct)',
  'report.value.otherCrawlers': 'Other crawlers',
  'report.value.crawlerOperatorUnknown': 'unrecognised or smaller',
  // 14.4 Why flagged：硬信号（单凭它就判 bot）
  'report.value.alwaysBot': '{signal} · always bot',
  'report.value.otherNetworks': 'Other networks',
  'report.value.unknownNetwork': 'Unknown network',
  'report.value.dataCenter': 'Data center',
  // 14.4 Pages：名次之外并成的一行
  'report.value.otherPages': 'Other pages',

  // ---- 11 Pages ----
  'report.pages.all': 'All pages',
  // `{shown}` / `{total}` 是原样的整数（不加千分位，与抽语言包之前一致）
  'report.pages.all.foot':
    '{shown} of {total} pages. Visible time: how long the tab was in front, per view. Bounce: visits that entered here and saw only this page. Exit: views that ended the visit.',
  'report.pages.entry': 'Entry pages',
  'report.pages.entry.foot': 'The first page of each visit: where people get their first impression.',
  'report.pages.exit': 'Exit pages',
  'report.pages.exit.foot': 'The last page of each visit. A thank-you page with a high exit rate is fine; a pricing page isn’t.',
  'report.pages.outbound': 'Outbound links',
  'report.pages.outbound.foot': 'Links to other sites that visitors clicked. Collected automatically, nothing to add to your pages.',

  // ---- 12 Sources ----
  'report.sources.channels': 'Channels',
  // AI 渠道（2026-12-07，系统设计 site-reports §18；设计稿 AnalyticsReport 12.1 同日的底注）：渠道判定只在 uvmeter-core 的
  // `ChannelClassifier`，前端不枚举渠道，这里只解释 AI 怎么认出来，以及 AI 爬虫不执行脚本、本来就不在报表里（§18 第 5 条）。
  // 设计稿底注没有「Change: …」那句，这里保留：CHANGE 列只在这张表有，说明它比的是什么仍有用。
  // 设计稿写「AI crawlers don’t run the script, so they’re never here」：「never」太满——`CrawlerCatalog` 认得 GPTBot 等，
  // 个别执行了脚本的会以爬虫身份进 14 的 Crawlers（不算访客、不进这张表），所以改成「多数不执行、执行了的算爬虫」
  'report.sources.channels.foot':
    'Search, Social, Email, Paid and AI are worked out from the referrer, UTM tags and ad click ids; AI = links clicked in AI assistants (ChatGPT, Perplexity, Gemini…), known by their address or the utm_source they add. AI crawlers aren’t here: most don’t run the script, and those that do are listed as crawlers in Traffic quality. Direct = no referrer. Change: against the same number of days just before. Human share = human visitors ÷ all visitors from that channel.',
  'report.sources.referrers': 'Referring sites',
  'report.sources.referrers.foot': 'Open a site to see the exact pages that linked here (it becomes a filter; then look at Pages).',
  'report.sources.campaigns': 'Campaigns',
  'report.sources.campaigns.foot': 'From utm_campaign.',
  'report.sources.utmSource.foot': 'From utm_source.',
  'report.sources.utmMedium.foot': 'From utm_medium.',
  // 12a：还没有带 UTM 的访问
  'report.sources.campaigns.empty.title': 'No campaigns yet',
  'report.sources.campaigns.empty.text':
    'Add UTM tags to the links you share (newsletter, social posts, ads) to see each one here. Links without tags still show under Channels and Referring sites.',
  'report.sources.paid': 'Paid clicks',
  // fbclid 不在这里：Facebook 给自然分享的链接也加它，单看它会把自然流量记成广告（系统设计 §5，2026-12-04）
  'report.sources.paid.foot':
    'Recognised by the click id the ad network adds to the link (gclid, msclkid, ttclid): no setup. A paid click from a bot is money spent on nobody; your ad network’s invalid-click report is where to ask for it back.',
  // 12b
  'report.sources.paid.empty.title': 'No ad clicks in this period',
  'report.sources.paid.empty.text':
    'Clicks from Google Ads, Microsoft Ads and TikTok Ads show here by themselves: they’re recognised by the click id the network adds to the link. Nothing to set up.',

  // ---- 13 Audience ----
  'report.audience.location': 'Location',
  'report.audience.country.foot': 'From Cloudflare’s location of the visit; no IP is stored.',
  'report.audience.region.foot': 'Region as Cloudflare reports it (state, province, nation).',
  'report.audience.city.foot': 'Cities with fewer than 30 human visitors are marked FEW VISITS.',
  'report.audience.devices': 'Devices',
  'report.audience.devices.foot': 'From the screen width: under 768 px phone, under 1024 px tablet, else desktop.',
  'report.audience.browsers': 'Browsers & systems',
  'report.audience.userAgent.foot': 'From the browser’s user agent, read when the visit arrives.',
  'report.audience.languages': 'Languages',
  'report.audience.languages.foot': 'The browser’s preferred language, not the country.',
  'report.audience.screens': 'Screen widths',
  'report.audience.screens.foot': 'CSS pixels, for layout decisions: what to test first.',

  // ---- 14 Traffic quality ----
  'report.quality.verdicts': 'Verdicts',
  // 14b：这段时间一条都没被判为非真人
  'report.quality.clean.title': 'Nothing flagged in this period',
  'report.quality.clean.text': 'Every pageview passed the checks. If you run ads, this is the number to keep an eye on.',
  'report.quality.unusual': 'Unusual days',
  'report.quality.unusual.foot':
    'A day is unusual when its not-human share is at least twice the median day, 5 points above it, and it had 50 pageviews or more (the amber dots in the chart above).',
  'report.quality.unusual.empty.title': 'No unusual days',
  'report.quality.unusual.empty.text': 'No day in this period stood out from the others.',
  'report.quality.humanShare': 'Human share by',
  'report.quality.bySource.foot': 'Pageviews, by the site the visit came from. Sorted by not-human pageviews.',
  'report.quality.byPage.foot': 'Pageviews. Pages that draw form spam or scrapers show up first.',
  'report.quality.byCountry.foot': 'Pageviews.',
  'report.quality.rest': 'Where the rest comes from',
  // 2026-12-08 加最后一句：点一行看它抓了哪些页（14d）
  'report.quality.crawlers.foot':
    'Self-declared crawlers, by name. Bots that hide their name are under Why flagged. Click a crawler to see the pages it loaded.',
  'report.quality.crawlers.empty.title': 'No crawlers in this period',
  // 2026-12-08 设计稿 OPEN 23 按建议：原来写「visited」，可没执行脚本的爬虫完全可能来过，所以改成「ran the script」
  'report.quality.crawlers.empty.text': 'No search engine or other self-declared crawler ran the script.',
  'report.quality.reasons.foot': 'Bot and suspect pageviews. One visit can fire several signals, so the rows add up to more than the total.',
  'report.quality.networks.foot': 'Who runs the network the bot and suspect visits came from, as Cloudflare sees it.',
  // ---- 14.4 Pages（2026-12-08 用户「可以看下 bot 爬取的页面有哪些」，设计稿 14.4 Pages / 14c / 14d 的文案）----
  'report.quality.pages.foot': 'Bot and crawler pageviews, by page. Suspect isn’t counted here: it may be a person.',
  // 按一个爬虫筛选后的脚注：`{name}` 是爬虫名
  'report.quality.pages.footOne':
    'Pages {name} loaded in this period, as pageviews. The chip narrows this card only; the period and filters above still apply.',
  // 诚实边界（蓝色信息图标，用户要求写在卡片上、要短）
  'report.quality.pages.honest':
    'Only bots and crawlers that ran the script show up here. Most crawlers, AI ones like GPTBot included, don’t run scripts, so this isn’t every fetch: your server logs have the rest.',
  'report.quality.pages.chip': 'Crawler is {name}',
  'report.quality.pages.chipNote': 'This card only · not a site-wide filter',
  'report.quality.pages.chipClear': 'Clear the crawler filter ({name})',
  // Crawlers 一行的悬停提示
  'report.quality.pages.pick': '{name} — see the pages it loaded (this card only)',
  // 14c：「ran the script」而不是「visited」，没执行脚本的爬虫完全可能来过
  'report.quality.pages.empty.title': 'No bot or crawler ran the script in this period',
  'report.quality.pages.empty.text':
    'Bots and crawlers that run the script show up here with the pages they loaded. Most crawlers don’t run scripts, so they never appear here: your server logs have those.',
  // 设计稿没画这一态（胶囊只从有浏览的行点出来；换了周期 / 筛选或手改地址才会空），照 14c 的口气补的
  'report.quality.pages.emptyOne.title': '{name} didn’t run the script in this period',
  'report.quality.pages.emptyOne.text': 'Change the period or filters, or clear the crawler filter to see every bot and crawler.',
};
