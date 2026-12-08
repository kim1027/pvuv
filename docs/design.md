# 设计稿（Claude Design）

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。

**做界面设计、按设计稿写前端、评审 UI 时，先用全局 skill `claude-design-flow`**（一份可交互原型 + kit + 状态机 + 编号屏 + 边界状态面板 +
决策注释 + 确认后再写码）。这一节是它要读的**项目档案**。

## 规则

- 界面改动先在设计项目里出稿、用户确认后再写前端代码。
- 设计稿只是视觉与交互的参考，实现照 `docs/standards/coding.md` 的落法（页面进 `src/pages/<Page>/`、颜色走令牌）。

## 设计项目

- 设计项目：https://claude.ai/artifact/WyuQ587tMJK1aDFgLnxiaq（画布格式，每屏一个 `.dc.html` 画板）
- 当前版本：**Flow v2**（2026-12-03 开，同日用户「确认」，设计项目版本 `1796312116-eeaa`），在画布的 **Flow v2** 页、文件在 `project/v2/`。
  **打开 `MainV2` 这一块**：整份可交互原型（一个状态机 + 右下角 PROTOTYPE ONLY 面板，按功能分组：Design notes · 公开站 · 登录 · 站点 · 看板 · 设置 · Plan & usage，下面是 EDGE STATES / ACCOUNT）。
  其余画板是它用 `<dc-import>` 挂进来的部件（每个只收一个 `app` 属性；画布要求文件名不重复，所以与 v1 同名的加了 `V2` 后缀）：
  `HomeScreenV2`（01）· `SignInScreenV2`（02）· `SitesScreenV2`（03，含 03h 站点数到上限）· `NewSiteModalV2`（03c–03g）· `DashboardScreenV2`（04 Overview）· `SettingsScreenV2`（05）·
  `ReportHeader`（W3 报表页头：周期 + 跨报表保留的筛选）· `AnalyticsReport`（11 Pages · 12 Sources · 13 Audience · 14 Traffic quality，一个数据驱动的部件）·
  `LiveCard`（W4 最近 30 分钟，挂在 04 顶部）· `GoalsScreen`（15 Goals）· `GoalModal`（M4）· `FunnelsScreen`（16 Funnels）· `FunnelModal`（M5）· `RetentionScreen`（17 Retention）·
  `DocsScreen`（06 安装指南；2026-12-07 起左栏有 DOCS 导航，另四篇功能文档照它的版式、不另画）· `DocsHub`（06h 文档总览 `/docs`）· `PricingScreen`（07）· `LegalScreen`（08 条款 / 09 隐私）· `BillingScreen`（10 Plan & usage，10a–10i）· `BillingModal`（M1 结账 · M2 取消 · M3 降级）·
  `SiteHeader` / `SiteFooter`（W1 公开站页头页脚）· `SidebarV2`（W0，280px，底部套餐块）· `TopStripV2` · `NotesScreenV2`（Design notes：DECIDED / OPEN / 屏幕地图）· `ProtoPanelV2`。
  另有 `KitV2`（配色 E 的令牌与原子；07 中文排版、08 操作步骤 W5）、`Directions` 与 `Palette2`（两轮配色评审板，记录用）。
  2026-12-07 加的（系统设计 `docs/design/2026-12-07-i18n-zh.md`）：`HomeScreenZh`（01 首页 · 中文样张）· `DocsScreenZh`（06 安装指南 · 中文样张）·
  `DocsHowToFunnel`（漏斗文档的操作步骤图样张，真实截图由脚本生成；用户「按建议」确认，设计项目版本 `1796626184-9ca9`）；
  `SiteFooter` 加了语言切换，`TopStripV2` 的账号菜单加了 Language。
  2026-12-08 侧栏二级菜单重做（用户「然后优化一下 sidebar 的 二级 menu 问题」→「确认」，Notes OPEN 24–26 全按建议，设计项目版本 `1796713241-dea3`）：
  `SidebarV2` 改成三段（顶部 / 底部固定、YOUR SITES 单独滚动）+ 树线 + 当前站点置顶 + 10 个站点起的「Find a site」+ 矮窗口一行套餐块；
  评审板 `SidebarStates`（7 个状态并排：1 个站点 · 12 个站点 · 查找中 · 长站点名 · 中文无匹配 · 浅色矮窗口 · All sites 矮窗口）；
  `KitV2` 12（新令牌 `navOn`、原子 NavRow、树线、三段滚动区）与 12b（筛选框、一行套餐块）；PROTOTYPE 面板新组 SIDEBAR (W0)。
  2026-12-08 W4 加国家栏（用户「来自哪个国家的数据，可以展示在此处吗？」→「设计没问题」，Notes OPEN 39 按建议：代码小标签、不放国旗，
  设计项目版本 `1796743834-574c`）：`LiveCard` 第五栏 COUNTRY（Top 4，国家不知道写 Unknown）+ 边界状态 W4b（长国家名 · 未知），PROTOTYPE › SITE DASHBOARD 加 W4b。
  2026-12-08 04 Overview 与 11 Pages 按站长要看的重画（用户「overview 展示的数据，不是我想看的…」「page 页面，列了全部的页面…」→
  「浏览量可以一起保留， pages 默认打开增长的，收进更多」→「确认」，设计稿 `1796717035-fef6`；Notes OPEN 36–38 按建议关闭后为 `1796722419-c264`）：
  `DashboardScreenV2` 磁贴换成 Visitors · Pageviews · From search · From AI assistants · Conversions（带涨跌）、新 What changed、
  Search landing pages 换掉 Top pages、Channels 换掉 Sources，趋势图不变（04f / 04h / 04i）；`AnalyticsReport` 11.1 改名 Pages、五个页签 Growing 在前、
  All 带 CHANGE 与查找框，新 11.5 Sections，11.2 / 11.3 收进 More（11e）。实现与稿的出入记在 Notes 的 DECIDED 与 `pages/SiteReport/report-sections.ts` 的注释里
  （11.5 只有目录行填查找框；查找框在按访客排的前 500 页里找）。
- 冻结的旧版本：**Flow v1**（画布 Flow v1 页，`project/*.dc.html`，入口 `Main`；只读不改）。v2 沿用 v1 而只换色的：04 看板、05 站点设置。
- 本地只读副本：`.design/flow-v1/`（不入库，随时会过期，以 claude.ai 上的为准）
- 前端令牌文件：`frontend/tailwind.css` 的 `@theme`，变量名与 Kit 画板的令牌同名；共享原子在 `frontend/src/components/`
- 文案：英文

## 视觉语言

拆分前与产品规则同在「视觉语言与产品规则摘要」一节；产品规则（口径、订阅、保留、邮件、不做自托管、SOON、Traffic quality 三栏）在 `docs/product.md`。

- **深色、配色 E · Violet night**（2026-12-03 两轮评审后用户「配色选 E」）：底 `ground #100E17`（侧栏、代码块更深 `#0B0A10`）、卡片 `surface #1A1724`、细点阵纹理；
  **唯一主色**紫 `brand #7C4DFF`（悬停 `#6A3BF0`，上面的字 `onBrand #FFFFFF`）只给主操作；链接与小标题用 `brandText #A88BFF`；一屏一个主按钮。公开页同样是深色。
  其余令牌（`raised` `line` `field` `ink` `body` `muted` `brandBg` 与红 / 琥珀 / 蓝三组状态色）以 `KitV2` 为准。
- **浅色 / 深色两种模式**（2026-12-04 用户「还是 Violet 吧，但是把 light 模式加上」，设计稿版本 `1796355353-ff74` 用户「可以」）：深色 = 配色 E 原样，
  浅色「Violet day」只换令牌的值（底 `#F7F6FB`、卡片白、主色 `#6B3CF0`、链接 `#5B30D6`，全表见 `KitV2` 01 第二列）；判定色同色相各降一档。
  默认跟随系统，页头与控制台顶条的 ThemeToggle（W2）可选 System / Light / Dark，记在浏览器 localStorage（`uvmeter-theme`），不进账号。
  代码块两种模式都是深色。代码里的写法（`--uv-*` 变量、`theme-dark`、`theme-document.ts`）见 `docs/standards/coding.md`「主题与令牌」。
- 浮层：图表提示、不可逆操作的确认按钮用 `ink #F3F1F8` 底 + 深色字；通知是顶部居中的紫色胶囊（白字，带 ✕，至少 6 秒，照 museify 2026-11-20 的规则）。
- 控制台外壳照 museify：左侧栏 280px（Logo · + New site · All sites · 各站点，当前站点展开 Dashboard / Settings & code）+ 顶条（面包屑 · 账号与登出）。
  2026-12-08 起侧栏的当前行只有一行（`navOn` 底 + `brandSoft` 600 字 + 3px 竖条，`layouts/ConsoleLayout/Sidebar/NavRow`），当前站点置顶展开、页面挂在树线上；
  宽屏整列 sticky、只有站点区滚动，窄于 841px 堆叠；版式断点是 `tailwind.css` 的 `console-wide` / `console-short` 变体。
- 字体：Space Grotesk（标题）· Inter（正文）· JetBrains Mono（标签、ID、表头）。
- **判定色保留给数据**（dataviz 按卡片底 `#1A1724` 校验通过）：clean `#26B596` · suspect `#CC8E27` · bot `#EC5A8C` · crawler `#9A8BD6`。用量条等状态用琥珀 / 红，不借判定色。

## 设计稿里已被后来的决定取代的内容

- 2026-12-03：Flow v1 的配色 A（底 `#0E1116`、亮绿 `#C6F432`，判定色 `#4C8DFF / #C98A2B / #E0567C / #9277E6`）被 Flow v2 的配色 E 取代；v1 首页的「自托管 / 自己的 Cloudflare 账号」说法作废（不做自托管），首页次要关键词改为 web analytics with bot detection。
- 2026-12-03：任何邮箱已验证的 Google 账号都能登录，去掉了允许邮箱名单（`UVMETER_AUTH__ALLOWED_EMAILS`、业务码 40301 作废不复用）；设计稿 02c「Not allowed」与登录卡底部「owner may limit who can sign in」不再实现。
- 2026-12-03：设计稿里的品牌名 Humanmeter 已全部改为 Uvmeter（画布标题一起），嵌入代码改为 `https://in.uvmeter.ai/insight.js`。同日主站域名定为 `uvmeter.ai`（设计稿 Design notes › OPEN 1 关闭），API 是 `api.uvmeter.ai`。
- 2026-12-02：第一版的浅色方案（纸色底 + 深绿 `#145C46`，判定色 `#2563EB / #B7791F / #A33A1F / #8B6FD1`）已被深色方案 A 取代，所有画板已改色，配色评审板保留三个候选作记录。
