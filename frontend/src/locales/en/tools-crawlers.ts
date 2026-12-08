/**
 * 免费工具页 T4 `/crawler-user-agents` 的文案（`pages/ToolCrawlerAgents`，设计稿 `ToolCrawlerAgents` / `CrawlerCheckCard`，版本
 * `1796634678-b5fd`，画板里的文案就是上线文案；选词存档 `docs/seo/2026-12-07-tool-pages-serp.md` §3）。
 *
 * 不在这里的字：爬虫名与运营方（core `CrawlerCatalog`，经 wasm 快照）、判定关键词（core `CrawlerMatcher`）、判定名 Crawler / Bot / Suspect
 * （`common.verdict.*`，不翻译）、示例 User-Agent（代码值，原样）、工具页共用的字（`tools.common.*`）。
 * 产品事实里的数字（名录 27 个、关键词 6 个）一律走参数（`{count}` 等），从快照里数，不写死。
 *
 * 与设计稿的出入（都在对应 key 上方注明）：关键词个数写数字（设计稿「six」）；检查器的加载中 / 加载失败两句是新加的（设计稿没有这两个状态）；
 * 问答里列关键词用 `formatList`（英文多一个牛津逗号）。
 */
export default {
  // ---- head（`ToolCrawlerAgentsSeo`）----
  // 47 字符
  'tools.crawlers.seo.title': 'Crawler User Agent List & Bot Checker — {brand}',
  'tools.crawlers.seo.h1': 'Crawler user agent list and checker',
  // 154 字符（{count} = 27）
  'tools.crawlers.seo.description':
    'Paste a user agent to see if it is a known crawler such as Googlebot or GPTBot, browse the {count} names {brand} knows, and see which bots analytics can’t see.',
  // WebApplication 的 name（设计稿文件头：“Uvmeter crawler user agent checker”）
  'tools.crawlers.seo.appName': '{brand} crawler user agent checker',

  // ---- 首屏两句（GEO：这页给你什么、怎么做到）。{others} = 名录总数 − 点名的 3 个 ----
  'tools.crawlers.intro.lead':
    'Paste a user agent string into this bot checker to see whether {brand} treats it as a crawler and, if it knows the name, which one — Googlebot, GPTBot, ClaudeBot and {others} others. Below is the full list of crawler names {brand} recognizes, and an honest note on which bots an analytics script can see at all: most AI crawlers never run it.',

  // ---- 检查器（`CrawlerCheckCard`）左栏 ----
  'tools.crawlers.card.label': 'Crawler user agent checker',
  'tools.crawlers.card.field': 'User agent',
  'tools.crawlers.card.help': 'The text after “User-Agent:” in a request or a server log line.',
  // 设计稿 T4e：粘贴时带了请求头的字段名
  'tools.crawlers.card.headerRemoved': 'Removed “User-Agent:” from the start; checking the rest.',
  'tools.crawlers.card.useMine': 'Use my browser’s user agent',
  'tools.crawlers.card.picks': 'Try:',
  'tools.crawlers.card.picksGroup': 'Try an example user agent',

  // ---- 检查器右栏 ----
  'tools.crawlers.result.kicker': 'Result',
  'tools.crawlers.result.waiting':
    'Paste a user agent, or use your browser’s. You’ll see whether {brand} treats it as a crawler, which one, and what happens to the visit.',
  // 设计稿没有：wasm 还在下载（通常一闪而过）与下载失败
  'tools.crawlers.result.loading': 'Loading the checker…',
  'tools.crawlers.result.failed': 'Couldn’t load the checker. Reload the page to try again.',
  // 胶囊：`{verdict}` 是判定名 Crawler（不译），`{name}` 是爬虫名
  'tools.crawlers.verdict.named': '{verdict} · {name}',
  'tools.crawlers.verdict.none': 'Not a crawler by name',
  // 胶囊旁那句：认得出名字时是「运营方 · 类别」
  'tools.crawlers.who.named': '{operator} · {category}',
  'tools.crawlers.who.unnamed': 'Not one of the {count} names {brand} knows. It contains “{needle}”.',
  'tools.crawlers.who.script': 'It looks like a browser driven by a script, but doesn’t say it’s a crawler.',
  'tools.crawlers.who.browser': 'Nothing in it says “bot”, “spider” or “crawl”.',
  'tools.crawlers.match.named': 'Matched “{needle}” (case doesn’t matter)',
  'tools.crawlers.match.keyword': 'Matched “{needle}”',
  'tools.crawlers.match.none': 'User agent',
  'tools.crawlers.in.kicker': 'In {brand}',
  'tools.crawlers.in.crawler':
    'If it runs the {brand} script, the visit is marked Crawler and left out of every number you see, and out of what you pay for.',
  'tools.crawlers.in.named':
    'It’s listed by name under Traffic quality › Where the rest comes from › Crawlers (the five busiest crawlers get their own row; the rest are in Other crawlers).',
  'tools.crawlers.in.unnamed': 'It’s counted under Traffic quality › Crawlers as Other crawlers.',
  'tools.crawlers.in.script':
    '{brand} judges this visit by other signals, such as a browser that says a script controls it. Those usually make it Bot, listed under Traffic quality › Why flagged.',
  'tools.crawlers.in.browser':
    '{brand} judges the visit by other signals — headers, network, screen, how the page was used — and counts it as human only when they add up. A pasted string can’t show those, so this checker doesn’t guess.',
  // 设计稿 T4a：AI 类别的爬虫。标题之后紧接正文（正文以空格开头）
  'tools.crawlers.ai.title': 'You may never see this one.',
  'tools.crawlers.ai.text':
    ' Most AI crawlers fetch the page without running its JavaScript, so they never load the {brand} script and don’t reach your reports at all. Your server or CDN logs are where they show up.',
  'tools.crawlers.result.copy': 'Copy result',
  'tools.crawlers.result.copied': 'Result copied',
  // 复制进剪贴板的那段字：判定 · 那句说明 · 判定的那段 User-Agent
  'tools.crawlers.result.copyText': '{verdict} — {who}\nUser agent: {userAgent}',
  // 判定在浏览器里跑 core 编成的 wasm，什么都不发出去，所以能说「Checked in your browser」
  'tools.crawlers.result.note': 'Checked in your browser. Free, no sign-up.',
  'tools.crawlers.result.ip':
    'This reads the text only. Anyone can copy a crawler’s user agent, so it can’t tell a real Googlebot from a fake one — that takes the visitor’s IP address, which this page doesn’t see.',

  // ---- 类别（core `CrawlerCategory`）：单数用在检查器那句里，复数 + 说明是名录表各组的标题 ----
  'tools.crawlers.category.search_engine': 'Search engine',
  'tools.crawlers.category.ai': 'AI',
  'tools.crawlers.category.seo_tool': 'SEO tool',
  'tools.crawlers.category.link_preview': 'Link preview',
  // 链接预览类的运营方（core 名录写成「Meta link previews」，品牌原样、后半句经这里译；`ToolCrawlerAgentsContent.operator`，第 2 期）
  'tools.crawlers.operator.linkPreview': '{brand} link previews',
  'tools.crawlers.category.other': 'Other',
  'tools.crawlers.group.search_engine': 'Search engines',
  'tools.crawlers.group.search_engine.note': 'many render pages, so they can run the script',
  'tools.crawlers.group.ai': 'AI crawlers',
  'tools.crawlers.group.ai.note': 'most don’t run JavaScript',
  'tools.crawlers.group.seo_tool': 'SEO tools',
  'tools.crawlers.group.seo_tool.note': 'crawl for backlink and ranking data',
  'tools.crawlers.group.link_preview': 'Link previews',
  'tools.crawlers.group.link_preview.note': 'fetch a page when someone shares its link',
  // 现有名录里没有这一组（设计稿也没画）；core 以后加了归不进前四类的名字才出现
  'tools.crawlers.group.other': 'Other crawlers',
  'tools.crawlers.group.other.note': 'named, but none of the above',

  // ---- 「How does Uvmeter decide…」（设计稿 `#how`）。设计稿写「one of six pieces of text」；个数来自 core，写成数字 ----
  'tools.crawlers.how.title': 'How does {brand} decide a user agent is a crawler?',
  'tools.crawlers.how.text':
    'A visit is a crawler when its user agent contains one of {count} pieces of text, in any upper or lower case. Crawlers that play fair say what they are, so this catches nearly all of them; it is checked before anything else.',
  'tools.crawlers.how.apart':
    'Crawler visits are kept apart from bots: a search engine reading your pages isn’t an attack, and mixing the two would make the bot numbers look worse than they are. Neither is counted as a visitor, and neither counts toward your plan.',
  'tools.crawlers.how.kicker': 'A crawler if the user agent contains',
  'tools.crawlers.how.name':
    'Then, for its name, {brand} looks the user agent up in the list below and takes the first match. A crawler that isn’t on the list is still a crawler; it’s shown as Other crawlers.',

  // ---- 名录（设计稿 `#list`）：每组一张真 <table>，进 `.md` ----
  'tools.crawlers.list.title': 'Which crawlers does {brand} know by name?',
  'tools.crawlers.list.text':
    'These {count}. “Look for” is the text {brand} finds in the user agent; version numbers and the rest of the string don’t matter.',
  'tools.crawlers.list.colName': 'NAME',
  'tools.crawlers.list.colOperator': 'RUN BY',
  'tools.crawlers.list.colNeedle': 'LOOK FOR',

  // ---- 诚实边界（设计稿 `#boundary`，「爬虫页写明不执行脚本的爬虫不进报表」）----
  'tools.crawlers.boundary.title': 'Will I see AI crawlers like GPTBot in {brand}?',
  'tools.crawlers.boundary.text':
    'Mostly not. {brand} counts a visit when the page’s JavaScript runs and sends it, and most AI crawlers fetch the page without running JavaScript. They read your content, but they never load the script, so there is nothing for {brand} — or any analytics script — to count.',
  'tools.crawlers.boundary.sees': '{brand} sees and sets apart',
  'tools.crawlers.boundary.sees.crawlers':
    'Crawlers that run the page’s JavaScript and say what they are — search engines that render pages, for example. They’re marked Crawler, by name when {brand} knows it.',
  'tools.crawlers.boundary.sees.bots':
    'Bots that run the script but hide what they are. They’re caught by other signals and marked Bot or Suspect, without a name, with the reason under Why flagged.',
  'tools.crawlers.boundary.misses': '{brand} doesn’t see',
  'tools.crawlers.boundary.misses.noJs':
    'Anything that doesn’t run JavaScript: most AI crawlers, SEO tools that only download HTML, scripts like <code>curl</code> or <code>python-requests</code>.',
  'tools.crawlers.boundary.misses.files': 'Requests for files, images or APIs that don’t load a page with the script on it.',
  'tools.crawlers.boundary.logs':
    'To see every request, AI crawlers included, look at your server or CDN logs. They don’t affect your {brand} numbers either way.',

  // ---- 五个示例（设计稿 CASES）：一节一个 H2 问法 · 一段 · 「In Uvmeter:」胶囊 + 理由 · 示例 User-Agent · 「Check this user agent ↑」----
  'tools.crawlers.case.in': 'In {brand}:',
  'tools.crawlers.case.uaKicker': 'User agent · example, versions change',
  'tools.crawlers.case.try': 'Check this user agent ↑',
  'tools.crawlers.case.reasonNamed': 'Left out of every number; listed by name when it runs the script.',
  // 示例 User-Agent 上方的小标题：爬虫名（不译）+ 括号里的运营方
  'tools.crawlers.case.uaGptbot': 'GPTBot (OpenAI)',
  'tools.crawlers.case.uaClaudebot': 'ClaudeBot (Anthropic)',
  'tools.crawlers.case.uaPerplexitybot': 'PerplexityBot',
  'tools.crawlers.case.uaAhrefsbot': 'AhrefsBot',
  'tools.crawlers.case.uaSlackbot': 'Slackbot',
  'tools.crawlers.case.uaFacebook': 'facebookexternalhit (Meta)',
  'tools.crawlers.case.googlebot.h2': 'What is Googlebot’s user agent?',
  'tools.crawlers.case.googlebot.lead':
    'Googlebot uses a short form and, more often today, a long form that looks like a recent Chrome with “Googlebot” in it. Both contain googlebot, so {brand} names both. Google also runs other crawlers, such as AdsBot-Google, with their own names.',
  'tools.crawlers.case.googlebot.short': 'Googlebot, short form',
  'tools.crawlers.case.googlebot.smartphone': 'Googlebot, smartphone',
  'tools.crawlers.case.ai.h2': 'What are the user agents of AI crawlers like GPTBot and ClaudeBot?',
  'tools.crawlers.case.ai.lead':
    'AI crawler user agents name the company’s bot: the GPTBot user agent, for example, contains “GPTBot” and a link to openai.com/gptbot. AI companies crawl the web to train models and to answer questions with fresh pages, so {brand} would mark them Crawler — but most never run your page’s JavaScript, so you will rarely see them in {brand} at all.',
  'tools.crawlers.case.ai.verdict': 'rarely seen',
  'tools.crawlers.case.ai.reason': 'Named if it runs the script; most don’t.',
  'tools.crawlers.case.seo.h2': 'Why do SEO tools like AhrefsBot visit my site?',
  'tools.crawlers.case.seo.lead':
    'SEO tools crawl the web to build their backlink and ranking data, so they visit sites whether or not you use them. They can be busy, which is one reason raw pageview counts run high.',
  'tools.crawlers.case.previews.h2': 'Why do link previews count as crawlers?',
  'tools.crawlers.case.previews.lead':
    'When someone pastes your link into Slack, X, Facebook or Discord, the app fetches the page to show a title and picture. That fetch isn’t a person reading — the person comes later, if they click — so it is a crawler, not a visitor.',
  'tools.crawlers.case.previews.verdict': 'link preview',
  'tools.crawlers.case.previews.reason': 'The preview is left out; the click that follows is a normal visit.',
  'tools.crawlers.case.disguised.h2': 'What if a bot pretends to be a browser?',
  'tools.crawlers.case.disguised.lead':
    'Then its user agent says nothing, and this checker can’t tell — it says “not a crawler by name”. {brand} doesn’t rely on the name for these: it looks at signals a script finds hard to fake, such as missing browser headers, a data-center network or a browser that reports it is automated.',
  // `{bot}` / `{suspect}` 是判定名（不译）
  'tools.crawlers.case.disguised.verdict': '{bot} or {suspect}',
  'tools.crawlers.case.disguised.reason': 'Judged by signals, without a name; the reason is under Why flagged.',
  'tools.crawlers.case.disguised.ua': 'A script-driven Chrome',

  // ---- 「Where do I see crawlers in Uvmeter?」（设计稿 `#where`，W5 三步，截图 `scripts/docs-shots/shot-pages/crawler-user-agents.ts`）----
  'tools.crawlers.where.title': 'Where do I see crawlers in {brand}?',
  'tools.crawlers.where.text':
    'In your site’s <b>Traffic quality</b> report: how much of your traffic is human, which crawlers came by name, and why the bots were caught.',
  'tools.crawlers.where.more': 'More in <link>how to read the traffic quality report</link>.',
  'tools.crawlers.where.stepsLabel': 'How to see crawlers in {brand}',
  'tools.crawlers.where.verdicts.text':
    'In the sidebar, under <b>ANALYTICS</b>, open <b>Traffic quality</b>. The bar at the top splits every pageview into human, suspect, bot and crawler.',
  'tools.crawlers.where.verdicts.strip': 'Traffic quality · verdicts',
  'tools.crawlers.where.verdicts.alt':
    'The Traffic quality report of a sample site. A bar splits pageviews into human, suspect, bot and crawler, with each share and a line per day below.',
  'tools.crawlers.where.verdicts.caption': 'Sample data. Only the human part is in your other reports and counts toward your plan.',
  'tools.crawlers.where.crawlers.text':
    'Scroll to <b>Where the rest comes from</b> and pick <b>Crawlers</b>: each crawler by name, who runs it and its pageviews.',
  'tools.crawlers.where.crawlers.strip': 'Where the rest comes from · Crawlers',
  // 设计稿的 alt 写了样张的数（Googlebot 90 · Bingbot 40）；截图是真实控制台 + 随机演示数据，数会变，所以不写数
  'tools.crawlers.where.crawlers.alt':
    'The Crawlers tab of a sample site: Googlebot, Bingbot, Applebot and AhrefsBot, each with who runs it, its pageviews and its share of crawler pageviews.',
  'tools.crawlers.where.crawlers.caption': 'The five busiest crawlers get a row each; the rest are in <bc>Other crawlers</bc>.',
  'tools.crawlers.where.reasons.text':
    'Switch to <b>Why flagged</b> for the bots that didn’t say what they are, and the signal that gave each one away.',
  'tools.crawlers.where.reasons.strip': 'Where the rest comes from · Why flagged',
  'tools.crawlers.where.reasons.alt':
    'The Why flagged tab of a sample site: each signal that caught a bot or suspect visit, what it means and how many pageviews it fired on.',
  'tools.crawlers.where.reasons.caption': 'A bot posing as a browser ends up here, not under Crawlers. One pageview can have several signals.',

  // ---- 本页问答（FAQPage 只标这一页的这四条）----
  'tools.crawlers.faq.title': 'Questions about crawlers and bots',
  'tools.crawlers.faq.bot.q': 'Is every user agent with “bot” in it left out?',
  // `{needles}` 是 core 的关键词，用 `formatList`（disjunction）连起来
  'tools.crawlers.faq.bot.a':
    'Yes. Any user agent containing {needles} is a crawler in {brand}, whether or not it’s on the list of names. It is left out of your numbers and listed under Traffic quality.',
  'tools.crawlers.faq.plan.q': 'Do crawlers count toward my plan?',
  'tools.crawlers.faq.plan.a':
    'No. Only human pageviews count. Crawler, bot and suspect pageviews are shown in Traffic quality but aren’t part of your usage.',
  'tools.crawlers.faq.robots.q': 'Does blocking crawlers in robots.txt change my {brand} numbers?',
  'tools.crawlers.faq.robots.a':
    'No — crawlers are already left out of them. robots.txt asks crawlers not to fetch some pages; the ones that play fair follow it, which you’d see as fewer crawler pageviews in Traffic quality and in your server logs.',
  'tools.crawlers.faq.verify.q': 'Can a user agent prove a visit is really Googlebot?',
  'tools.crawlers.faq.verify.a':
    'No. Anyone can copy a user agent. Search engines publish ways to check a crawler’s IP address; this page only reads the text, and {brand} treats anything that says it is a crawler as one.',

  // ---- Related 三张卡（锚文本带对方的主词）----
  'tools.crawlers.related.traffic.title': 'Read the traffic sources and quality reports',
  'tools.crawlers.related.traffic.text': 'Human, suspect, bot and crawler, and what each signal means.',
  'tools.crawlers.related.install.title': 'Add the analytics script and the hidden link',
  'tools.crawlers.related.install.text': 'The script tag, plus a link people can’t see that catches bots that follow everything.',
  'tools.crawlers.related.home.title': 'Website analytics with bot detection',
  'tools.crawlers.related.home.text': 'What {brand} is: human-only numbers, goals, funnels and retention.',

  // ---- 收尾 ----
  'tools.crawlers.closing.title': 'Numbers with the crawlers and bots taken out',
  'tools.crawlers.closing.text': '{brand} counts only human visitors and shows you what it left out. Free up to {pageviews} human pageviews a month.',
};
