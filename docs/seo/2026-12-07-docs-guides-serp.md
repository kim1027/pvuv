# 文档子页（目标、漏斗、登录用户与留存、来源与质量报表）· SERP 调研（内部）· 2026-12-07

工具：WebSearch（美国结果，standard 模式，20 次查询），2026-12-07。拿到的是索引的标题与地址，不是 Google 结果页原样，排序只作近似，没有搜索量。
用途：2026-12-07 用户「这一期加了许多的采集点，加上一下内页，分别说明，每个功能点，如何使用」→ 选定「公开文档子页 · 按任务分 5 页 · 照 06 安装指南版式」。
按 `docs/standards/seo-geo.md` 第 1 条先定主词、长尾与分工。公开页不点名竞品，下面的厂商名只供内部参考。

## 0. 产品事实（读代码核过，2026-12-07）

- **SDK**（`packages/sdk/src`）：公开 API 只有 `uvmeter.track / identify / reset`；**没有加载前的排队桩**，`defer` 脚本跑完前调用 `uvmeter` 会抛错。
  `track`：名字裁到 64、空名静默丢；props 最多 20 个键，值只留字符串 / 数字 / 布尔 / null，字符串裁到 200，其余静默丢。
  `identify`：裁到 64，存 localStorage `_hm_uid`，之后每个事件带 `user_id`；`reset` 清 `_hm_uid` 与会话，访客 ID 保留。
  访客 cookie `_hm_vid` 396 天；会话 30 分钟无操作、UTC 换日、换一组 UTM 就新开。自动事件：pageview（SPA 地址真变才记）、page_leave（只算前台时间）、outbound_click（主机名不同即外链）。
- **报表通用**（`modules/report`）：只算真人（访问里至少一个 clean pageview）；每表前 20 行；行标 FEW VISITS（< 30 真人访客）/ MOSTLY NOT HUMAN（真人占比 < 50%）。
  周期 7 / 30 / 90 天、UTC、含今天；筛选只能点表格行加（等于、AND、最多 10 个），存在地址里、跨本站各报表保留；只有 12.1 有「比上一段」列。
- **11 Pages**：全部页（访客、浏览、可见时长、跳出、离开）· 进入页 · 离开页 · 外链点击（无需代码）。
- **12 Sources**：渠道（规则见 `uvmeter-core` `classify/channel.rs`，Paid → Email → Social → Search → Referral → Direct，按访问第一条事件）·
  来源网站（去 www、不算本站）· UTM 三个标签页 · 付费点击（AD CLICKS 含 bot）。⚠ 付费点击的页脚与设计稿 §13.8 说只有 gclid / msclkid / ttclid，
  但查询按任何 `click_id_type` 分组，fbclid / ref 也会出行——文档按「广告点击 ID」泛写，不列清单；这处不一致另行修。
- **13 Audience**：国家 / 地区 / 城市（来自 Cloudflare，不存 IP）· 设备（宽 < 768 手机、< 1024 平板）· 浏览器 / 系统 · 语言（主子标签）· 屏宽分档。
- **14 Traffic quality**：按 pageview、四种判定；异常日（非真人占比 ≥ 中位数 2 倍、且高 ≥ 5 个百分点、且当天 ≥ 50 pageview）· 按来源 / 页面 / 国家的真人占比 ·
  爬虫名 / 被判原因 / 来源网络 · 14.5 广告防护 SOON。
- **W4 最近 30 分钟**：真人访客数 + 非真人数、每分钟柱、正在看的页、来自哪个渠道；不受周期与筛选影响；15 秒刷新。
- **15 Goals**：事件目标（名字精确、区分大小写）/ 页面目标（路径 `*` 通配）；类型建后不能改；收入只给事件目标、一个币种、`revenue` 必须是 JSON 数字；
  转化次数不去重、转化人数按真人访客；转化率 = 转化真人访客 ÷ 真人访客；归因「转化那次访问」（缺省）/「首次访问」（同浏览器 13 个月）；新建即算全部历史；
  bot / suspect 单列「Not counted」；事件下拉只列近 7 天发过的自定义事件；内测期间不限数量。
- **16 Funnels**：2–8 步，每步页面或事件（规则同目标）；「In one visit」或「Within 7 days」（同浏览器）；严格顺序；按真人访客；筛选只作用于第 1 步；
  每步人数、流失、到下一步的中位时间；「Where they drop」按渠道 / 设备 / 国家；整区间缓存、今天在内 5 分钟重算、3 秒没算完显示「计算中」。
- **17 Retention**：按首次真人访问所在 UTC 周（周一起）分组，固定最近 8 周；第 k 周回访 = 那 7 天里有真人访问；「Visitors」按浏览器 /「Signed-in users」按 identify 的 user_id（跨设备）；
  Safari / iOS 7 天不来就忘掉访客；另有每天新 / 回访、哪些来源带来的人会回来（第 4 周）。

## 1. 候选词第一页

### 目标与收入
| 候选词 | 第一页（类型） | 判断 |
| --- | --- | --- |
| track conversion goals web analytics | GA 帮助 · PostHog / Plausible 文档 · Zoho · Joomla · O'Reilly | 中小厂文档能进，**主词** |
| set up conversion goals website | Google Ads 帮助 ×3 · Umami / PostHog 文档 · Microsoft Ads · Matomo | 广告平台意图混入，只作正文用语 |
| track signups and purchases as goals | Simple Analytics · PostHog · Plausible · Usermaven · Umami · Databuddy（全是文档） | **长尾，强** |
| revenue tracking custom events javascript | Plausible · Optimizely ×3 · Klaviyo · Brevo · HubSpot 开发文档 | 开发意图，**长尾**（与 06 现有一节撞，见 §2 分工） |
| custom event tracking analytics | Vercel · Appwrite · GA · Roblox · Unity · HubSpot | 太宽（游戏 / SDK），不碰 |

### 漏斗
| 候选词 | 第一页（类型） | 判断 |
| --- | --- | --- |
| funnel analysis web analytics | Wikipedia · Matomo 博客 · Amplitude ×3 · Piwik PRO 术语 · Qualtrics · VWO · Contentsquare | 大品牌指南，不碰 |
| how to set up a conversion funnel | Neil Patel · Umami「Build a conversion funnel」· Framer 帮助 · Meta 开发文档 · Contentsquare · Zoho | 小厂文档能进，**主词** |
| funnel report analytics drop off | Oracle · Zoho · Klaviyo · RevenueCat · Datadog · GA4 帮助 · Shopify 博客 | 文档为主、读报表意图，**长尾** |
| website funnel tracking | Crazy Egg · Amplitude 模板 · VWO · Qualtrics | 买工具意图，不碰 |

### 登录用户与留存
| 候选词 | 第一页（类型） | 判断 |
| --- | --- | --- |
| user retention analytics | Datadog · Amplitude · GA4 · Mixpanel · UXCam · Pendo · Statsig | 大品牌，不碰（title 不写 user retention） |
| cohort retention analysis website | Shopify 博客 ×3 · GA 旧版 · Datadog · Amplitude ×3 · Matomo 插件 | 难 |
| retention report returning visitors cohort | GA4 帮助 ×2 · AWS Clickstream · Adobe · Pendo · Matomo 文档 | 全是文档、读报表意图，**长尾** |
| track logged in users analytics | WordPress 论坛 ×2 · Umami「Identify logged-in users」· MonsterInsights · Publytics · PostHog | 论坛 + 小厂，**主词** |
| identify users web analytics javascript | Segment · Klaviyo · Contentsquare · Customer.io · Brevo | CDP 意图，作 API 那一节的问句 |

### 来源与质量报表
| 候选词 | 第一页（类型） | 判断 |
| --- | --- | --- |
| utm tracking analytics | 大学 ×5 · Shopify · Wikipedia · HubSpot · Hootsuite · Adobe | 不碰 |
| traffic sources report | GA4 帮助 ×2 · Trailhead · Sitefinity · HubSpot KB · Clicky · Yandex · Mediavine | 几乎全是产品文档，**主词** |
| utm parameters channels report | GA 帮助 · Umami「UTM report」· Bloomreach · Wikipedia | **长尾** |
| how to identify bot traffic in analytics | Shopify · Adobe · Cloudflare · Databox · GA · Matomo · Semrush · CHEQ | 与首页、06「exclude bot traffic」撞，**不作主词**；判定只作定义一节 |
| real time visitors website | WordPress 插件 ×6 · Zoho · 榜单 | 买插件意图，不碰；W4 只作短节 |

### 文档总览 `/docs`
「web analytics documentation」第一页是 Cloudflare / Adobe / Vercel / Netlify / PostHog / Oracle / IBM 的文档首页，太泛，**不选词**：品牌导航页，任务是站内互链。

## 2. 方案（待产品负责人确认）

| 地址 | title（≤ 60） | H1 | 主词 / 长尾（H2 问句） |
| --- | --- | --- | --- |
| `/docs` | Uvmeter Docs: Install, Goals, Funnels and Reports | Uvmeter docs | 无（品牌导航）；五页各一张卡 |
| `/docs/install-analytics-script`（已有） | 不变 | 不变 | 不变；**拿掉**「Goals & revenue」「Signed-in users」两节，各留一句链到新页；#events 保留 |
| `/docs/track-conversion-goals` | How to Track Conversion Goals and Revenue — Uvmeter | Track conversion goals and revenue in Uvmeter | track conversion goals；How do I track signups and purchases as goals? · How do I send revenue with an event? · Does a goal count every time or once per visitor? · Which sources bring conversions? · What happens to conversions from bots? |
| `/docs/set-up-conversion-funnel` | How to Set Up a Conversion Funnel — Uvmeter | Set up a conversion funnel in Uvmeter | how to set up a conversion funnel；Should steps happen in one visit or within 7 days? · Where do visitors drop off? · How is funnel conversion calculated? · Why does a funnel say it’s computing? |
| `/docs/track-logged-in-users` | Track Logged-in Users and Retention — Uvmeter | Track logged-in users and retention in Uvmeter | track logged in users；How do I identify signed-in users with JavaScript? · How do I read the cohort retention report? · What counts as a returning visitor? · Which sources bring people back? |
| `/docs/traffic-sources-report` | Traffic Sources Report: Channels, UTM, Bots — Uvmeter | Read the Uvmeter traffic sources and quality reports | traffic sources report；How are visits grouped into channels? · How do UTM campaigns show up? · Which pages do people enter and leave on? · Where are your visitors and what do they use? · What do clean, suspect, bot and crawler mean? · Who is on the site right now? · Do filters carry across reports? |

- **分工**：06 仍是「装脚本 + 发第一个事件」（track custom events javascript 留在 06）；目标与收入的问句只在新页，06 的那一节删掉、只留一句链接，避免两页抢同一组词。
  判定（clean / suspect / bot / crawler）在报表页只作**定义**，不用 identify / exclude bot traffic 这类词（那是首页与 06 的）。
- **品牌**（2026-12-07 用户「主搜索词没有带上我们自己的 uvmeter 品牌」）：主词仍用不带品牌的通用词（新用户靠它找到我们；「uvmeter + 功能」
  现在没有搜索量，品牌名独一无二，带品牌的搜索本来就排得上），品牌放进四处：title 的 ` — Uvmeter` 后缀、H1（`… in Uvmeter`，与 06 的 H1 带品牌同一做法）、
  首段第一句（`In Uvmeter, …`，让 AI 摘取时把功能归到品牌名下）、TechArticle 的 headline（即 H1）。
- **首段直接回答**：每页 H1 下两句话说清「在控制台哪一页、做什么、看到什么」。
- **结构化数据**：五个新页 TechArticle（总览除外）+ BreadcrumbList（`/docs` 现在有自己的地址，面包屑变成 Docs › 本页；06 的面包屑一并补上 Docs 一级）。不加 FAQPage。
- **互链**：页头「Docs」改指 `/docs`；页脚加各页；每页文末「Related」链到相邻两页；控制台 15a → 目标页、16 空状态 → 漏斗页、17a → 登录用户页、11–14 空状态 → 报表页
  （原来链 06 的 `#goals-and-events` / `#users` 锚点改指新页）。
- **诚实**：不写目标 / 漏斗数量上限（内测期间不限、之后未定）；14.5 广告防护标 SOON；示意数字标 SAMPLE；
  示例代码写明「脚本加载完再调用」，可能早于加载运行的代码用 `window.uvmeter?.track(…)`（SDK 没有排队桩）。
- **登记**：三处（路由、`PrerenderRoutes.ALL`、`config/routes.ts`），06 的 UPDATED / lastmod 改为上线日。
