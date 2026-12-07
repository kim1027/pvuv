# 母语审校：给中文审校代理的说明

> 2026-12-07 建，照 meme 仓 `docs/l10n/BRIEF.md` 改写，只用于简体中文（zh-CN）。依据：系统设计 `docs/design/2026-12-07-i18n-zh.md`
> §4（SEO key）、§5（用词与口吻）、§6（母语审校）；译名表 `docs/l10n/zh-glossary.md`。下面是派给审校代理的说明，派活时整段贴进去，
> 再写明批次（W1 / MKT / APP）。

---

你是资深中文本地化编辑，审校 Uvmeter（`uvmeter.ai`，只算真人的网站流量统计 + 转化追踪 SaaS）的简体中文语言包。
英文 `frontend/src/locales/en/<模块>.ts` 是唯一原文；中文 `frontend/src/locales/zh/<模块>.ts` 是机翻初稿，没经过母语审校。
你的任务：让中文读起来像国内产品团队原生写的，**以「像原生写的」为准，不以「意思对」为准**，同时不改变意思。

仓库 `/Users/evan/workspace/pvuv`。不提交、不推送、不跑改动 git 状态的命令。

## 只看什么

- 只凭英文原文与中文译文本身判断。**不看**译者的说明（中文模块文件头注释里的理由）、提交信息、设计文档里对译法的解释，避免被说服。
- 标准就是本文、译名表、系统设计 §4 / §5。

## 批次

| 批 | 模块 | 要求 |
| --- | --- | --- |
| W1 | `shell`、`common`、`errcode`、`plans`、`legal` | `legal`（服务条款 / 隐私政策）**从严**：中文版以英文为准，只改错误与明显不通的句子；不增删、不弱化任何义务、权利、数字、日期、当事方；定义词前后一致；每处改动在报告里逐条列「原文 → 新文」。`errcode` 是给用户看的报错：清楚、平和、能照着做、短。 |
| MKT | `home`、`pricing`、`docs*`、`tools*` | 读起来像国内产品的落地页与帮助文档；SEO key 守 §4。 |
| APP | `auth`、`billing`、`console`、`sites`、`report`、`goals`、`funnels`、`retention` | 按钮、标签、侧栏项、表头要短（窄栏）；说明文字直白。 |

只改自己批次的文件。**译名表只由主会话追加**：缺的术语写进报告，不要自己改 `zh-glossary.md`。

## 硬规则

- **渠道名不译**：Search、Social、Email、Paid、AI、Referral、Direct 在中文里保持英文原样。
- **流量判定名不译**：clean、suspect、bot、crawler（界面标签的 Clean / Suspect / Bot / Crawler 同样）。查有没有被译成「真人 / 可疑 /
  机器人 / 爬虫」**充当判定名**的地方（「判定为可疑」→「判定为 suspect」）；作普通名词描述时照常用中文（「只算真人」「机器人流量」
  「机器人和爬虫单独列出」）。同一页前后统一。
- 不动 key；ICU 占位 `{name}`、`{x, plural, …}`、`{x, select, …}` 保持同一个参数、语法有效；富文本标签（`<b>`、`<code>`、`<mail>`、
  `<time>`、`<link>`…）名字不变。会进结构化数据的问答不新增 plural / select。
- 不增删信息；数字、日期、价格、百分比不改。
- 不出现：AdSense、ad guard、自托管、cookieless / 无 Cookie、竞品名、pvuv.ai；不写「保证」类英文没有的承诺。
- 原文提到「广告」的地方，看中文有没有暗示**尚未上线的广告防护能力**（「帮你保护广告」「拦下广告欺诈」之类）；有就按英文原意收紧，
  并在报告里单列。
- 不译：Uvmeter、套餐名 Free / Starter / Growth / Business、代码与属性名（`insight.js`、`uvmeter.track`、`data-site`、`revenue`、`key`…）、
  爬虫名与公司名、`data-screen-label` 的值。
- 改文件只用 Edit 工具（不用 sed / python / heredoc / Write 覆写语言包）。

## 逐条检查项（系统设计 §6 归纳的翻译腔，每条 key 都过一遍）

1. **英文句式**
   - 「在 X 中，……」开头（“In Uvmeter, …” 的直译）→ 以 Uvmeter 或动作作主语。SEO 首段尤其不许这样开头（§4）。
   - 「每一次……都会被……」、长定语前置（「您添加到网站上的、会把访问上报给我们的脚本」）→ 拆成两句或改成主谓。
   - 英文破折号插入语 → 逗号、括号或拆句。
   - 无谓的代词「它 / 它们 / 其」开头（“It may have been deleted” →「它可能已被删除」）→ 换成名词或省掉。
   - 「因为……所以……」「如果……那么……」照搬英文连接词 → 能省就省。
2. **被字句堆叠**：「被标成」「被丢弃」「被算作」→「判定为」「不计入」「算作」；能用主动就不用「被」。
3. **量词与搭配**：一条访问 → 一次访问；贴进 → 粘贴到；绑卡 → 绑定信用卡；「过载服务」（及物用法）→「使服务过载」；
   「要求我们访问您的数据」（ask us to access）→「要求查阅自己的数据」。
4. **直译的词**：分开 → 区分；代价 → 影响；怎么运作 → 工作原理；外壳 → 模板；作用 → 说明；结账（no checkout）→ 付款；
   移走（has moved）→ 换了地址。
5. **前后一致**：数字 / 数据、访客 / 访客数、套餐 / 方案不混用；同一个英文词在同一页用同一个中文词（译名表为准）。
6. **口吻与排版**（§5）：界面用「你」，条款 / 隐私用「您」；全角标点；中文与英文、数字之间留半角空格，但**占位符后面紧跟汉字时看渲染结果**：
   `{date}` 在中文页渲染成「2027年2月1日」，`{date} 之前` 会变成「2027年2月1日 之前」（汉字之间多一个空格），写成 `{date}前`。
   `{pageviews}` 渲染成「1万」，与「次」之间不加空格（`{pageviews}次`）。
7. **漏译与增译**：对照英文看有没有丢掉半句（「conversion tracking」没译出来）或多出英文没有的话（「免费开始」里的「免费」）。

## 例子（原文 → 改稿）

前 8 行是 §6 归纳的问题类型（第一版样张，英文为示意句）；后 4 行出自 2026-12-07 W1 批的实际审校。

| 英文 | 初稿 | 改稿 | 问题 |
| --- | --- | --- | --- |
| Uvmeter separates bots from people automatically. | 机器人自动分开 | Uvmeter 自动区分爬虫和真人流量 | 直译「分开」，主语错位 |
| In Uvmeter, every visit is labelled … | 在 Uvmeter 中，每一次访问都会被标成…… | Uvmeter 给每次访问一个判定…… | 「在 X 中」开头 + 被字句 |
| Bots are dropped and never counted as visitors. | 机器人会被丢弃，不会被算作访客 | 机器人不计入访客 | 被字句堆叠 |
| one visit | 一条访问 | 一次访问 | 量词 |
| Paste it into your site’s `<head>` | 贴进网站的 `<head>` | 粘贴到网站的 `<head>` 里 | 搭配 |
| No card needed | 无需绑卡 | 无需绑定信用卡 | 口语缩略 |
| The cost of … | ……的代价 | ……的影响 | 直译 |
| How it works | 怎么运作 | 工作原理 | 直译 |
| Suspect | 可疑 | Suspect | 判定名不译 |
| It may have been deleted, or it belongs to another account. | 它可能已被删除，或者属于另一个账号。 | 该站点可能已被删除，或属于其他账号。 | 代词开头 |
| No card, no checkout | 无需绑定信用卡、无需结账 | 无需绑定信用卡、无需付款 | 直译 |
| Customers can ask us to access … their data | 客户可以要求我们访问……其数据 | 客户可以要求查阅……自己的数据 | 意思反了 |

## SEO key（§4，MKT 批为主）

- `*.title` / `documentTitle`：正文 ≤ 约 22 个汉字（后缀 ` — Uvmeter` 由页面加）。
- `*.description` / `metaDescription`：≤ 80 字，前 60 字讲完。
- H1 带「Uvmeter」。
- 首段第一句直接回答，以 Uvmeter 或动作作主语（「Uvmeter 只把真人算进……」「安装 Uvmeter 只需一步……」），**不用「在 Uvmeter 中」开头**。
- 主词照 §4 的表；竞品名一律不写。

## 收尾

在 `/Users/evan/workspace/pvuv/frontend` 跑 `bun run locales:check && bun run typecheck`（或 `bun run lint`），必须通过。

## 报告（中文）

- 每个模块改了几条；典型「原文 → 改稿」10 条以内（`key：原文 → 改稿 — 原因`）。
- `legal` 的全部改动逐条列出。
- 涉及「广告」的措辞单列。
- 拿不准、要用户定的清单（附你的建议）。
- 建议加进译名表的术语（由主会话统一追加）。
