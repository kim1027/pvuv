# 工具内页 T2–T4 · 选词与第一页存档（内部）· 2026-12-07

- **日期**：2026-12-07（所有搜索当天取）。
- **范围**：工具内页第 2–4 张：`/conversion-funnel-calculator`（T2）、`/conversion-rate-calculator`（T3）、`/crawler-user-agents`（T4）。
  T1 `/utm-builder` 已上线代码，不在本存档。
- **用户原话**（2026-12-07）：「使用工具内页做 SEO 长尾词策略」「工具页部分，内容太少，比如漏斗转化，连个怎么配置的例子都没有」「要有一些操作图，解释如何操作」
  「4 做，其他的按建议」（顺序与「两个计算器分开做」「爬虫页写明不执行脚本的爬虫不进报表」见 `2026-12-07-en-home-longtail-serp.md` §4.3）。
- **方法**：WebSearch（美国出口、Google 索引，standard，13 次）看第一页的标题、地址、页面类型；拿到的是索引结果列表，不是 Google 结果页原样，排序只作近似。
  量级沿用 `2026-12-07-en-home-longtail-serp.md` §2 的 Trends 倍数（同一天取，锚词 `utm builder` ≈ 美国 12,100 / 月），本次没有新的绝对量。
- ⚠ 流量全部是估计；厂商名只供内部判断「谁在排」，公开页不点名；参考项目的名字与域名不出现在任何公开页。
- 设计稿：claude.ai 设计项目 `ToolFunnelCalculator` / `ToolConversionRate` / `ToolCrawlerAgents` + 各自工具卡（本存档同日出稿）。

## 0. 三页共同的判断

- 三个词第一页都是**免费小工具页为主**（计算器 / 检查器 / 名录），和 T1 一样，新站有机会；页面形态跟着第一页走：首屏就是工具，正文是工具页独有的场景与口径。
- 第一页普遍**缺的东西**（我们的差异化）：
  1. 只给数字，不告诉你**这些数从哪来**（在分析工具里怎么量出各步人数 / 转化 / 爬虫）；我们每个场景都写到「在 Uvmeter 里怎么配」+ 要发的 `uvmeter.track` 代码 + 操作截图（W5）。
  2. 不讲**分母口径**（访客还是会话、同一人转化两次算几次）；我们的公式与控制台同一定义，写明。
  3. 都不提**机器人**会把分母撑大、把表单垃圾算成转化；这正是 Uvmeter 的定位（只算真人）。
- 三页的**分工**（不互抢）：T2 打「funnel / drop-off」，T3 打「conversion rate（单一比例）+ formula」，T4 打「crawler user agent list / ai crawler user agents / user agent bot checker」。
  已有文档页的主词不变：`/docs/set-up-conversion-funnel`（how to set up a conversion funnel）、`/docs/track-conversion-goals`（track conversion goals）、
  `/docs/traffic-sources-report`（traffic sources report；判定只作定义）。工具页链到它们，它们在代码里各加一条链回工具页。

## 1. T2 `/conversion-funnel-calculator`

| 项 | 内容 |
| --- | --- |
| 主词 | **conversion funnel calculator** |
| 同义长尾 | funnel conversion rate calculator · funnel drop-off (rate) calculator · drop off rate calculator · ecommerce / saas signup / lead form funnel（场景 H2） |
| 量级（沿用 §2.1） | `funnel conversion rate` ≈ 锚词 0.53–0.55 倍（中，约千级 / 月）；`funnel calculator` ≈ 0.26 倍；`drop off rate calculator` 在补全里有 |
| 搜索意图 | 工具：「我有各步人数，帮我算每步转化与流失」；次要：公式（drop-off rate = (进入 − 继续) ÷ 进入） |
| 第一页形态 | 工具页为主：calculate.co.nz「Conversion Funnel Calculator」（多步、每步转化 / 流失人数 / 流失率 / 累计转化，最贴近）、portermetrics「Marketing Funnel Conversion Rate Calculator」、upgrowth.in ×2、hakaru.io（正推 / 反推）、digitalheroes.co.in、growth-onomics、Elementor「Sales Funnel Calculator」（访客→线索→合格→客户 + 收入）、Taskade kit；文章：Close、WebFX、VWO、Databox、videowise ×3、Amplitude「funnel drop-off」、Mailchimp「drop-off rate」 |
| 它们缺什么 | 多数是**固定 3–4 阶段的销售漏斗**（visitors / leads / customers）且要填收入；能给每一步**自起名字**的少；没有一个说清「后一步比前一步大」意味着什么；没有一个讲这些人数在分析工具里怎么量、机器人会让第 1 步虚高 |
| 我们的差异化 | 2–8 步（与控制台 16 Funnels 同上限）、每步自起名；每步「占第 1 步」「继续到下一步」「流失人数 · 流失率」与整体转化，**标出流失最多的一步**；口径与 16 Funnels 同一定义（`FunnelView`）；四个照抄就能用的漏斗配方（步骤表 + 范围 + 代码 + 截图） |
| title（56） | `Conversion Funnel Calculator: Drop-Off by Step — Uvmeter` |
| H1 | `Conversion funnel calculator: see where people drop off` |
| description（151） | `Enter how many people reach each step of a 2–8 step funnel to get each step's conversion and drop-off rate, then copy four funnels to track in Uvmeter.` |
| 首段两句（草案） | This conversion funnel calculator takes the number of people at each step — from 2 to 8 steps — and works out how many went on, how many dropped off and the funnel's overall conversion rate, marking the step that loses the most. It uses the same definitions as Uvmeter's Funnels report, where the counts come from your site's human visitors instead of being typed in. |
| H2（人会问的） | How is funnel drop-off calculated? · How do I set up an ecommerce checkout funnel? · How do I set up a SaaS signup funnel? · How do I set up a lead form funnel? · How do I set up a blog-to-newsletter funnel? · How do I build this funnel in Uvmeter?（W5）· Questions about funnel conversion rates |
| 结构化数据 | WebApplication（免费，offers 0 USD）· FAQPage（本页 4 问）· BreadcrumbList |
| 链出 | `/docs/set-up-conversion-funnel`、`/conversion-rate-calculator`、`/docs/track-conversion-goals`、`/`（主词锚文本） |

## 2. T3 `/conversion-rate-calculator`

| 项 | 内容 |
| --- | --- |
| 主词 | **conversion rate calculator** |
| 同义长尾 | website conversion rate calculator · ecommerce conversion rate calculator · conversion rate formula / how to calculate conversion rate（H2）· revenue per visitor |
| 量级（沿用 §2.1） | `conversion rate calculator` ≈ 锚词 1.24 倍（高，约万级 / 月），补全 10 个变体；`conversion rate formula` ≈ 1.5 倍；`how to calculate conversion rate` ≈ 0.42 倍 |
| 搜索意图 | 工具：「转化 ÷ 访客 = ？」；次要：公式、分母用访客还是会话、电商的每访客收入 |
| 第一页形态 | **30+ 个工具页**：Upwork、Search Engine Land、Omni、Elementor、Zoho（带每访客收入）、Omnisend、Yotpo、GIGAcalculator、WebFX、Fillout、Sleeknote、WiserNotify、Rows、Clay、Coefficient、Userjot、Upflip、retailboss、gauravtiwari.org（个人站）、codenonline.github.io（带 A/B 显著性）、Keywords Everywhere、martech.zone、portermetrics、Mailmodo、ecommercebonsai、TripleDart、Plerdy、Usermaven、SE Ranking；文章：Shopify ×4、OptinMonster、Optimizely 词条、Adobe、Leadpages、Omnisend |
| 它们缺什么 | 几乎都是「两个框一个百分比」；**分母口径**只在文章里讲（Adobe / Shopify / Omnisend 说访客与会话结果不同），工具里没有；转化数大于访客时多数直接给出 >100%，不解释；**没有一个提机器人**（假访客撑大分母、表单垃圾算成转化） |
| 我们的差异化 | 分母写明是「人（访客）」，与控制台 15 Goals 同一定义（有转化的真人访客 ÷ 真人访客）；转化数 > 访客时就地解释「你数的是购买次数不是人」；可选收入 → 每访客收入与客单价；可选「访客里有多少是机器人」→ 去掉后的估算转化率（标 ESTIMATE，假设机器人没有转化）；四个目标配方 |
| title（58） | `Conversion Rate Calculator for Websites & Stores — Uvmeter` |
| H1 | `Conversion rate calculator for websites and online stores` |
| description（151） | `Divide conversions by visitors to get your conversion rate, add sales to see revenue per visitor, and see how bots hidden in the visitor count skew it.` |
| 首段两句（草案） | Conversion rate = conversions ÷ visitors × 100: enter your visitors and conversions to get the rate, and add revenue to see revenue per visitor and the average order. The calculator counts people, not sessions, like Uvmeter's Goals report, and shows how much bots hidden in the visitor count can pull the rate down. |
| H2 | What is the conversion rate formula? · Should I divide by visitors or sessions? · What's my signup conversion rate? · How do I work out an ecommerce conversion rate and revenue per visitor? · How do I measure a lead form's conversion rate? · How do I measure newsletter signups? · How do I see my conversion rate in Uvmeter?（W5）· Questions about conversion rates |
| 结构化数据 | WebApplication · FAQPage（本页 4 问，与首页「How is a conversion rate worked out?」不重叠：首页那条不搬过来，本页问的是「好的转化率是多少」「为什么比别的工具低」等） · BreadcrumbList |
| 链出 | `/docs/track-conversion-goals`、`/conversion-funnel-calculator`、`/docs/install-analytics-script`、`/` |
| 不做 | 「what is a good conversion rate」的行业基准表：第一页的数字各家不一、没有可核的一手来源，写了就是编；FAQ 里只说「跟自己的上一期比」 |

## 3. T4 `/crawler-user-agents`

| 项 | 内容 |
| --- | --- |
| 主词 | **crawler user agent list** |
| 同义长尾 | ai crawler user agents · gptbot user agent · googlebot user agent · user agent bot checker · is this user agent a bot |
| 量级（沿用 §2.3） | `crawler user agent` ≈ 锚词 0.14 倍（中低）、补全 10 个；`gptbot` ≈ 0.75 倍（含品牌搜索）；`bot user agent` ≈ 0.27 倍；`user agent checker` ≈ 0.02 倍 |
| 搜索意图 | 名录：「有哪些爬虫、各自的 UA 长什么样」（开发者要写过滤 / robots.txt）；检查：「这串 UA 是不是机器人」；AI：「GPTBot / ClaudeBot 的 UA 是什么、会不会来」 |
| 第一页形态 | 名录：GitHub / Packagist / PyPI / Go 的 `crawler-user-agents` 包 ×7（正则 JSON）、DataDome「Crawlers List」、Google「common crawlers」×3、SEJ「AI crawler user agents list」×2（含 2026-11 版）、HUMAN 博客、Hostinger「AI crawlers list」、Cloudflare「Bot reference」、ipvoid；检查：isbot（npm）、trustmyip「bot user agent checker」（UA + IP 校验）、UAParse；GPTBot：OpenAI 官方 bots 文档（示例串 `GPTBot/1.4`）、DataDome、darkvisitors |
| 它们缺什么 | 名录不能「粘贴即判」；检查器不告诉你**分析工具里会怎样**；没有一个讲清**靠页面脚本采集的统计工具看不到不执行 JavaScript 的爬虫**（多份二手来源引 Vercel 2024 的数据：主要 AI 爬虫会下载 JS 但不执行） |
| 我们的差异化 | 检查器用的就是 Uvmeter 的同一份规则（`CrawlerMatcher` 判是不是爬虫、`CrawlerCatalog` 叫名字，core 可编 wasm 本地跑）；名录 27 个名字**来自代码**；**诚实边界**写在首屏下方：多数 AI 爬虫不执行脚本，不会出现在 Uvmeter 里；伪装成浏览器的机器人不叫 crawler，按别的信号判 bot / suspect；UA 能伪造，本页只看文字不验证 IP |
| title（47） | `Crawler User Agent List & Bot Checker — Uvmeter` |
| H1 | `Crawler user agent list and checker` |
| description（154） | `Paste a user agent to see if it is a known crawler such as Googlebot or GPTBot, browse the 27 names Uvmeter knows, and see which bots analytics can't see.` |
| 首段两句（草案） | Paste a user agent string to see whether Uvmeter treats it as a crawler and, if it knows the name, which one — Googlebot, GPTBot, ClaudeBot and 24 others. Below is the full list of crawler names Uvmeter recognizes, and an honest note on which bots an analytics script can see at all: most AI crawlers never run it. |
| H2 | How does Uvmeter decide a user agent is a crawler? · Which crawlers does Uvmeter know by name?（名录表）· Will I see AI crawlers like GPTBot in Uvmeter?（诚实边界）· What is Googlebot's user agent? · What are the user agents of AI crawlers like GPTBot and ClaudeBot? · Why do SEO tools like AhrefsBot show up? · Why do link previews from Slack, X or Facebook count as crawlers? · What if a bot pretends to be a browser? · Where do I see crawlers in Uvmeter?（W5）· Questions about crawler user agents |
| 结构化数据 | WebApplication · FAQPage（本页 4 问）· BreadcrumbList；名录表是正文（进 `.md`），检查器卡是 `LlmsMarkup.SKIP` |
| 链出 | `/docs/traffic-sources-report`（判定一节）、`/docs/install-analytics-script`（honeypot 一节）、`/`（「How are bots kept out of my numbers?」一节，锚文本 website analytics with bot detection） |
| 不做 | 按 bot 一页一页的程序化页（`/crawler-user-agents/gptbot`…）：每页内容会太薄，与 §2.3 的结论一致；IP 校验（页面看不到访客的 IP，也不该收） |

## 4. 需要用户定的（同步进设计稿 Notes OPEN）

> **2026-12-07 用户「确认」：设计稿 `1796634678-b5fd` 与下列建议（设计稿 Notes OPEN 14–19）全部照建议定。**
> Mediapartners-Google 公开页只写运营方「Google」（展示层映射，core 名录不改）；T3 机器人估算保留并标 ESTIMATE；
> T2 SaaS 用「Within 7 days」、漏斗文档仍是「In one visit」；`bot` 子串误中 Cubot 这类机型先查真实流量、暂不加白名单；
> 控制台 14 / 截图演示数据里执行了脚本的具名爬虫用 Applebot，不用 GPTBot；T4 检查器用 core 编成的 wasm（只有一份名单）。

1. 名录里 `Mediapartners-Google` 的运营方在代码里写的是「Google AdSense」，与「上线前公开页不提 AdSense」冲突。建议公开页这一行显示运营方「Google」（只改展示，不改代码名录），或整行先不列。
2. T3 的「访客里有多少是机器人」估算项：建议保留（这是 Uvmeter 的差异点），标 ESTIMATE、写明假设。
3. T2 SaaS 场景按系统设计 §4b 用「Within 7 days」，而漏斗文档的同一个例子截图用的是「In one visit」；建议两边各自成立（计算器页说明为什么注册常常跨访问），示例数字各用各的。

## 5. 来源（2026-12-07 查看）

**WebSearch 查询**（standard）：conversion funnel calculator · funnel drop-off rate calculator by step · funnel conversion rate calculator · conversion rate calculator ·
website conversion rate calculator visitors conversions · ecommerce conversion rate calculator revenue per visitor · how to calculate conversion rate visitors or sessions ·
crawler user agent list · AI crawler user agents list GPTBot ClaudeBot PerplexityBot · user agent bot checker paste user agent is it a bot · GPTBot user agent string openai bots documentation ·
do AI crawlers execute JavaScript GPTBot ClaudeBot render

**文中引用的页面**（节选）：
- T2：https://www.calculate.co.nz/conversion-funnel-calculator.php · https://portermetrics.com/en/free-tools/calculators/marketing-funnel-conversion-rate · https://upgrowth.in/calculator/funnel-conversion-calculator/ ·
  https://upgrowth.in/calculator/sales-conversion-funnel-calculator/ · https://hakaru.io/tools/conversion-funnel-calculator · https://digitalheroes.co.in/tools/conversion-funnel-calculator/ ·
  https://elementor.com/tools/sales-funnel-calculator/ · https://www.taskade.com/app/conversion-rate-calculator-64tw73hmhob8oixt · https://close.com/blog/sales-funnel-conversion-rate ·
  https://www.webfx.com/blog/marketing/what-is-funnel-conversion-rate · https://vwo.com/blog/what-is-a-good-funnel-conversion-rate/ · https://amplitude.com/explore/analytics/funnel-drop-off · https://mailchimp.com/resources/drop-off-rate/
- T3：https://www.upwork.com/tools/conversion-rate-calculator · https://searchengineland.com/tools/ppc-ad-calculators/conversion-rate-calculator · https://www.zoho.com/commerce/free-tools/free-conversion-rate-calculator.html ·
  https://www.omnisend.com/conversion-rate-calculator/ · https://www.yotpo.com/tools/conversion-rate-calculator/ · https://gauravtiwari.org/calculators/conversion-rate-calculator/ ·
  https://codenonline.github.io/tools/conversion-rate-calculator.html · https://userjot.com/tools/conversion-rate-calculator · https://www.shopify.com/blog/calculate-conversion-rate ·
  https://business.adobe.com/blog/basics/conversion-rate · https://optinmonster.com/how-to-calculate-website-conversion-rate/ · https://www.convert.com/calculator/revenue-per-visitor
- T4：https://packagist.org/packages/monperrus/crawler-user-agents · https://pypi.org/project/crawler-user-agents · https://datadome.co/bot-management-protection/crawlers-list/ ·
  https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers · https://www.searchenginejournal.com/ai-crawler-user-agents-list/ ·
  https://searchenginejournal.com/complete-crawler-list-for-ai-user-agents-nov-2026/588766 · https://www.humansecurity.com/learn/blog/crawlers-list-known-bots-guide/ ·
  https://developers.cloudflare.com/ai-crawl-control/reference/bots · https://developers.openai.com/api/docs/bots · https://github.com/omrilotan/isbot ·
  https://trustmyip.com/bot-user-agent-checker · https://vercel.com/blog/the-rise-of-the-ai-crawler · https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228
