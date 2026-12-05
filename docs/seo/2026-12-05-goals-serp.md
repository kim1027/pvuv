# 安装指南加「目标与收入」一节 · SERP 调研（内部）· 2026-12-05

工具：WebSearch（美国结果，standard 模式），2026-12-05。用途：15 Goals 上线时 06 安装指南（`/docs/install-analytics-script`）新增一节，
按 `docs/standards/seo-geo.md` 第 1 条先定长尾与意图。**不新开页面**：主词仍是 add analytics script to website（`2026-12-03-docs-pricing-serp.md`），
这里只给新加的 H2 选长尾。公开页不点名竞品，下面的厂商名只供内部参考。

## 0. 产品事实（读代码核过）

- `uvmeter.track(name, props)`：名字 ≤ 64 字符；props 只留标量（字符串截到 200）、最多 20 个键（`packages/sdk/src/tracker.ts`）。
  所以 `{ revenue: 29, currency: 'USD' }` 原样上报。
- 目标在控制台 15 建：事件目标（名字精确匹配、区分大小写）或页面目标（路径，`*` 通配，不含域名与查询串）；新建即按全部历史计数；
  只算 clean 访问，bot / suspect 里的目标事件单列在 15.4（`crates/uvmeter-server/src/modules/goal`）。
- 收入：目标设一种币种；金额读 `props.revenue`（JSON 数字才算），只加 `props.currency` 等于该币种的；别的币种照样算转化，金额不加。
- 转化率 = 有转化的真人访客 ÷ 真人访客；来源可算到转化那次访问或首次访问（同一浏览器，13 个月内）。

## 1. 候选词第一页

| 候选词 | 第一页结果（类型） | 判断 |
| --- | --- | --- |
| `track conversion goals web analytics custom event` | Webflow「Custom Goals」开发文档 · PostHog「Conversion goals」· Plausible「Goal conversions」· Zoho「Define custom event goal」· Sitecore 文档 · freeCodeCamp 教程 | **产品文档为主**，中型厂商能进；意图：「我有事件，怎么让它算转化」。**选作 H2** |
| `track revenue with custom events analytics javascript` | Plausible「Ecommerce revenue tracking」· PostHog「Capturing revenue events」· Klaviyo / Optimizely / Brevo 的 track event 开发文档 | 开发文档，意图精准（代码怎么写）。**选作同一节的第二个问句** |
| `how to set up goals in website analytics thank you page` | Google Analytics 帮助（目标 / key events）· Chargebee「thank you page goals in Google Analytics」· SEJ / MonsterInsights / Databox 的 GA 教程 | 全是 **GA 教程**，意图是「在 GA 里怎么设」。**不碰**；页面目标只在正文里用 /thank-you 当例子 |

## 2. 结论（待产品负责人确认）

- 地址、title、H1、description **都不改**（主词不变；description 已写 Custom events）。只改正文与 TechArticle 的 dateModified。
- 新增一节，`id="goals-and-events"`（15a「Goals & events in the install guide →」已链到这个锚点），目录项 **Goals & revenue**，放在 #events 后面：
  - H2：**How do I count conversions and revenue?**（覆盖 conversion goals 与 revenue tracking 两个长尾；问句、人会这么问）
  - 首段直接回答：在控制台的 Goals 页把一个页面或一个事件设成目标；事件带 `revenue` 与 `currency` 就有收入。只算真人访问。
  - 代码：`uvmeter.track('purchase', { revenue: 29, currency: 'USD' })`
  - 规则清单（三条）：名字精确、区分大小写 · 路径 `*` 通配、不含域名与查询串 · 新建即按全部历史计数、bot 的转化单列不进数字。
  - 链接：Goals 在控制台里（游客视角链到登录），不写数量上限（内测期间不限、之后未定）。
- **#events 一节的 SOON 提示必须改**：原文「A report for them on the dashboard is not built yet」在 15 上线后不再属实，改成指向新一节。
- 末尾 Reference 表加一行 `revenue / currency`（事件属性）。
- 结构化数据：仍是 TechArticle + BreadcrumbList，`DocsSeo.UPDATED` → 上线日（页面「Updated」、dateModified、sitemap lastmod 三处同步）。不加 FAQPage。
- 互链：15a → 本节（已有）；本节 → 登录 / 控制台。首页、定价页不动（零差异）。
- 诚实：不写数量上限、不写「准确率」、不点名竞品；identify 已有自己的一节（#users），本节只链过去不重复。
