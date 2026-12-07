# 简体中文（zh-CN）译名表

> 2026-12-07 i18n 第 2 期（中文公开页）建，依据系统设计 `docs/design/2026-12-07-i18n-zh.md` §5 与中文 SERP 存档 `docs/seo/2026-12-07-zh-serp.md` §3。
> 语言包在 `frontend/src/locales/zh/<模块>.ts`，英文 `frontend/src/locales/en/<模块>.ts` 是唯一原文，有出入以英文为准。
> **只追加、不改写**：新词加在对应表格末尾，写上日期；改已有译法要用户拍板，并在下面「改动记录」记一笔。

## 口吻与排版

- 界面、公开页用「你」；条款 / 隐私正文用「您」。
- 句子用全角标点，同一句不混用；中文与英文、数字之间留半角空格（`1 万次`、`Uvmeter 的`、`UTM 参数`）；
  数字与 `%`、单位符号之间不加空格（`4.6%`、`$9`）。范围写「2–8 个」「2 到 8 个」都可以，同一页统一。
- 价格写美元：`$9 / 月`、`每月 $9`；不换算人民币。
- 像国内产品原生写的，不像译文：
  - 不写「在 Uvmeter 中，……」开头（英文 “In Uvmeter, …” 的直译），改用「用 Uvmeter + 动作」或以 Uvmeter 作主语；
  - 少用被字句（「被标成」「被丢弃」「被算作」→「判定为」「不计入」「算作」）；
  - 量词与搭配：一次访问、一次浏览、粘贴到、绑定信用卡（不写「绑卡」以外的口语时可用「无需绑卡」）；
  - 不直译：分开 → 区分；代价 → 影响；怎么运作 → 工作原理；外壳 → 模板；作用 → 说明；
  - 长定语拆成两句；英文的破折号插入语改成逗号或括号；
  - 同一概念前后一致（访客 / 访客数、数字 / 数据不混用）。
- 诚实规则同英文：不承诺没做的功能、不写「保证」、不说 cookieless / 无 Cookie、不写自托管、不点名竞品、示例数字标「示例」；
  AdSense / 广告防护在功能上线前一律不提。

## 不译（保持英文原样）

| 类别 | 写法 | 出处 |
| --- | --- | --- |
| 品牌、套餐名 | Uvmeter、Free、Starter、Growth、Business | §5 |
| 渠道名 | Email、Paid、Social、AI、Search、Referral、Direct | 用户 2026-12-07「渠道名……不翻译」 |
| 流量判定名 | clean、suspect、bot、crawler（界面标签里的大写写法 Clean / Suspect / Bot / Crawler 同样不译） | 用户 2026-12-07「流量判定名……不翻译」 |
| 代码与属性 | `insight.js`、`uvmeter.track`、`uvmeter.identify`、`data-site`、`data-spa`、`data-exclude`、`revenue`、`currency`、`key`、`utm_source` 等 | §5 |
| 设计稿屏号、对稿标记 | `data-screen-label` 的值 | 用户 2026-12-07 |
| 爬虫名、公司名 | Googlebot、GPTBot、AhrefsBot、OpenAI…… | — |

「真人」「机器人」「爬虫」作为**普通说法**照常用中文（「只算真人」「机器人和爬虫单独列出」）；只有指**判定这个标签**时写英文（「判定为 bot」）。

## 术语

| 英文 | 中文 | 说明 |
| --- | --- | --- |
| web analytics / website analytics | 网站流量统计 / 网站统计 | 中文首页主词「网站流量统计」 |
| conversion tracking / conversion analysis | 转化追踪 / 转化分析（首页「自定义转化分析」） | 不用「转换」 |
| visitor / unique visitor | 访客（首次可括注 UV） | 「用户」留给登录用户 |
| user（signed-in） | 登录用户 | — |
| user ID | 用户 ID | — |
| pageview | 浏览量（首次可括注 PV）；单次说「一次浏览」 | — |
| human pageviews | 真人浏览量 | 计费口径 |
| visit / session | 访问 | 不用「会话」「工作阶段」 |
| human | 真人 | 普通说法 |
| verdict | 判定 | — |
| score | 分数（0–100 分） | — |
| invalid traffic | 无效流量 | 只在广告语境，现阶段不出现 |
| goal | 目标 / 转化目标 | — |
| conversion / conversion rate | 转化 / 转化率 | — |
| revenue | 收入 | — |
| funnel / funnel step | 转化漏斗（上下文清楚时「漏斗」）/ 步骤 | — |
| drop-off | 流失 | 「流失率」「流失人数」 |
| retention / cohort | 留存 / 同期群 | — |
| returning visitor | 回访访客 | — |
| traffic source / channel / referrer / referring site | 流量来源 / 渠道 / 来源 / 来源网站 | — |
| UTM parameters / UTM campaign | UTM 参数 / UTM 活动 | 不用 GA 的「广告系列」 |
| custom event | 自定义事件 | 正文可出现一次「埋点」 |
| entry page / exit page | 进入页 / 离开页 | — |
| crawler / user agent | 爬虫 / User-Agent（UA） | 「爬虫 User-Agent」 |
| headless browser | 无头浏览器 | — |
| datacenter network | 数据中心网络 | — |
| honeypot link | 蜜罐链接 | — |
| edge（Cloudflare 网络） | 边缘 / 边缘节点 | — |
| dashboard | 看板 | — |
| console | 控制台 | — |
| report | 报表 | — |
| plan / usage / free beta | 套餐 / 用量 / 免费内测 | — |
| billed yearly / monthly | 按年付 / 按月付 | — |
| SOON | 即将推出 | 不承诺时间 |
| Sample / Sample data / Illustrative | 示例 / 示例数据 | — |
| Estimate | 估算 | — |
| sign in / sign up | 登录 / 注册 | — |
| docs / guide | 文档 / 指南 | — |
| install guide | 安装指南 | — |
| snippet / script tag | 统计代码 / script 标签 | — |
| single-page app | 单页应用（SPA） | — |
| Terms of Service / Privacy Policy | 服务条款 / 隐私政策 | — |
| tile（目标、漏斗的数字卡片） | 卡片 | 2026-12-07 MKT 审校：不用「磁贴」 |
| dialog / modal | 弹窗 | 2026-12-07 MKT 审校：不用「对话框」 |
| operator / run by（爬虫） | 运营方 | 2026-12-07 MKT 审校：不用「所属公司」 |
| crawler keyword（判定爬虫的 bot / spider / crawl 等）/ needle（名录里每个爬虫的匹配串） | 关键词 / 匹配文字 | 2026-12-07 MKT 审校 |
| conversions / converting visitors | 转化次数（计算器里叫「转化数」）/ 完成转化的访客 | 2026-12-07 MKT 审校 |
| revenue per visitor / average order | 每访客收入 / 客单价 | 2026-12-07 MKT 审校 |
| drop-off rate / went on / overall conversion | 流失率 / 继续率 / 总转化率 | 2026-12-07 MKT 审校 |
| previous period of the same length | 上一个等长时间段 | 2026-12-07 MKT 审校 |
| period（用户在选择器里选的 7 / 30 / 90 天） | 时间范围（泛指「同一段时间」时仍可写「同一时间段」） | 2026-12-07 用户「继续」（按建议统一） |
| a visit ends after 30 minutes without activity | 30 分钟没有活动，这次访问就结束 | 2026-12-07 MKT 审校：不写「没有任何操作」 |

## 控制台的页名与按钮（公开页正文引用时用这些名字）

中文控制台是第 3 期；中文页与中文控制台一起发布（系统设计 §7「发布：一次发」），所以文档与工具页里提到控制台的地方先用中文名
（设计稿 06 中文样张已这样写：「设置与代码」「套餐与用量」），第 3 期翻控制台时**照这张表**，不另起名字。正文里用「」括起：在站点的「目标」页。

| 英文 | 中文 |
| --- | --- |
| Overview | 概览 |
| Pages | 页面 |
| Sources | 来源 |
| Audience | 受众 |
| Traffic quality | 流量质量 |
| Goals | 目标 |
| Funnels | 漏斗 |
| Retention | 留存 |
| Settings & code | 设置与代码 |
| Plan & usage | 套餐与用量 |
| Sites / All sites | 站点 / 全部站点 |
| + New goal / + New funnel / + Add site | + 新建目标 / + 新建漏斗 / + 添加站点 |
| Last 30 minutes | 最近 30 分钟 |
| Within one visit / Within 7 days（漏斗范围） | 一次访问内 / 7 天内 |
| By visitor / By signed-in user（留存口径） | 按访客 / 按登录用户 |
| Steps happen（漏斗） | 步骤发生在 |
| Not counted | 未计入 |
| Custom event / This event carries revenue | 自定义事件 / 此事件带收入 |
| Set as goal / Add goal / + Add step | 设为目标 / 添加目标 / + 添加步骤 |
| Counts（目标的计数方式） | 统计方式 |
| Attribution | 归因 |
| Why flagged | 标记原因 |
| ANALYTICS / CONVERSIONS（侧栏分组） | 分析 / 转化 |
| Page visit（目标类型，与 Custom event 并列） | 页面访问 |
| What brings …（选中目标后下方的来源块） | 带来转化的来源 |
| Credit: Converting visit / First visit | 归因：转化所在的访问 / 首次访问 |
| Where they drop（漏斗按渠道 / 设备 / 国家拆分） | 在哪里流失 |
| New and returning / Not enough history yet（留存） | 新访客与回访访客 / 历史数据还不够 |
| Which sources bring people who come back（留存） | 哪些来源带来回访的人 |
| Reading now / Came from / Nobody right now（最近 30 分钟） | 正在看 / 来自 / 现在没有人 |
| Human share by（流量质量） | 真人占比 |
| New funnel / Add a goal 等弹窗 | 「新建漏斗」弹窗（统一叫「弹窗」，不用「对话框」） |

### 报表里的块名与列名（第 2 期译者在文档与工具页里已这样写，第 3 期照用）

| 英文 | 中文 |
| --- | --- |
| Channels / Campaigns / Paid clicks | 渠道 / 活动 / 付费点击 |
| Campaign / Source / Medium（UTM） | 活动 / 来源 / 媒介 |
| Referring sites / Entry pages / Exit pages / Outbound links | 来源网站 / 进入页 / 离开页 / 出站链接 |
| Location / Country / Devices / Languages / Screen widths | 位置 / 国家 / 设备 / 语言 / 屏幕宽度 |
| Unusual days | 异常日 |
| FEW VISITS / MOSTLY NOT HUMAN（行标签） | 访问较少 / 多数非真人 |
| Visitors / Pageviews / Visible time / Bounce rate / Exit rate | 访客 / 浏览量 / 可见时长 / 跳出率 / 离开率 |
| FIRST CAME / All cohorts（留存） | 首次访问 / 全部同期群 |
| Where the rest comes from | 其余来自哪里 |
| Other crawlers | 其他爬虫 |
| link previews（爬虫名录的运营方后缀） | 链接预览（「Meta 链接预览」，品牌照原样） |

## 数字与价格的写法（`Intl` 的 zh-CN 输出，照用）

- 浏览量额度用紧凑写法：1万、10万、50万、200万（`PlanCatalog.pageviewsText`）；与「次」之间不加空格：「每月 1万次真人浏览」。
- 美元价格是 `US$9`、`US$0`（zh-CN 的货币写法，区别于人民币），不改成「9 美元」；条款里按句子写的仍是「每月 9 美元」。
- 日期：2026年12月7日（`DateFormat.calendarDay` 传页面的 `intl.locale`）。

## 改动记录

- 2026-12-07 第 2 期：补上面「步骤发生在」以下几行与「报表里的块名与列名」「数字与价格的写法」两节（译者在公开页里已用到的名字，收进来供第 3 期照用）。
- 2026-12-07 第 4 期 MKT 批审校：只追加。术语表末尾补「卡片 / 弹窗 / 运营方 / 关键词与匹配文字 / 转化次数 / 每访客收入与客单价 / 流失率等 / 等长时间段 / 30 分钟没有活动」；
  控制台页名表补「页面访问」到「弹窗」几行。公开页里原先混用的「磁贴」「对话框」「所属公司」「其余流量从哪来 / 其余流量的来源」已按本表统一
  （「Where the rest comes from」照已有条目写「其余来自哪里」）。
