# 英文首页主词 + 长尾词（工具内页 / 文档页）· SERP 调研（内部）· 2026-12-07

- **日期**：2026-12-07（所有搜索、自动补全、Trends 都在当天取）。
- **目的**：①英文首页从 AdSense invalid traffic protection（能力仍是 SOON）改定位为「web analytics + conversion analysis」，定主词、title / H1 / description 方向；
  ②找能给新站带来访问的英文长尾，逐个映射到承接页（首页次词 / 已有五篇文档 / 新工具内页 / 新文档页），给 `docs/design/2026-12-07-i18n-zh.md` §4b 的「工具内页」一期定词。
- **用户原话**（2026-12-07）：「英文首页也改成「web analytics + conversion analysis」，但是看下哪些 SEO 长尾词可以给我们带来一定的访问量」。
  此前定的打法（照 meme）：首页只打主词；每个长尾词一张真能用的工具内页（根目录 `/<slug>`，一页一个意图，正文以这页独有内容为主，含 3–5 个「在 Uvmeter 里怎么配」的真实场景例子和操作截图）；文档页也承接长尾。
- **方法**：
  1. WebSearch（美国出口、Google 索引，standard 约 40 次 + extended 1 次）看第一页的**标题、地址与页面类型**；拿到的是索引结果列表，不是 Google 结果页原样，排序只作近似。
  2. Google 自动补全（`suggestqueries.google.com`，`hl=en&gl=us`，无登录）：看一个说法有没有人在搜、用户怎么接着打。
  3. Google Trends（美国、过去 12 个月、网页搜索）：每组 4 个词 + 固定锚词 `utm builder` 一起查，取 12 个月均值，换算成「锚词的几倍」，跨组可比。
  4. 唯一拿到的**绝对量**：Semrush 公开的 utmbuilder.net 概览页（美国库、2026 年 10 月）：`utm builder` 12,100 / 月、`utm generator` 2,900 / 月、`utm maker` 1,900、`utm code generator` 1,000、`utm creator` 880。
     用它把 Trends 倍数折成**量级**；校验：Trends 里 `utm generator` = 锚词的 0.4 倍 → 折算约 4,800，Semrush 写 2,900，误差约 1.7 倍，所以下文只给量级档、不给精确数。
- ⚠ **声明：流量全部是估计**，依据写在每一行；Trends 只看美国、对低量词常显示 0（不等于没人搜）；没有证据的写「未知」，没有编数字。
- 公开页不点名竞品；下面出现的厂商名只供内部判断「谁在排」。参考项目的名字与域名不出现在任何公开页。

## 0. 前提与发现

- **产品事实（读代码核过，2026-12-07）**
  - 渠道归类 `uvmeter-core/src/classify/channel.rs`：Paid → Email → Social → Search → Referral → Direct，按访问第一条事件；`utm_medium` 认 `cpc/ppc/paid/paid_social/display/affiliate…`（Paid）、
    `email/newsletter`（Email）、`social/sm…`（Social）、`organic`（Search）；`gclid/msclkid/ttclid` 直接算 Paid，`fbclid` 单独不算。**纯规则、在 core 里、能编 wasm** → UTM 生成器可在页面里本地跑同一份规则，显示「Uvmeter 会把这条链接归到哪个渠道」。
  - **AI 来源**：`perplexity.ai` 在搜索表里（→ Search）；`chatgpt.com` 不在任何表里（→ Referral）。**没有单独的 AI 渠道。**
  - 爬虫：`CrawlerMatcher`（`bot/spider/crawl/slurp/facebookexternalhit/mediapartners-google` 子串）决定算不算爬虫；`CrawlerCatalog` 叫得出 27 个名字（搜索引擎 10、AI 7：OAI-SearchBot、GPTBot、ClaudeBot、PerplexityBot、Bytespider、Amazonbot、CCBot；SEO 工具 4；链接预览 6）。
    都是小写子串匹配、在 core 里 → 「粘贴 User-Agent 看是不是爬虫、是哪家」可在页面本地跑。
  - ⚠ **采集靠页面脚本**：不执行 JavaScript 的爬虫（大多数 AI 爬虫，见 §2.3 的 WordPress 插件与 Cloudflare 文档说法）根本到不了 Uvmeter。爬虫页**不能**写「看到所有访问你网站的 AI 爬虫」，只能写「执行了页面脚本的爬虫会被认出并排除」。
  - 转化：目标（事件 / 页面，收入）、漏斗 2–8 步（一次访问内 / 7 天内）、周同期群留存、`uvmeter.track` 带 `revenue` 与去重 `key`、自动外链点击 `outbound_click`。转化率 = 转化的真人访客 ÷ 真人访客。
- **线上 `llms.txt` 与产品不一致**：第二条仍写「Self-hosted: runs on your own Cloudflare account and PostgreSQL database」（2026-12-07 抓取 https://uvmeter.ai/llms.txt）。不做自托管是 2026-12-03 的决定；改首页时一并改掉（本存档不改代码，只记）。
- **第一页的形态**：头部词（website analytics / web analytics tools）全是大站榜单；**计算器、UTM 生成器、UA 检查器类词，第一页大量是小工具站与 SaaS 的免费工具页**（新站最有机会的形态）；「how to track X」类是 GA 帮助 + 中小厂文档（Simple Analytics、Swetrix、Piwik PRO 能进）；「bot traffic」类是安全大厂词条（难）。

## 1. 英文首页主词

| 候选词 | 第一页（类型 · 谁在排） | 流量信号（依据） | 能排上 | 判断 |
| --- | --- | --- | --- | --- |
| `website analytics` / `website analytics tool` | 榜单为主：Shopify、VWO、UXCam、Contentsquare、Databox、Wix、US Chamber、PostHog、Matomo 博客 | **高**：Trends `website analytics` ≈ 锚词 20 倍、`web analytics` ≈ 10 倍；`website analytics tool` ≈ 0.6 倍 | 否（大站榜单占满） | 只放 title / H1 里当实词，不指望排 |
| **`web analytics and conversion tracking`** | 混合：Wikipedia「Conversion tracking」、IBM / Kentico / Joomla 文档、Amplitude、O'Reilly 章节、Google Ads 帮助；extended 再看：growthnatives、vemetric（小厂「7 Best Conversion Tracking Tools」）、clickpatrol、thedesque、fullstory、glassbox | **低–中**：精确长串 Trends 为 0；但**两个种子都在自动补全里补出这句**（`web analytics and`→`web analytics and conversion tracking`；`website analytics and conversion`→同上）；`conversion tracking` ≈ 7 倍锚词（多为广告平台意图） | **有机会**：没有单一大品牌落地页占位，小厂博客能进 | **推荐主词**：贴近用户的「web analytics + conversion」，且是人会打的原话 |
| `conversion analysis` / `conversion analytics tool for websites` | HubSpot「28 CRO tools」、Mixpanel 指南、Similarweb、VWO、Contentsquare、Crazy Egg 产品页 | Trends `conversion analysis` ≈ 12 倍，但补全混着 chemistry / Roth conversion，**意图杂** | 否 | 用户的说法放进首段 / H2，不作 title 主词 |
| `privacy-friendly web analytics` | Cloudflare 博客、consentmanager、Matomo 指南 ×2、Piwik PRO、Pirsch 与 Plausible 落地页、GitHub awesome 列表、Ghostery | **低**：补全出现 `privacy friendly web analytics`；Trends `privacy focused analytics` ≈ 0.02 倍、`privacy friendly analytics` 0 | 难（成熟品牌落地页） | **次词 / 修饰语**；我们写 cookie，不能连带 cookieless / no consent banner（`2026-12-03-docs-pricing-serp.md` §0） |
| `website analytics with bot detection` / `web analytics without bot traffic` | Shopify 帮助与博客、Microsoft Clarity 博客、Cloudflare Bot Analytics、Fathom / PostHog / Swetrix 文档、Rybbit 功能页、GA「Known bot-traffic exclusion」 | **低**：补全无；Trends 0 | 中：中小厂功能页能进 | **差异点次词**（功能区 H2 + FAQ），与现首页次词一致 |
| `bot-free web analytics` | WordPress 插件「DevDome Analytics – Real Traffic Without Bot Noise」、Cloudflare 词条、Fathom 文档、Rybbit 功能页、Ahrefs Web Analytics | **未知 / 极低**：补全无（`bot free analytics` 只补出 instagram bot）；Trends 无 | — | 不作搜索词，只作文案说法 |

**推荐**（待用户定）：

- 主词 **web analytics and conversion tracking**；次词 privacy-friendly web analytics、website analytics with bot detection；用户的「conversion analysis」写进首段。
- `<title>`（≤ 60）首选：**Web Analytics & Conversion Tracking Without Bots — Uvmeter**（58 字符）
  备选：Bot-Filtered Web Analytics and Conversion Tracking — Uvmeter（60）· Website Analytics and Conversion Tracking — Uvmeter（51，最稳、无差异点）
- H1：**Web analytics and conversion tracking that count only humans**
- description 方向（≤ 160）：一句说清「看流量来源、页面、访客 + 目标 / 收入 / 漏斗 / 留存，每次浏览判 clean / suspect / bot / crawler、只算真人；一段 script；每月 1 万真人浏览免费」。
  例：*See where visitors come from and which ones convert. Goals, revenue, funnels and retention, with every pageview checked for bots. Free up to 10k human pageviews.*（≈ 155）
- 首段（GEO）两句：Uvmeter 是什么（web analytics + conversion tracking，只算真人）+ 怎么做到（一段 script、边缘判定、目标 / 漏斗在控制台里建）。
- 首页 H2 承接（不另开页）：How do I track conversions and revenue? · How do funnels show where visitors drop off? · How are bots kept out of my numbers? · What does privacy-friendly mean here?（写清写 cookie）· AdSense ad guard（**SOON**，下移成一节）。
- FAQPage 只留产品问答（与 `/pricing` 的计费问答不重叠）。

## 2. 长尾词（按意图分组）

列说明：**信号** = 量级档（高：≥ 锚词 1 倍，约万级 / 月；中：0.1–1 倍，约千级；低：< 0.1 倍或 Trends 为 0 但补全里有，约百级或更少；未知：都没有）。倍数一律是「Trends 美国 12 个月均值 ÷ 同组 `utm builder`」。
**排上**：第一页有没有小站 / 工具页 / 中小厂文档。**贴合**：能否只用已上线能力做出真有用的页。

### 2.1 转化率与漏斗

| 词 | 第一页（类型 · 谁在排） | 信号（依据） | 排上 | 贴合 | 承接页 |
| --- | --- | --- | --- | --- | --- |
| `conversion rate calculator` | **30+ 个工具页**：Upwork、Search Engine Land、Omni、Elementor、Zoho、Omnisend、Yotpo、GIGAcalculator、WebFX、Rows、Userjot、Upflip、Keywords Everywhere、Mailmodo、Plerdy、Usermaven、codenonline.github.io… | **高**：≈ 1.24 倍锚词；补全 10 个变体（ecommerce / marketing / sales / percentage…） | 中：大小站混排，**个人站（gauravtiwari.org、codenonline.github.io）也在**，但很挤 | 高（转化率口径与 15 Goals 一致，只算真人） | **新工具页** `/conversion-rate-calculator` |
| `conversion rate formula` / `how to calculate conversion rate` | Shopify ×4、OptinMonster、Wix、CXL、Invesp、AppSumo、WallStreetPrep | 高：formula ≈ 1.5 倍；how to calculate ≈ 0.42 倍；补全末尾有 `what is the formula for conversion rate` | 难（大博客） | 高 | 上面工具页的 H2（公式 + 「访客还是会话作分母」），不另开 |
| `funnel conversion rate` / `conversion funnel calculator` / `drop off rate calculator` | Elementor「Sales Funnel Calculator」、Taskade、portermetrics、calculate.co.nz「Conversion Funnel Calculator」、upgrowth.in、videowise、Amplitude 模板、Close / Databox / VWO / WebFX 博客 | **中**：`funnel conversion rate` ≈ 0.53–0.55 倍（两组一致）；`funnel calculator` ≈ 0.26 倍；补全 `drop off rate calculator` | **好**：多个小工具站（calculate.co.nz、portermetrics、upgrowth）在第一页 | **很高**（16 Funnels：每步人数、流失、整体转化；一次访问内 / 7 天内） | **新工具页** `/conversion-funnel-calculator` |
| `ecommerce conversion funnel` | BigCommerce ×3、Mouseflow、Metrilo、Adobe、Mailerlite、Yotpo、ConvertCart、Crazy Egg、Semrush、Bloomreach | 低：补全有（含 benchmarks / analysis）；Trends 0 | 中（中型 SaaS 博客） | 高（`/products/*` → `add_to_cart` → `/checkout` → `purchase` 带 revenue + key） | 漏斗计算器的场景 H2 + `/docs/set-up-conversion-funnel` 补例子 |
| `saas signup funnel` | Userpilot ×3、UserGuiding、Custify、SaaSFrame、Supademo、PayPro、involve.me | 低：补全**无**；Trends 未取 | 中 | 高（`/pricing` → `signup_started` → `/welcome`，7 天内） | 漏斗计算器场景 H2（不单独做） |
| `lead generation funnel` / form funnel | GA4 帮助「report on your lead generation form」、HubSpot KB ×10 | 未知 | 难（GA + HubSpot） | 高 | 漏斗计算器场景 H2 |
| `funnel analysis examples` | Amplitude ×2、Userpilot ×2、Wikipedia、Contentsquare、Statsig、VWO、Hotjar、CleverTap、Whatfix、Metabase | 低：补全有；Trends 0（`funnel analysis` ≈ 1.67 倍是头部词） | 否（大品牌） | 高 | 不作主词；漏斗计算器 H2「Funnel examples you can copy」顺带 |
| `sales funnel calculator` | Elementor 等 | 低：≈ 0.02 倍 | 中 | **低**（B2B 线索→成交，不是网站漏斗） | 不做 |

### 2.2 事件、目标与收入

| 词 | 第一页 | 信号 | 排上 | 贴合 | 承接页 |
| --- | --- | --- | --- | --- | --- |
| `track button clicks` / `how to track button clicks on website` | Amplitude 程序化页 ×14（`/track/<框架>/button-click`）、Snowplow 博客、Piwik PRO 指南、Simple Analytics「Track a button click」、Elementor 帮助 | 低–中：≈ 0.08 倍；补全 10 个（全是 GA / GTM / WordPress 变体） | 中：Simple Analytics、Piwik PRO 这类中小厂指南能进 | 高（`uvmeter.track('cta_click')`，再设成目标） | **新文档页** `/docs/track-button-clicks`（与表单提交合一页，见下） |
| `track form submissions` (without tag manager) | Swetrix 博客「without tag manager」、Independent Analytics、WordPress 插件、Klaviyo / Omnisend 开发文档、HubSpot 社区 | 低：Trends 0；补全全是 GTM / GA4 变体 | **好**（小厂博客打头） | 高（`submit` 监听 → `uvmeter.track('form_submitted')`） | 并入 `/docs/track-button-clicks` 的 H2 |
| `track signups` | Simple Analytics ×2「track signups」、Discourse meta、Klaviyo 帮助、Piwik PRO、Swetrix 博客、Neil Patel | 低：补全部分出现；Trends `signup tracking` ≈ 0.2 倍（锚 16 那组） | **好**（中小厂指南占位） | 高 | 已有 `/docs/track-conversion-goals`（长尾 track signups and purchases as goals，不变） |
| `track revenue javascript` / purchase event | GA4 开发文档 ×5、Plausible「ecommerce revenue tracking」、Amplitude、Yottaa、Coveo | 低：`purchase event tracking` 0；`track revenue` ≈ 15 倍但意图是记账 / 财务 | 中（Plausible 文档进） | 高 | 已有 `/docs/track-conversion-goals`（revenue tracking custom events） |
| `custom event tracking` (javascript) | Klaviyo ×7、GA4 开发文档、Optimizely、Adobe AEM、Tinybird、Koko Analytics | 中低：≈ 0.13 倍；补全全是平台名变体（hubspot / meta / ga4 / matomo） | 难（各平台自家文档，搜的人多半在用那家） | 高 | 已有 `/docs/install-analytics-script`（#events 不变），不追 |
| `track outbound link clicks` | GA 帮助 ×3、Plausible 博客 / 文档、Swetrix 博客、SitePoint、Simo Ahava、Adobe | 低：Trends 0；补全只出 GA4 变体 | **好**（Plausible、Swetrix 进） | 高（`outbound_click` 自动记，不用代码；11 Pages 有外链点击表） | 已有 `/docs/traffic-sources-report` 加一个 H2（或 install 页），不开新页 |
| `revenue by traffic source` | Geckoboard、Shopify ×3、Justin Jackson、Neil Patel、Usermaven、count.co ×2、OptinMonster | 未知 | 中（小站 / 个人博客进） | 高（目标按来源，归因「转化那次 / 首次访问」） | 已有 `/docs/track-conversion-goals` 一个 H2 |
| `how to track conversions` | 补全全是 google ads / meta ads / GA4 | — | 否 | — | 不做（广告平台意图） |

### 2.3 机器人与爬虫

| 词 | 第一页 | 信号 | 排上 | 贴合 | 承接页 |
| --- | --- | --- | --- | --- | --- |
| `crawler user agent` / `crawler user agent list` | GitHub / PyPI / Packagist 的 `crawler-user-agents` 包 ×7、DataDome「Crawlers List」、Google「common crawlers」×3、SEJ「AI crawler user agents」、HUMAN 博客 | 中低：`crawler user agent` ≈ 0.14 倍；`crawler user agent list` 0；补全 10 个（list / json / github / google / chatgpt / openai / ai） | 中：**开发者资源 + 小目录站**为主 | 高（`CrawlerCatalog` 27 个名字、`CrawlerMatcher` 规则，可本地跑） | **新工具页** `/crawler-user-agents`（检查器 + 名录表） |
| `gptbot user agent` / `ai crawler user agents` | OpenAI 官方 bots 文档、DataDome、Search Engine Land、darkvisitors、knownagents、usehall、siteline、temso、chrisleverseo、ppc.land；AI 列表：SEJ ×3、Hostinger、HUMAN、Cloudflare 文档、Anagram、Momentic、technologychecker | 中：`gptbot` ≈ 0.75 倍（含品牌搜索）；`ai crawler user agents` ≈ 0.02 倍；`ai crawler` ≈ 3.5 倍（新闻向） | **好**：darkvisitors、knownagents 这类**小目录站逐个 bot 一页**也在第一页 | 中高（我们认 7 个 AI 爬虫；⚠ 不跑 JS 的看不到，必须写明） | `/crawler-user-agents` 的 H2（不按 bot 一页一页做程序化页，内容会太薄） |
| `user agent bot checker` / `is bot user agent` / `user agent parser online` | CleanTalk「Am I a bot」、Thunderbit UA checker、Inventive HQ、TestMu AI（浏览器本地）、Apify actor、isbot / CrawlerDetect 库、WhatIsMyBrowser API | 低：`user agent checker` ≈ 0.02 倍、`bot user agent` ≈ 0.27 倍；补全有 `user agent bot checker`、`user agent parser online` | **好**（全是小工具；搜索结果总结里写「没有一个通用的粘贴即判的网站」） | 高 | 同 `/crawler-user-agents`（首屏就是检查器） |
| `how to detect bot traffic` / `bot traffic in analytics` | Shopify ×3、Okta ×3、Cloudflare、Akamai、TechRepublic、HUMAN、Fastly、Imperva、Fingerprint；「real visitors from bots」：Kinsta、Clarity、Anura、Prerender | 中–高但泛：`bot traffic` ≈ 4 倍；`how to detect bot traffic` 0；补全大多带 ga4 / google analytics / cloudflare | **否**（安全大厂词条） | 中 | 不作工具页；首页 H2「How are bots kept out of my numbers?」承接 |
| `filter bot traffic` / `google analytics bot traffic` | Shopify 帮助、GA「Known bot-traffic exclusion」、HubSpot KB ×6、Databox、Amplitude 文档、Adobe | 低：≈ 0.02 倍；补全全带 ga4 | 中（中厂文档进），但意图是「在 GA 里怎么做」 | 低（要回答就得写 GA 的操作 = 点名竞品） | **不做** |
| `lanzhou` / China bot traffic in GA4 | Semafor、ground.news、botcrawl、stanventures、Shopify 社区、dev.to、pupuweb | Trends `lanzhou` ≈ 6 倍（含城市本身，意图杂） | 中（新闻 + 博客） | **低**：那批流量直接打到 GA 的上报口，不经过页面，Uvmeter 帮不了 GA 的数据 | **不做** |
| `track chatgpt referral traffic` / AI referral traffic | Semrush、Ahrefs ×4、Similarweb ×4、SEJ、Orbit Media、Practical Ecommerce、Seer、Swetrix 博客、Siteimprove | 中低：`ai referral traffic` ≈ 0.5 倍；`chatgpt traffic` ≈ 5.5 倍（含 ChatGPT 自身流量新闻，意图杂） | 中（Swetrix、Orbit Media 这类能进） | **中**：chatgpt.com 只在「来源网站」里作 Referral 出现，没有 AI 渠道 | **待定**（见 §4 OPEN 2） |

### 2.4 UTM

| 词 | 第一页 | 信号 | 排上 | 贴合 | 承接页 |
| --- | --- | --- | --- | --- | --- |
| `utm builder` | **全是工具页**：Hostinger 教程、Elementor、Zapier 模板、Yotpo、Funnel.io、Landingi、MiniWebtool（带 GA4 渠道预览）、cutt.ly、shadcn.io、RightBlogger、convertcase、TripleDart、calget、splitforms、moda、twominutereports | **高**：Semrush 美国 12,100 / 月（2026-10，utmbuilder.net 排第 2） | **好**：大量小工具站；utmbuilder.net 这种单页工具站排第 2 | **很高**：渠道规则在 core，可本地跑 → 差异点「显示 Uvmeter 会把这条链接算进哪个渠道」 | **新工具页** `/utm-builder` |
| `utm generator` / `utm link generator` / `utm code generator` / `campaign url builder` | 同上 | 中：Semrush `utm generator` 2,900、`utm code generator` 1,000；Trends `campaign url builder` ≈ 0.2 倍 | 好 | 很高 | 同 `/utm-builder`（title / 首段带 generator 同义词） |
| `utm parameters examples` / `utm parameters for email campaigns` / `… for facebook ads` | Wikipedia ×2、Adobe ×2、Shopify、大学 ×4、GitLab 手册、Hootsuite、SEJ、Crazy Egg「9 Real UTM Tracking Codes」、gaconnector | **高**：`utm parameters` ≈ 1.8 倍；补全：for meta ads / google ads / facebook ads / email campaigns / qr code / linkedin | 中难（大学、大品牌指南），但「示例」类有小站（gaconnector、koozai） | 很高 | `/utm-builder` 的 3–5 个场景 H2（邮件简报、社交帖、付费搜索、付费社交、合作方链接），**不另开**，避免与工具页互抢 |
| `utm tracking` | 大学 ×5、Shopify、Wikipedia、HubSpot、Hootsuite（`2026-12-07-docs-guides-serp.md`） | 高：≈ 1.4 倍 | 否 | — | 不追；`/docs/traffic-sources-report` 已有 utm parameters channels report |

### 2.5 留存

| 词 | 第一页 | 信号 | 排上 | 贴合 | 承接页 |
| --- | --- | --- | --- | --- | --- |
| `cohort retention` / `cohort retention analysis` (example) | Shopify ×3、Amplitude ×5、Datadog、Oracle | 高但头部：`cohort retention` ≈ 1.14 倍；`cohort analysis` ≈ 4.75 倍；`cohort retention analysis` 0；补全有 sql / excel / power bi / chart / table | **否**（大品牌） | 中（只有固定 8 周、周同期群） | 不做主词 |
| `how to read a cohort retention table` / `cohort retention chart` | Mixpanel ×3、cdp.com、UXCam 帮助、Userpilot、CleverTap、Paddle、Amplitude | 低：`cohort retention chart` 0；补全有 chart / table / heatmap | 中（UXCam 帮助、cdp.com 进） | 高（17 Retention 就是这张表） | 已有 `/docs/track-logged-in-users` 的 H2「How do I read the cohort retention report?」（不变） |
| `retention rate calculator` | Fullstory、Mixpanel、Braze、Amplitude ×4、Rows、Userpilot、Paddle、AppsFlyer | 低：Trends 0；补全混着 employees / hr | 中 | **低**（意图一半是员工留存） | **不做** |

## 3. 新工具页提案（照 §4b 门槛：首屏工具 + 3–5 个「在 Uvmeter 里怎么配」场景 + 结果怎么读 + 本页问答 + 链出 + 操作截图）

| 地址 | 主词 / 同义词 | 工具做什么 | 场景 H2（各配 Uvmeter 配法与截图） | 链出 |
| --- | --- | --- | --- | --- |
| `/utm-builder` | utm builder · utm generator · utm link generator · campaign url builder | 填地址 + source / medium / campaign（+ term / content）→ 生成链接、一键复制；**同时显示 Uvmeter 会把它归到哪个渠道**（core 渠道规则编 wasm 本地跑）；提示大小写、站内链接别打 UTM | 邮件简报（`utm_medium=email` → Email）· 社交帖（`social` → Social）· 付费搜索（`cpc` 或 gclid → Paid）· 付费社交（`paid_social` → Paid；只带 fbclid 不算 Paid）· 合作方 / 联盟链接（`affiliate` → Paid；不带 medium → Referral） | `/docs/traffic-sources-report`、控制台 12 Sources |
| `/conversion-rate-calculator` | conversion rate calculator · conversion rate formula · ecommerce conversion rate calculator | 输入访客与转化 → 转化率；可选收入 → 每访客收入；说明分母用访客还是会话 | 注册目标（事件 `signup`）· 购买目标带收入（`purchase` + `revenue` / `currency` + `key`）· 留资感谢页（页面目标 `/thank-you`）· 订阅简报（事件 `newsletter_signup`）· 为什么只算真人（bot 转化单列 Not counted） | `/docs/track-conversion-goals`、控制台 15 Goals |
| `/conversion-funnel-calculator` | funnel conversion rate · conversion funnel calculator · drop off rate calculator | 填 2–8 步人数 → 每步转化、流失人数 / 比例、整体转化；标出流失最大一步 | 电商下单 · SaaS 注册（7 天内）· 留资表单 · 内容订阅（四个即 §4b 表；数字标 SAMPLE） | `/docs/set-up-conversion-funnel`、控制台 16 Funnels |
| `/crawler-user-agents` | crawler user agent list · ai crawler user agents · gptbot user agent · user agent bot checker | 粘贴 User-Agent → 是否爬虫、是哪家（`CrawlerMatcher` + `CrawlerCatalog` 本地跑）；下方是 Uvmeter 认得出的爬虫名录（按搜索 / AI / SEO / 链接预览分组，来自代码，不手抄） | 搜索引擎爬虫（Googlebot）· AI 爬虫（GPTBot、ClaudeBot…，**写明不跑 JS 的到不了统计脚本**）· SEO 工具爬虫 · 聊天 / 社交链接预览 · UA 可被伪造：Uvmeter 还看哪些信号（判 bot 而非 crawler） | 首页「How are bots kept out」、`/docs/traffic-sources-report` 判定一节、控制台 14 Traffic quality |

- 计算器两张要不要合一：两个词第一页的页面类型不同（单一比例计算器 vs 多步漏斗计算器），**建议分开**；若只做一张，先做漏斗那张（贴合度最高、小站多）。见 §4 OPEN 1。
- 新文档页：`/docs/track-button-clicks`（主词 how to track button clicks；H2：表单提交、外链点击自动记、把点击设成目标）。分工：`/docs/install-analytics-script` 保留「track custom events javascript」与 API 参考，按钮 / 表单的场景只在新页。

## 4. 结论

### 4.1 先做的前 10 个（流量信号 × 能排上 × 贴合度）

| # | 词 | 承接页 | 信号 | 依据（一句） |
| --- | --- | --- | --- | --- |
| 1 | utm builder（+ utm generator） | 新工具页 `/utm-builder` | 高 | Semrush 美国 12,100 / 月 + 2,900；第一页全是小工具站；渠道预览是别家没有的 Uvmeter 口径 |
| 2 | funnel conversion rate / conversion funnel calculator | 新工具页 `/conversion-funnel-calculator` | 中 | Trends 两组都 ≈ 锚词 0.5 倍；calculate.co.nz、portermetrics、upgrowth 这类小站在第一页；就是 16 Funnels |
| 3 | conversion rate calculator | 新工具页 `/conversion-rate-calculator` | 高 | Trends ≈ 1.24 倍锚词、补全 10 个变体；第一页 30+ 工具页里有个人站，挤但能进 |
| 4 | utm parameters examples（for email / facebook ads / google ads） | `/utm-builder` 场景 H2 | 高 | `utm parameters` ≈ 1.8 倍；补全 6 个渠道变体，每个正好是一节场景 |
| 5 | crawler user agent list | 新工具页 `/crawler-user-agents` | 中低 | ≈ 0.14 倍、补全 10 个；第一页是 GitHub 包与目录站，没有「粘贴即判」的工具 |
| 6 | gptbot user agent / ai crawler user agents | `/crawler-user-agents` 的 H2 | 中 | `gptbot` ≈ 0.75 倍；darkvisitors、knownagents 这类小目录站在第一页 |
| 7 | web analytics and conversion tracking | 首页 `/` | 低–中 | 两个种子都补出这句；第一页没有大品牌落地页占位，vemetric 之类小厂能进 |
| 8 | conversion rate formula / how to calculate conversion rate | `/conversion-rate-calculator` 的 H2 | 高 | formula ≈ 1.5 倍；第一页是大博客，靠工具页顺带吃，不单独做 |
| 9 | how to track button clicks（+ form submissions） | 新文档页 `/docs/track-button-clicks` | 低–中 | ≈ 0.08 倍、补全 10 个；Simple Analytics、Swetrix、Piwik PRO 的指南进了第一页 |
| 10 | ecommerce conversion funnel（+ saas signup / lead form funnel） | 漏斗计算器场景 H2 + `/docs/set-up-conversion-funnel` 补例子 | 低 | 补全有、Trends 0；单个量小，但能给 #2 增加独有正文 |

顺手做（成本低、量小）：track outbound link clicks → `/docs/traffic-sources-report` 加 H2；revenue by traffic source → `/docs/track-conversion-goals` 加 H2；how to read a cohort retention table → 已在 `/docs/track-logged-in-users`。

### 4.2 明确不做

| 词 | 原因 |
| --- | --- |
| website analytics / web analytics tools（作主词） | Trends 最高，但第一页全是大站榜单，新站排不上；只作 title 实词 |
| how to detect bot traffic / bot traffic in analytics | 第一页是 Cloudflare、Akamai、Okta、Shopify、Imperva 词条；首页 H2 带一下即可 |
| filter bot traffic ga4 / google analytics bot traffic、how to track conversions without google analytics、privacy friendly google analytics alternative | 意图是「在 GA 里怎么做 / 换掉 GA」，回答必须点名竞品，违反公开页规则 |
| lanzhou / China bot traffic | 那批流量直接打 GA 上报口，不经过网页，Uvmeter 解决不了用户的问题；新闻向、会过时 |
| retention rate calculator、sales funnel calculator | 意图一半在员工留存 / B2B 销售漏斗，与产品不贴；Trends 近 0 |
| cookieless analytics 一类 | 我们写一方 cookie（`2026-12-03-docs-pricing-serp.md` §0），写了就是不实 |

### 4.3 决定（2026-12-07 用户「4 做，其他的按建议」）

1. 两个计算器**分开做**：`/conversion-rate-calculator` 与 `/conversion-funnel-calculator`。
2. **做 AI 渠道**：`ChannelClassifier` 加 `AI`（系统设计 `docs/design/2026-12-04-site-reports.md` §18），长尾「track chatgpt / AI referral traffic」由来源报表文档的新一节承接（是否单开一页，等功能上线后再看）。
3. 首页 title 用带「Without Bots」的：`Web Analytics & Conversion Tracking Without Bots — Uvmeter`；H1 `Web analytics and conversion tracking that count only humans`。
4. 爬虫识别页照实写「不执行页面脚本的爬虫（多数 AI 爬虫）不会出现在 Uvmeter 的报表里」。
5. `llms.txt` 的 Self-hosted 已在本地删掉（`frontend/scripts/prerender/llms-txt.ts`，并加了作废说法的构建检查），随下次 frontend 发版。

以下为原 OPEN，留作记录：

1. **两个计算器分开还是合一**：建议分开（第一页页面类型不同）；若只排一张，先做漏斗计算器。
2. **AI 来源要不要单列渠道**：「track chatgpt / AI referral traffic」有中等需求、第一页能进中小厂，但现在 chatgpt.com 记 Referral、perplexity.ai 记 Search。
   要做这个词得先改 `ChannelClassifier`（加 AI 渠道是 `t_visits.channel` 的契约变更，前后端同步）；不改的话只能在来源报表文档里写「在 Referral → 来源网站里找 chatgpt.com」，不建议为它开页。
3. **首页 title 选哪个**：首选带「Without Bots」（差异点），备选不带（51 字符、最稳）。
4. **爬虫页的诚实边界**：页面要明写「不执行页面脚本的爬虫（多数 AI 爬虫）不会出现在 Uvmeter 里」，这会让「看见 AI 爬虫」的卖点变弱；是否接受这个写法，或以后加服务端 / 边缘日志来源再做强一点。
5. **线上 `llms.txt` 仍写 Self-hosted**：随首页改版一起改（不在本存档范围）。
6. Trends 只看美国；英文站的印度、英国用户占比未知，量级可能偏低估。若要精确数，需要用户的 Google Ads 账号跑一次关键词规划师（本次没有）。

### 4.4 补查与定稿：`/docs/track-button-clicks`（2026-12-08）

用户 2026-12-08「把这些 seo 问题都优先解决」，#9 落地。§2.2 的第一页信息够用，只补查一次 `how to track button clicks on website`（WebSearch standard，美国出口）核对页面形态：
Amplitude 程序化页 ×13（`/track/<平台>/button-click`）、Piwik PRO 指南「How to track button clicks」、Elementor 帮助「Track the number of button clicks」、
Snowplow 博客、Google Ads 帮助、伊利诺伊大学分析指南。与 2026-12-07 一致：**指南 / 帮助文档型**，中小厂指南能进，我们的文档页同型。
第一页的共同点是「给按钮挂监听 → 发事件 → （可选）设成转化」，没有一家把「表单提交」与「外链自动记」放在同一页，合一页正好是差异。

定稿（设计稿 `DocsButtonClicks`，待用户确认）：

- title：**How to Track Button Clicks and Form Submissions — Uvmeter**（57 字符）
- H1：**Track button clicks and form submissions in Uvmeter**（与其余文档「动词 + 对象 + in Uvmeter」同构，品牌在 H1）
- description：*Send an event when someone clicks a button or submits a form, see outbound link clicks without code, and turn any click into a goal counted from humans only.*（≤ 160）
- 首句：*To track button clicks in Uvmeter, call `uvmeter.track` with an event name in the button’s click handler; form submissions work the same way from the form’s `submit` event.*
- H2：How do I track button clicks? · How do I track form submissions? · Are clicks on links to other sites tracked? · How do I turn a click into a conversion goal?（W5 三步，截图由 `docs:shots` 拍）· Why don’t I see my clicks?
- 分工：`track outbound link clicks` 的 H2 在 `/docs/traffic-sources-report`（§4.1 顺手做），本页只用不同问法答「会不会自动记」并链过去，避免两页抢同一个词；
  `track custom events javascript` 与 API 参考留在安装页。
- 来源：https://amplitude.com/track/button-click · https://help.piwik.pro/guides/analytics-for-advanced/how-to-track-button-clicks/ · https://elementor.com/help/track-the-number-of-button-clicks ·
  https://snowplow.io/blog/how-to-track-all-button-clicks-using-the-snowplow-javascript-tracker · https://support.google.com/adwords/answer/6331304 · https://publish.illinois.edu/analytics/start-here/button-click-patterns/

## 5. 来源（2026-12-07 查看）

**绝对量**：https://sv.semrush.com/website/utmbuilder.net/overview （Semrush 美国库，2026 年 10 月）

**Trends 原始倍数（同组 `utm builder` 的值在前）**：
- 21 → conversion rate calculator 26 · funnel analysis 35 · cohort retention 24 · crawler user agent 3
- 2 → web analytics 21 · website analytics 41 · privacy friendly analytics 0 · conversion tracking 14
- 5 → utm generator 2 · utm parameters 9 · google analytics bot traffic 0 · bot traffic 20
- 17 → funnel conversion rate 9 · ecommerce conversion funnel 0 · funnel analysis example 0 · conversion funnel 45
- 12 → how to calculate conversion rate 5 · conversion rate formula 18 · retention rate calculator 0 · cohort analysis 57
- 12 → ai crawler 42 · gptbot 9 · user agent parser 0 · googlebot user agent 0
- 52 → track button clicks 4 · custom event tracking 7 · track outbound links 0 · track form submissions 0
- 60 → bot traffic checker 0 · how to detect bot traffic 0 · filter bot traffic 1 · bot traffic google analytics 0
- 6 → chatgpt traffic 33 · ai referral traffic 3 · lanzhou 35 · website conversion tracking 3
- 40 → utm link builder 1 · utm tracking 57 · utm link generator 1 · campaign url builder 8
- 53 → funnel conversion rate 29 · sales funnel calculator 1 · funnel calculator 14 · conversion funnel example 1
- 2 → cohort retention analysis 0 · retention cohort 2 · user retention 30 · cohort retention chart 0
- 5 → bot traffic 20 · bot traffic website 1 · fake traffic 12 · referral spam 2
- 16 → how to track conversions 2 · conversion tracking website 8 · goal tracking 64（意图杂）· signup tracking 3
- 60 → web analytics with conversion tracking 0 · privacy focused analytics 1 · website analytics tool 36 · website visitor tracking 16
- 60 → ai crawler user agents 1 · crawler user agent list 0 · user agent checker 1 · bot user agent 16
- 2 → conversion analysis 24 · conversion tracking 14 · web analytics 21 · website analytics 41
（锚词很小的组（2、3、5）倍数误差大，只看方向。）

**自动补全种子**：web analytics with · website analytics and conversion · web analytics and conversion · web analytics conversion · website analytics with · privacy friendly analytics · bot free analytics · analytics without bots · conversion analysis ·
conversion rate calculator · funnel conversion rate · funnel analysis example · ecommerce conversion funnel · saas signup funnel · track button clicks · track revenue · custom event tracking · track form submissions · track outbound links ·
bot traffic in · how to detect bot traffic · filter bot traffic · google analytics bot traffic · bot traffic checker · crawler user agent · ai crawler user agent · user agent bot · is this a bot user agent · gptbot user agent · user agent parser ·
utm builder · utm parameters example · utm link generator · utm parameters for · cohort retention · cohort retention analysis · retention rate calculator · how to track conversions · what is a good conversion rate · drop off rate

**WebSearch 查询**（standard，除注明外）：web analytics with conversion tracking · website analytics and conversion tracking tool · web analytics and conversion tracking（extended）· privacy-friendly web analytics · web analytics without bot traffic · bot-free web analytics ·
website analytics with bot detection · simple web analytics with conversion funnels · conversion analytics tool for websites · web analytics that only counts real visitors · web analytics with funnels and goals · website analytics tool ·
funnel conversion rate calculator · conversion rate calculator · how to calculate conversion rate website formula · funnel drop off rate calculator steps · ecommerce conversion funnel example steps · saas signup funnel example · funnel analysis examples ·
lead generation funnel conversion tracking form steps example · how to track button clicks on website javascript analytics · track form submissions without google tag manager javascript · how to track signups on website analytics event ·
track revenue javascript analytics purchase event · custom event tracking javascript website analytics · track outbound link clicks without google tag manager · revenue by traffic source attribution small website · how to track conversions without google analytics ·
how to detect bot traffic on website · bot traffic in analytics how to tell real visitors from bots · filter bot traffic from website analytics · how much of my website traffic is bots · sudden spike in traffic from Lanzhou China bots analytics ·
crawler user agent list · "ai crawler user agents" list 2026 · gptbot user agent · user agent bot checker online · user agent parser online bot crawler detection paste user agent · is this user agent a bot check googlebot user agent string ·
ai crawler traffic analytics see which ai bots visit my site · track chatgpt referral traffic website analytics · utm builder · "utm builder" monthly search volume keyword · utm parameters examples · utm parameters examples for email newsletter social paid ·
utm source medium channel grouping which channel will my link count as · cohort retention analysis example · cohort retention table how to read · retention rate calculator users · web analytics for saas signups and revenue simple ·
"conversion rate calculator" keyword search volume per month

**文中引用的页面**（节选，按组）：
- 首页：https://vemetric.com/blog/best-conversion-tracking-tools · https://growthnatives.com/blogs/web-analytics/web-analytics-for-effective-data-tracking/ · https://clickpatrol.com/analytics-conversion-tracking-your-ultimate-guide/ ·
  https://pirsch.io/privacy-friendly-analytics · https://matomo.org/blog/2025/06/privacy-friendly-analytics · https://rybbit.com/features/bot-detection · https://swetrix.com/docs/sitesettings/bot-protection · https://support.google.com/analytics/answer/9888366 ·
  https://posthog.com/docs/web-analytics/bot-detection.md · https://clarity.microsoft.com/blog/bots-vs-real-users-who-is-really-visiting-your-site/ · https://vwo.com/blog/web-analytics-tools/ · https://shopify.com/blog/web-analytics-tools
- 转化 / 漏斗：https://www.calculate.co.nz/conversion-funnel-calculator.php · https://portermetrics.com/en/free-tools/calculators/marketing-funnel-conversion-rate · https://upgrowth.in/calculator/sales-conversion-funnel-calculator/ · https://elementor.com/tools/sales-funnel-calculator/ ·
  https://userjot.com/tools/conversion-rate-calculator · https://www.upflip.com/tools/conversion-rate-calculator · https://gauravtiwari.org/calculators/conversion-rate-calculator/ · https://codenonline.github.io/tools/conversion-rate-calculator.html · https://searchengineland.com/tools/ppc-ad-calculators/conversion-rate-calculator ·
  https://www.shopify.com/blog/calculate-conversion-rate · https://cxl.com/blog/conversion-rate/ · https://www.bloomreach.com/en/blog/2021/conversion-funnels-analysis-and-optimization-for-e-commerce-in-2021 · https://userpilot.com/blog/saas-signup-flow/ ·
  https://support.google.com/analytics/answer/12944921 · https://amplitude.com/en-us/blog/funnel-analysis.md · https://userpilot.com/blog/funnel-analysis-examples/
- 事件 / 收入：https://amplitude.com/track/javascript/button-click · https://www.simpleanalytics.com/guides/track-button-click · https://help.piwik.pro/guides/analytics-for-advanced/how-to-track-button-clicks/ · https://swetrix.com/blog/how-to-track-form-submissions-without-tag-manager ·
  https://simpleanalytics.com/guides/track-signups · https://swetrix.com/blog/track-sign-ups · https://plausible.io/docs/ecommerce-revenue-tracking · https://developers.google.com/analytics/devguides/collection/ga4/set-up-ecommerce · https://plausible.io/docs/outbound-link-click-tracking ·
  https://swetrix.com/blog/how-to-track-outbound-link-clicks · https://www.geckoboard.com/resources/kpi-examples/revenue-by-traffic-source/
- 机器人 / 爬虫：https://github.com/monperrus/crawler-user-agents（经 pypi / packagist 镜像）· https://datadome.co/bot-management-protection/crawlers-list/ · https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers ·
  https://www.searchenginejournal.com/ai-crawler-user-agents-list/ · https://www.humansecurity.com/learn/blog/crawlers-list-known-bots-guide/ · https://developers.openai.com/api/docs/bots · https://darkvisitors.com/agents/gptbot · https://knownagents.com/agents/gptbot ·
  https://cleantalk.org/am-i-a-bot · https://thunderbit.com/tool/user-agent-checker · https://inventivehq.com/tools/developer/user-agent-parser · https://www.testmuai.com/free-online-tools/user-agent-parser/ ·
  https://developers.cloudflare.com/ai-crawl-control/features/analyze-ai-traffic · https://wordpress.org/plugins/aiso-ai-crawler-analytics/ · https://www.cloudflare.com/learning/bots/what-is-bot-traffic · https://www.shopify.com/blog/bot-traffic-detection ·
  https://kinsta.com/blog/bot-traffic-vs-real-visits/ · https://www.semafor.com/article/02/15/2026/mysterious-bot-traffic-sweeps-web · https://www.stanventures.com/news/ga4-flooded-with-bot-traffic-from-china-and-singapore-6292/ ·
  https://www.semrush.com/blog/ai-referral-traffic/ · https://ahrefs.com/blog/track-analyze-ai-traffic · https://www.orbitmedia.com/blog/track-ai-traffic-ga4/ · https://swetrix.com/blog/how-to-track-chatgpt-referrals-in-swetrix
- UTM：https://elementor.com/tools/utm-builder-tool/ · https://miniwebtool.com/utm-builder/ · https://funnel.io/utm-builder · https://www.yotpo.com/tools/utm-builder/ · https://calget.com/tools/utm-builder · https://splitforms.com/tools/utm-builder · https://www.shadcn.io/tools/utm-builder ·
  https://en.wikipedia.org/wiki/UTM_parameters · https://blog.hootsuite.com/how-to-use-utm-parameters/ · https://www.crazyegg.com/blog/utm-codes-guide-with-examples · https://gaconnector.com/blog/7-examples-of-using-utm-parameters-effectively/ · https://support.google.com/analytics/answer/10917952
- 留存：https://www.shopify.com/blog/cohort-retention-analysis · https://www.amplitude.com/blog/cohorts-to-improve-your-retention · https://mixpanel.com/topics/cohort-analysis/ · https://help.uxcam.com/en/articles/10222505-how-to-analyze-the-retention-table-save-cohorts · https://rows.com/calculators/retention-rate-calculator
- 线上现状：https://uvmeter.ai/llms.txt · https://uvmeter.ai/index.md
