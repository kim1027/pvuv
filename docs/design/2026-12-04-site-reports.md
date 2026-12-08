# 系统设计 · 站点报表（11–17）

- 日期：2026-12-04
- 状态：已确认（2026-12-04，见 §12），按 §11 分期实现
- 设计稿：Flow v2（`https://claude.ai/artifact/WyuQ587tMJK1aDFgLnxiaq`，版本 `1796375923-24ff`）——`LiveCard`（W4，04 顶部的最近 30 分钟）、
  `AnalyticsReport`（11 Pages · 12 Sources · 13 Audience · 14 Traffic quality）、`GoalsScreen` + `GoalModal`（15 / M4）、
  `FunnelsScreen` + `FunnelModal`（16 / M5）、`RetentionScreen`（17）、`ReportHeader`（W3）。每个部件文件头写了它读哪些数据。
- 出处：用户 2026-12-04「你现在规划的都是我们已经有的功能，其他的漏斗之类…都没有体现」→「1 2 可以，3 内测期间不限 4 可以 5 可以」→
  「没问题，但是部分功能还没有界面，比如 funnel，这些功能一起完成了，然后开始系统设计」
- 相关：[ADR 0001](../adr/0001-rust-stack.md)（PostgreSQL + 月分区，`EventStore` 留了换 ClickHouse 的口子）、[ADR 0002](../adr/0002-seaorm.md)（SeaORM / sea-query，不写 SQL 字符串）

## 1. 要解决什么

现在的后端只支撑 04 Overview：`stats` 模块直接扫 `t_events`，接口按 `period_days` 取总览、按天曲线、Top 页面 / 来源、流量质量。
设计稿新增的七个报表需要三类现在没有的东西：

| 需要 | 哪些报表用 | 现在的缺口 |
|---|---|---|
| **访问（session）级的事实**：入口页、出口页、跳出、渠道、落地页、访问里的浏览数 | 11.2 / 11.3 / 11.1 跳出与出口率、12.1 渠道、15.3 按渠道 / 落地页、16 漏斗「同一次访问」、16.3 | 只有事件行，每问一次都要现算窗口函数 |
| **访客首次出现的事实**：哪周第一次来、第一次从哪来 | 17 留存、17.2 新老访客、15.3「First visit」归因 | 没有 |
| **用户定义的规则**：目标、漏斗 | 15、16 | 没有表、没有接口 |
| **派生维度**：渠道、浏览器、系统、设备 | 12.1、13.2、13.3、16.3 | UA 存了没解析；渠道没有规则 |
| **跨报表筛选**（W3） | 所有报表 | 接口只有 `period_days` |
| **最近 30 分钟**（W4，04 顶部，用户 2026-12-04「30 分钟的统计，好像没加上」） | 04 | 只有按天的接口 |

体量前提（来自套餐）：单账号每月最多 200 万真人浏览（Business），所有套餐保留 24 个月。最大的单站 90 天报表 ≈ 600 万浏览 + 同量的
`page_leave` ≈ 1200 万事件行、≈ 200 万次访问。现在没有付费用户，内测期间远低于此。

## 2. 总体决定

1. **原始事件仍是唯一事实来源**，新增两张**由消费端随写随更新的派生表**：`t_visits`（一次访问一行）、`t_visitor_firsts`（一个访客一行）。
   报表只读派生表 + 事件表，都能从 `t_events` 重建（回填命令，见 §8）。
2. **目标、漏斗是「存量事件上的查询规则」**，不在写入时打标。改了规则立刻按全部历史重算——这是设计稿 M4 / M5「保存即有数、不用等」的前提。
3. **仍然只用 PostgreSQL**，不上 ClickHouse（ADR 0001 的判断不变）。慢的只有漏斗和留存：它们的结果进 `t_report_cache`，算得久时接口返回
   「计算中」（设计稿 16c），算完下次直接读。换 ClickHouse 的触发条件写在 §10。
4. **渠道规则放 `uvmeter-core`**（边缘与源站共用一份，ADR 0001「打分引擎只写一份」同理）；**UA 解析放源站消费端**（ADR 0001 已定 `uaparser`
   放源站：规则库大，不进 wasm）。
5. **筛选是线上契约**：`filter` 查询参数（可重复），snake_case 维度名；前端以 URL search 为准，所以「筛选跨报表保留」（用户「2 可以」）
   就是侧栏链接带上当前 search。
6. **口径不变**：所有数字只算 `verdict = clean`；被排除的单独给（15.4、16 一行、14 全部）。一次访问「算真人」= 它至少有一条 clean 的 pageview，
   与现在 04「访客 = 有 clean pageview 的 visitor_id」一致。

## 3. 数据模型

表名、键、审计字段照库表规范：`t_` 前缀；雪花 id 主键（给前端转字符串）；`created_at / updated_at / deleted_at` 毫秒 BIGINT，`deleted_at` 默认 0，只软删；
`user_id → t_users.id`。结构变更按期各加一个新迁移（第 1 期 `m20261204_000002_visits.rs`），不改已执行的迁移。

### 3.1 `t_events` 加列（消费端写入时算好）

| 列 | 类型 | 来源 | 给谁 |
|---|---|---|---|
| `referrer_host` | text null | `referrer` 取主机名，小写、去 `www.`；与**本页主机**相同时为 null（站内跳转；不查站点域名白名单，消费端不必查库） | 12.2、渠道规则 |
| `browser` / `browser_version` | text null | `user_agent` → uaparser（版本只留主版本） | 13.3 |
| `os` / `os_version` | text null | 同上 | 13.3 |
| `device` | text null | `screen_width`：< 768 `phone`，< 1024 `tablet`，否则 `desktop`；没有宽度时退回 UA 的设备类型 | 13.2、16.3 |

`channel` 不进事件表：它是访问的属性（只有访问的第一条事件带外部 referrer / UTM），放 `t_visits`。
另加索引 `t_events (site_id, session_id, ts)`：消费端每批按访问回读事件（§4）。

### 3.2 `t_visits` — 一次访问一行

SDK 的会话在 30 分钟无操作、跨 UTC 自然日、或带新 UTM 时结束（`packages/sdk/src/identity.ts`），所以**一次访问不会跨天**：
按 `day`（UTC 日期）分区、以 `(site_id, day, session_id)` 为主键都成立。

| 列 | 说明 |
|---|---|
| `id` | 雪花 id |
| `site_id`, `day` (date), `session_id` | 唯一约束 `(site_id, day, session_id)`（upsert 的冲突目标）；主键照规范是 `(id, day)`（分区表主键要带分区键）；`PARTITION BY RANGE (day)` 按月，分区由 `MonthlyPartitionMaintainer` 与 `t_events` 一起维护 |
| `visitor_id`, `user_id` (null) | `user_id` 取这次访问里最后出现的非空值 |
| `started_at`, `ended_at` | 访问内事件 `ts` 的最小 / 最大 |
| `entry_path`, `exit_path` | 最早 / 最晚一条 pageview 的 path |
| `pageviews_clean`, `pageviews_excluded` | 计数 |
| `duration_ms` | 访问内 `page_leave.duration_ms` 之和（可见时长） |
| `channel`, `referrer_host`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `click_id_type` | 都取**第一条事件**的（入口决定来源） |
| `country`, `region`, `city`, `device`, `browser`, `os`, `lang`, `screen_width` | 取第一条事件的 |
| `worst_verdict` | 访问内最差的判定（bot > suspect > crawler > clean），给 14 |
| 审计三列 | |

索引：`(site_id, day)` 主查询；`(site_id, visitor_id, day)` 留存与首访归因。

**「算真人」= `pageviews_clean > 0`**，跳出 = `pageviews_clean = 1`。

### 3.3 `t_visitor_firsts` — 一个访客一行

| 列 | 说明 |
|---|---|
| `site_id`, `visitor_id` | 唯一约束（主键是雪花 `id`；不分区：行数 = 访客数，远小于事件） |
| `first_day`, `first_seen_at`, `last_seen_at` | 第一次真人访问的日期（留存按它分同期群）与第一次 / 最近一次**真人**访问的时刻；访客已没有真人访问时（被改判）软删 |
| `first_channel`, `first_referrer_host`, `first_utm_campaign`, `first_entry_path` | 第一次真人访问的来源，给 15.3 First visit 与 17.3 |
| 审计三列 | |

同构的 `t_user_firsts`（主键 `(site_id, user_id)`），只给 17 的 Signed-in users。`user_id` 由站长调 `identify()` 传入、按原样存储——设计稿 17a
已在界面上提醒「传 id，不要传邮箱」。

### 3.4 `t_goals`

| 列 | 说明 |
|---|---|
| `id` | 雪花 id |
| `site_id` | |
| `name` | 站内不重名（`lower(name)` 唯一，仅 `deleted_at = 0`），重名返回业务码 → M4c |
| `kind` | `event` \| `page` |
| `pattern` | 事件名（精确、区分大小写）或页面路径（`*` 通配，不含域名与查询串）。（设计时叫 `match`，那是 Rust 关键字，实现改名，§14） |
| `revenue` (bool), `currency` (text null) | 只对 `event`；金额读事件 `props.revenue`，只加 `props.currency = currency` 的 |
| 审计三列 | 删除 = 软删，事件不动（设计稿 M4b「事件保留，加回来数字都回来」） |

### 3.5 `t_funnels`

| 列 | 说明 |
|---|---|
| `id`, `site_id`, `name` | `name` 同上不重名 |
| `within` | `visit` \| `7d` |
| `steps` | jsonb：`[{ "kind": "page" \| "event", "match": "…" }]`，2–8 个；与目标同一套 match 语义 |
| 审计三列 | |

### 3.6 `t_report_cache`

| 列 | 说明 |
|---|---|
| `site_id`, `report` (`funnel` \| `retention`), `params_hash` | 主键；`params_hash` = 规范化后的（定义版本 + 区间 + 筛选 + 分组）的 sha256 |
| `status` | `computing` \| `ready` \| `failed` |
| `payload` | jsonb，与接口响应同形 |
| `data_through` | 结果覆盖到的最后一天 |
| `computed_at` | |

只缓存已结束的日子；区间含今天时「今天」部分每次现算再合并，所以缓存不会过时。定义变更（改漏斗）后 `params_hash` 变，旧行由清理任务删。

## 4. 写入路径

```
边缘 /in → Queue → 源站 EventConsumer
  1. QueuedEvent → EventRow（新增：referrer_host、browser/os、device 在这里算）
  2. INSERT t_events … ON CONFLICT (event_id, ts) DO NOTHING
  3. VisitProjector.refresh(批里出现的全部访问)，一个事务、全局咨询锁：
     从 t_events 整行重算这些访问 → UPSERT t_visits
     从 t_visits 整行重算其中访客的首访 → UPSERT t_visitor_firsts（没有真人访问了的软删）
  4. ack；2 或 3 失败都不 ack，整批重投
```

要点（2026-12-04 实现时改了初稿的做法）：

- **整行重算，不做增量累加**。初稿是「只用新增行累加 + LEAST / GREATEST + 按时间比较才覆盖」，重投、乱序、改判、回填各要一套补偿。
  现在派生表是事件的纯函数：每批把**批里出现的全部访问**（不只新插入的——重投的那批上次可能存进去了却没来得及重算）从事件表重算一遍、
  整行 upsert。重投、乱序、回填、批量改判都是「再算一遍」，只有 `VisitProjector` 一份逻辑。代价是回读受影响访问的全部事件：访问很短，
  按新索引 `(site_id, session_id, ts)` 取，量很小。
- **并发**：两个消费者同时重算同一访问，先读的可能用旧快照覆盖新结果。重算在带全局 `pg_advisory_xact_lock` 的事务里串行：每批先提交事件、
  再拿锁重算，最后一个拿到锁的一定看得到所有已提交的事件。现在只有一个消费进程，没有竞争。
- **跨午夜的会话**：SDK 按客户端时钟跨 UTC 日换会话，访问按边缘时间 `ts` 的日期归天；两边时钟差几秒时一个会话可能被拆成两天的两次访问，少见，接受。
- **批量改判**（`ScoreStage::Batch`）改完事件的 `verdict` 后，对受影响的访问调同一个 `VisitProjector.refresh`。
- 已在本地用 15 条构造事件验证（2026-12-04）：半个访问先到、较早的事件后到，入口页、来源、时长、`user_id` 都对；整批重投、
  回填（先把维度列清空、派生表改乱）后三张表逐字节与消费端结果相同；访客被改判成 bot 时首访行软删、改回后恢复。

## 5. 渠道规则（`uvmeter-core`）

`classify/channel.rs` 新增 `ChannelClassifier`，输入第一条事件的 `referrer_host`、`utm_source`、`utm_medium`、`click_id_type`，输出六个渠道之一，
顺序即优先级：

1. **Paid**：`click_id_type` ∈ {gclid, msclkid, ttclid}，或 `utm_medium` 是付费类（cpc、ppc、paid*、display、cpm …）。
   **`fbclid` 单独不算**：Facebook 给所有外链（包括自然分享）都加它；带 fbclid 的访问看 `utm_medium` 或来源主机（facebook → Social）。
   设计稿 12.4「Paid clicks」里的「Meta · fbclid」行要相应说明「含自然分享」或去掉，实现 12.4 时回写设计稿。
2. **Email**：`utm_medium` ∈ {email, newsletter}，或 `utm_source` 含 newsletter，或 referrer 是已知网页邮箱
3. **Social**：referrer / `utm_source` 在社交站点表里（facebook、instagram、pinterest、x/twitter、reddit、linkedin、youtube、tiktok …）
4. **Search**：referrer 在搜索引擎表里（google.*、bing、duckduckgo、yahoo、yandex、baidu、ecosia、brave …）
5. **Referral**：其它外部 referrer，或有 UTM 但不属于以上
6. **Direct**：都没有

站点表是 core 里的静态数据（与 `CrawlerCatalog` 同样的组织方式），边缘与源站读同一份。设计稿 12.1 页脚的说明照这个规则写。

## 6. 读取路径

### 6.1 筛选（W3）

线上格式：`?period_days=7&filter=channel:Email&filter=country:IE`（可重复，`维度:值`，只有「等于」；设计稿 W3 说明了暂不做 is not）。

| 维度 | 作用在 |
|---|---|
| `channel` `source`(referrer_host) `utm_source` `utm_medium` `utm_campaign` `ad_network`(click_id_type) `landing_page`(entry_path) `exit_page` `country` `region` `city` `device` `browser` `os` `lang` | `t_visits` 的列 |
| `page` | 访问里看过这个页面（`EXISTS` 子查询到 `t_events`） |
| `first_channel` | `t_visitor_firsts.first_channel`（17.3 的行点出来的筛选） |
| `flag` `network` | 只给 14：事件的 `bot_flags` 位 / `asn` |

服务端一个 `ReportFilter`（解析 + 白名单校验，不认识的维度返回 400）→ 产出作用于 `t_visits` 的 sea-query `Condition`。所有报表都先把「在区间内、
满足筛选、算真人的访问」做成一层 CTE `scoped_visits`，再按需要 join 事件。这是筛选只实现一次的落点：目标、漏斗、留存都复用它。

**第 2 期实现**（2026-12-05）：`modules/report/filter.rs` 的 `ReportFilter`（最多 10 个条件、值 ≤ 2048 字符）+ `ReportScope`
（站点 · 日子 · 筛选；`visits()` 给 `t_visits` 的条件，`event_window()` 把筛选落成事件上的 `session_id IN (子查询)`，`previous()` 是上一周期）。
`lang` 取主语言子标签小写、`screen` 是屏宽档（`ScreenBucket`）的 CASE 表达式；`page` 是关联到 `t_visits` 的 `EXISTS`。
`first_channel`（第 5 期）、`flag` / `network`（事件级）第 2 期不收，传了返回 400；所以 14.4 的行不能点出筛选（见 §13）。
线上 `filter` 是重复的查询键（axum-extra `Query`，`ApiQuery` 已换成它）；前端地址栏里 `filter` 是 TanStack 的 JSON 数组。

### 6.2 各报表读什么

| 报表 | 主要读 | 说明 |
|---|---|---|
| 11.1 All pages | `t_events`(pageview, page_leave) ⨝ `scoped_visits` | 访客、浏览、可见时长；跳出 / 出口率按 `entry_path` / `exit_path` 对照 |
| 11.1 Growing · Declining · New · To improve（2026-12-08） | 本期与上一期的页面访客、搜索访问（`ReportRepository::page_visitors` / `search_entries` / `seen_paths` / `page_origins`） | 谁进哪个页签由 `report/page_insights.rs` 的 `PageInsights` 判：门槛 20 个真人访客（任一期）、To improve 30 次搜索访问 + 跳出高 15 个点或可见时长不到全站一半；按变化的人数排，不按 %。New 先从上一期排名外挑候选，再到上一期逐个确认没人看过 |
| 11.5 Sections（2026-12-08） | `t_events` pageview，路径第一段 | 每段的访客去重、页数、下面有没有更深的页面（`folder`） |
| 11.2 / 11.3 | `scoped_visits` 按 `entry_path` / `exit_path` | 不再碰事件表 |
| 11.4 Outbound | `t_events`(outbound_click) `props->>'url'` | |
| 12.1 / 12.2 / 12.3 | `scoped_visits` 按 channel / referrer_host / utm_* | 「Human share」= 真人访问 ÷ 全部访问（这里用不加真人条件的那层） |
| 12.4 Paid clicks | `t_visits` 按 `click_id_type` × `worst_verdict` | |
| 13.x | `scoped_visits` 按 country/region/city、device、browser/os、lang、screen 桶 | |
| 14 | `t_events` 按 verdict / 天 / bot_flags / asn；`t_visits` 给 human share by | 与 04 同一套查询（`StatsRepository`、`StatsService::exclusion_breakdown`），带筛选；`stats/breakdown` 接口已删（只剩 14 用） |
| 15 Goals | 见 6.3 | |
| 16 Funnels | 见 6.4 | |
| 17 Retention | 见 6.5 | |

每个报表一个接口，一次返回该页全部区块（包括各个 tab 的 Top 20）：设计稿每页 4–5 块，各块都是小表，合并成一次请求最简单、缓存也是一个键。

### 6.3 目标

- **转化** = 区间内满足规则的 clean 事件：`event` 类型 `event = match`；`page` 类型 `event = 'pageview' AND path LIKE <glob→LIKE>`
  （`*` → `%`，`%`、`_` 转义）。转化数 = 事件数；转化率 = 有转化的真人访客 ÷ 区间真人访客（设计稿 15 页头注释的口径）。
- **收入**：`SUM((props->>'revenue')::numeric)`，只取 `props->>'currency' = goal.currency`；解析失败的值不计（`jsonb_typeof = 'number'`）。
- **去重键**（2026-12-07 补，见 §17）：带 `dedupe_key` 的事件，同站点、同事件名、同键只算最早落库的一条（转化、收入、15.4 都按去重后的数）。
- **15.3 归因**：Converting visit = 转化事件所在的访问（按 `(site_id, day, session_id)` ⨝ `t_visits`）；First visit = ⨝ `t_visitor_firsts`。
- **15.4 Not counted**：同一规则但 `verdict IN ('bot','suspect')`，按目标给条数、占比、最常见的 `bot_flags` 位与 `asn`。
- **15c / M4 用的「站点发过的事件」**：近 7 天 `event NOT IN (pageview, page_leave, outbound_click)` 的名字与条数（只数 clean，§14）。
- **M4a 页面预览**：近 7 天 pageview 的 path 里匹配该通配的 Top 5。

### 6.4 漏斗

- 计数单位：真人访客（`within = 7d`）或真人访问（`within = visit`），每步只算一次，且必须发生在上一步之后。
- 查询：逐步 CTE。`s1` = 区间内每个单位第一次满足第 1 步的时间；`s(i)` = `s(i-1)` 之后（同一访问 / 7 天内）第一次满足第 i 步的时间。
  8 步就是 8 层，每层按 `(site_id, event, ts)` 现有索引取事件。中位耗时用 `percentile_cont(0.5)` 取 `s(i) - s(i-1)`。
- 16.3 分组：第 1 步所在访问的 channel / device / country。
- **「计算中」**：先查 `t_report_cache`；未命中时在请求里同步算，设 `statement_timeout = 3s`。超时就转到后台任务继续算、写缓存，接口返回
  `{ "status": "computing" }`，前端每 3 秒轮询（设计稿 16c「可以离开，回来就有」）。
- **M5 预览**：同一查询，固定近 7 天、不分组、不进缓存。
- 被排除的那一行（「N 个 bot / suspect 访客开始了这个漏斗」）：同一查询换成非 clean，只算首尾两步。

### 6.5 留存

- 同期群 = `t_visitor_firsts.first_day` 所在周（周一起，UTC）；第 k 周回访 = 该访客在第 k 周有真人访问（`t_visits`）。固定最近 8 周，不受 W3
  区间影响（设计稿在界面上写明了）；筛选作用在**首次访问**上。
- Signed-in users 同理，换 `t_user_firsts` 与 `t_visits.user_id`；没有任何 `user_id` 时返回 `has_identify = false` → 17a。
- 17.2 新老访客：按天，`first_day = day` 为新，否则为老。
- 17.3：`first_channel` × 第 4 周是否回访，只取已有第 4 周的同期群。
- 站点第一条数据不足两个完整周 → `enough_history = false` → 17b。
- 结果进 `t_report_cache`（按周，已结束的周不变）。
- **已知限制**：visitor_id 是脚本写的一方 cookie，Safari / iOS 上 7 天不访问就会被清，第 2 周起回访偏低。界面已如实说明（17 的琥珀条）；
  不提供服务端写 cookie 的接入方式（用户 2026-12-04「3 不做」）。

### 6.6 最近 30 分钟（W4）

- **人数** = 最近 30 分钟内有 clean pageview 的去重 `visitor_id`；旁边单列非真人访客数（verdict ≠ clean 的去重 `visitor_id`）。
- **每分钟柱** = 每分钟有 clean pageview 的去重访客（`date_trunc('minute', ts)`），30 根，最后一根是正在进行的这一分钟（界面上半透明）。
- **Reading now** = 每个真人访客最近一条 pageview 的 path，按人数 Top 4；**Came from** = 他们当前这次访问的 `channel`（⨝ `t_visits`）。
- **Country**（2026-12-08 加，用户「来自哪个国家的数据，可以展示在此处吗？」→ 设计稿 W4 / W4b →「设计没问题」）= 同一批访客当前这次访问的
  `country`（同样 ⨝ `t_visits`，与 Came from 共用 `live_by_visit`，只差列与条数），按人数 Top 4；国家为 null 的照样是一行，前端写 Unknown。
  前端显示国家代码小标签 + 界面语言的国家名，不放国旗（Windows 不显示国旗 emoji，设计稿 Notes OPEN 39）。
- 只扫 `t_events` 最近 30 分钟：现有 `(site_id, event, ts)` 索引直接命中，且只落在当月分区，不需要派生表以外的新东西。
- **不受** W3 的区间与筛选影响（界面写明）；前端只在标签页可见时每 15 秒拉一次（`document.visibilityState`）。
- 服务端对同一站点的结果缓存 10 秒（进程内），多人同时开着看板也只查一次。
- **延迟**：边缘收到 → 队列 → 源站拉取（空闲退避 1 秒、每批 100 条，`config.rs`）→ 落库，正常几秒；界面说「约一分钟内出现」，留出队列积压的余量。
- 没有任何人 → `last_seen_at`（该站最后一条 clean pageview 的时间）→ W4a「Nobody right now · 上次是 …」。

## 7. 接口

全部在 `/api/sites/{site_id}/…`，登录且站点属于当前账号（沿用 `stats` 的鉴权）。请求 / 响应字段一律 snake_case；id 一律字符串。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `reports/pages` · `reports/sources` · `reports/audience` · `reports/quality` | `period_days`、`filter`；返回该页各区块。`quality` 另收 `crawler`（14.4 Pages 的卡片内筛选，见 §19） |
| GET | `reports/goals` | `period_days`、`filter`、`goal_id`、`by`(channel\|source\|campaign\|landing_page)、`credit`(visit\|first)；返回 tiles、daily、breakdown、not_counted、seen_events |
| GET · POST · PATCH · DELETE | `goals` · `goals/{goal_id}` | 规则 CRUD（GET 列表、POST 新建、PATCH 改名 / 规则 / 收入，类型不能改）；重名 → 40041 `ERR_GOAL_NAME_TAKEN`，找不到 → 40441 |
| GET | `events/seen` · `pages/seen?pattern=` | M4 / 15c / M4a 的候选 |
| GET | `reports/funnels/{funnel_id}` | `period_days`、`filter`、`by`(channel\|device\|country)；可能返回 `{ "status": "computing" }` |
| GET · POST · PATCH · DELETE | `funnels` · `funnels/{funnel_id}` | 2–8 步校验、重名 |
| POST | `funnels/preview` | 草稿步骤 → 近 7 天各步人数（M5） |
| GET | `reports/retention` | `who`(visitors\|users)、`period_days`、`filter` |
| GET | `reports/live` | 无参数；返回 `human_visitors`、`excluded_visitors`、`per_minute[30]`、`pages`、`channels`、`countries`（2026-12-08，`value` 可为 null）、`last_seen_at` |
| GET | `reports/dashboard` | 2026-12-08 起 04 用：`period_days`（不收筛选）；返回 `has_previous`（站点建得比上一周期早）、`visitors` / `from_search` / `from_ai`（本期与上期）、`conversions`（没有目标时 null，否则目标数与转化访客两期）、`channels`、`search_pages`、`movers`（What changed：`comparable` + `gaining` / `losing`） |

`stats/*` 给 04 用（第 2 期改动）：`stats/breakdown` 删除（三栏明细只在 14）；`stats/overview` 多回 `previous_pageviews` /
`previous_excluded_pageviews`（上一周期，04 那句「the period before」）；`stats/daily` 每天多一个 `unusual`（`UnusualDayRule`，04 图上的琥珀点；
14.1 的 `daily` 是同一形状 `TrendDay`）。2026-12-08 起 04 不再调 `stats/pages`、`stats/sources`（Top pages / Sources 被 Search landing pages / Channels
取代，数据走 `reports/dashboard`），两个接口同日删除（用户「不再调用的接口可以删除」）；`stats/*` 现在只剩 overview · daily · quality。

**套餐**：内测期间目标 / 漏斗数量不限（用户「3 内测期间不限」）；内测后限不限，内测结束再定（用户 2026-12-04「1 内测后再定」）。CRUD 里预留一个「数量上限」检查点，它先看免费内测开关
（`modules/billing/free_beta.rs` 的 `FreeBeta::is_on()`；约定：新的付费 / 限额校验都先看它），现在恒放行。

## 8. 回填与重建

新命令 `uvmeter rebuild-derived --from <date> --to <date> [--site <id>]`（`DerivedRebuilder`；不填 `--site` = 这些天里有事件的所有站点）：

1. 按天给 `t_events` 补 `referrer_host / browser* / os* / device`：按「不同取值」批量 UPDATE（一天里不同的 UA × 屏宽、来源 × 主机只有几百种），
   规则与消费端是同一套（`ReferrerHost`、`UserAgentReader`、`DeviceClassifier`）；
2. 按天把全部访问分批交给 `VisitProjector.refresh`（同时重算其中访客的首访）。

可反复跑，与消费并行不冲突（重算本就幂等）。上线顺序：迁移 → 发新消费端 → 对上线前的日子跑本命令（写线上库，由用户执行）。
`t_user_firsts` 在第 5 期（17 Retention）再加。

## 9. 代码落点

**后端**

- `uvmeter-core`：`classify/channel.rs`（`ChannelClassifier` + 站点表）。
- `uvmeter-server`：
  - `entity/`：`t_visits.rs`、`t_visitor_firsts.rs`、`t_user_firsts.rs`、`t_goals.rs`、`t_funnels.rs`、`t_report_cache.rs`；`t_events.rs` 加列。
  - 迁移按期各加一个；第 1 期是 `migration/m20261204_000002_visits.rs`。
  - `modules/event`：`EventRow` 加派生字段；`user_agent.rs`（`UserAgentReader`，uap-core 规则复制在 `assets/uap-core/`）。
  - `modules/visit`（第 1 期新增）：`VisitProjector`（整行重算派生表，唯一写入方）、`DerivedRebuilder`（回填命令）。
  - `infra/partition.rs`：`MonthlyPartitionMaintainer`（原 `EventPartitionMaintainer`，现在管 `t_events` 与 `t_visits`）；
    `infra/sql.rs`：`SqlQuery`（WITH 子句与按行取回，原在 `StatsRepository` 私有，现共用）。
  - `modules/report`（第 2 期新增，原计划放 `modules/stats`；报表与 04 看板因不同原因变化，所以分开）：`filter.rs`（`ReportFilter`、
    `FilterDimension`、`ReportScope`）、`report_repository.rs`、`service.rs`、`controller.rs`、`live_cache.rs`（W4 的 10 秒进程内缓存）。
  - `modules/stats`：`EventWindow`（事件查询的范围，可带筛选的会话子查询；04 与 14 共用）、`unusual.rs`（`UnusualDayRule`，04 与 14 共用）、
    `StatsService::exclusion_breakdown`（14 的三栏明细）。
  - 新模块 `modules/goal`、`modules/funnel`（各自 domain / repository / service / controller / `router()`），都从 `report::filter` 取筛选。
  - 留存放 `modules/report`（只读，无定义）：`retention_repository.rs`、`retention_service.rs`（第 5 期）。
  - `cli.rs`：`rebuild-derived`。
- 依赖：新增 `uaparser`（ADR 0001 已列为「后续再接」）；`params_hash` 用 workspace 已有的 `sha2`。

**前端**（照 meme 与 `docs/standards/coding.md`「前端」：routes 只做路由，pages 入口，repositories → stores）

- 路由：`_console/sites/$siteId/{pages,sources,audience,quality,goals,funnels,retention}`，search 用 zod 校验 `period_days` 与 `filter[]`。
- `src/pages/SiteReport/`（11–14 一个页面、数据驱动，和设计稿同构）、`SiteGoals/`、`SiteFunnels/`、`SiteRetention/`。
- 04 顶部加 `LiveCard`（W4，`stores/live` 的 `LiveStore`：15 秒轮询、页面不可见时停）。
- 共享组件：`ReportHeader`（W3，含筛选胶囊）、`ReportTable`（真 `<table>`、可排序、行 → 筛选、FEW VISITS / MOSTLY NOT HUMAN）、
  `VerdictSummary`（判定条 + 四格，04 与 14.1 共用）、`LoadFailedNotice`、`SiteNotFound`（04 / 05 / 11–14 共用，原先各写一份）。
  地址里的周期与筛选：`core/report/report-search.ts`；值的显示名：`core/report/report-labels.ts`。
- `repositories/reports`、`repositories/goals`、`repositories/funnels`（zod schema 与接口同为 snake_case）；
  `stores/report`、`stores/goals`、`stores/funnels`，在 `RootStore` 装配。
- 侧栏：`SITE_PAGES` 等价物放 `src/core/site/site-pages.ts`，侧栏、面包屑、路由共用一份（设计稿 MainV2 的同一决定）。

**公开页**：15a / 17a 链到安装指南新增的「Goals & events / Signed-in users」一节。06 是公开页，按 `docs/standards/seo-geo.md` 先定
SEO 再改，并且与 Goals 同版上线；其它公开页零差异。

## 10. 性能与扩容

| 量级（单站 90 天） | 做法 |
|---|---|
| ≤ 200 万次访问（现在的最大套餐） | 本文方案：派生表 + 索引；11–14 / 15 目标 p95 < 1.5 s；漏斗 / 留存走缓存 |
| 报表 p95 持续 > 1.5 s | 对「已结束的日子 × 不带筛选」加日汇总表（只给 11–14 的无筛选视图），筛选视图仍走 `t_visits` |
| 单站每天千万级事件，或需要大量即席分析 | ADR 0001 的预案：给 `EventStore` 加 ClickHouse 实现，报表查询迁过去；派生表的定义照搬 |

上线前用本地 compose 灌一份「Business 上限」体量的假数据（`fixtures/` 生成器）量一次 11–14、目标、漏斗、留存的耗时，写进本文附录再定是否需要日汇总。

## 11. 分期

每期都是「后端 + 前端 + 设计稿对应屏」一起交付；门禁：typecheck、生产构建、`make lint`；建表与接口类改动在本地 compose 上跑一遍真实请求
（AGENTS.md「硬约束」：不做 TDD，但落库 / 接口保留运行时验证）。

1. **底座**（2026-12-04 完成，本地验证见 §4）：`t_events` 加列、`t_visits`、`t_visitor_firsts`、渠道规则、UA 解析、消费端投影、回填命令。
   （没有界面变化。`ReportFilter` 挪到第 2 期，跟第一个用它的报表接口一起写，免得先写出没人用的代码。）
2. **11–14 + W4**（2026-12-05 完成，本地 compose 用 7 天假数据逐个接口与页面验证过）：四个报表接口 + `SiteReport` 页 + W3；
   04 顶部的最近 30 分钟（`reports/live` + `LiveCard`）；04 收短（§12.2）。与设计稿的出入见 §13。
3. **15 Goals**（2026-12-05 后端与控制台完成，本地 compose 用 14 天假数据逐个接口与 15 / M4 各状态验证过）：`t_goals`、CRUD、
   `reports/goals`、`events/seen` · `pages/seen`；15 页与 M4–M4c。06 新增「Goals & revenue」一节（`#goals-and-events`，选词
   `docs/seo/2026-12-05-goals-serp.md`，2026-12-05 用户确认后写完，与 15 同版上线；其它公开页零差异）。与设计稿的出入见 §14。
4. **16 Funnels**（2026-12-05 后端与控制台完成，本地 compose 逐个接口与 16 / M5 各状态验证过，计数与手写 SQL 逐数对上）：`t_funnels`、
   `t_report_cache`（`report::report_cache::ReportCache`，第 5 期留存复用）、CRUD、`funnels/preview`、`reports/funnels`；16 页与 M5–M5c。
   没有公开页改动（公开产物零差异）。与设计稿 / 本文的出入见 §15。
5. **17 Retention**（2026-12-05 后端与控制台完成，本地 compose 用 10 周假数据逐个接口与 17 / 17a / 17b / 在算 / 筛选验证过，同期群的格子与手写 SQL 对上）：
   `t_user_firsts`（`VisitProjector` 写、`rebuild-derived` 回填）、`reports/retention`（两块缓存）；17 页。06 的 identify 一节本来就有，没有公开页改动
   （公开产物零差异）。与设计稿 / 本文的出入见 §16。

## 12. 用户的决定（2026-12-04「1 内测后再定 2 可以 3 不做 4 按你的顺序」）

1. **内测后**目标 / 漏斗是否按套餐限量：内测结束后再定；CRUD 里的检查点照 §7 先留着、恒放行。
2. **04 收短**：04 的 Traffic quality 只留判定条、四张判定卡、一行「非真人占比（含上期）」和去 14 的链接；按来源 / 页面 / 国家的
   真人占比、异常日列表、爬虫名、被判原因、来源网络都只在 14（设计稿 `1796375923-24ff`）。按天曲线上的异常日琥珀点保留。
   实现时 04 的前端相应删掉这些区块（第 2 期已做：`QualityBreakdown`、`BreakdownList` 删除，`stats/breakdown` 接口删除，§7）。
3. **Safari 回访**：不做服务端写 cookie 的接入方式；17 继续如实说明第 2 周起偏低。
4. **分期**：照 §11，底座 → 11–14 + W4 → 15 → 16 → 17。

## 13. 第 2 期与设计稿的出入（2026-12-05，回写设计稿 Design notes）

1. **11.4 外链、14.2 异常日、14.4 三栏的行不能点成筛选**：外链 / 天 / 信号 / 网络 / 爬虫不是访问级的维度，放进跨报表筛选里
   11–13 会全空（§6.1 只给 14 的 `flag` / `network` 先不做）。
2. **14.4 Networks 没有 HUMAN SHARE 列**，换成 TYPE（是不是数据中心）：明细只统计 bot / suspect，拿不到「这个网络的真人浏览」。
3. **13.3 不展开浏览器 / 系统版本**：`t_visits` 没有版本列。
4. **13.2–13.5 只列有真人访客的行**（这几张表没有 HUMAN SHARE 列，0 个真人的行只是噪音）。
5. **W3 没有「+ Filter」按钮**：筛选只从表格的行点出来（每个可筛的值都在某张表里有一行），胶囊上 ✕ 去掉。
6. **W4「updated …」写绝对时刻**（`updated 3:12 am UTC`），不是「4 seconds ago」：后者要每秒重绘，15 秒一刷的卡片写时刻同样说清新不新。
7. **14.2 最多给 7 个异常日查原因**（每天 3 条小查询）；更多的异常日仍在 14.1 图上标出。
8. **12.4 没有 Meta · fbclid 一行**：Facebook 给自然分享的链接也加 fbclid，单看它会把自然流量记成广告（§5 已定）。

## 14. 第 3 期与设计稿 / 本文的出入（2026-12-05，回写设计稿 Design notes）

1. **列名 `pattern`**（§3.4 原写 `match`）：`match` 是 Rust 关键字，实体字段要写成 `r#match`，改名省事；接口字段同名 `pattern`。
2. **M4b 第一条**原文「The goal and its numbers leave Goals, Funnels that use it, and filters」改为「The goal and its numbers leave Goals.」：
   漏斗（§3.5）存自己的步骤、不引用目标，目标也不是筛选维度，删目标只影响 15。
3. **15b 以前有过、这段时间没有**：设计稿只有「…, or before.」（从来没有）一句；接口多回 `last_converted_at`，有过时说
   「The last one was on {日期}.」，不说成从来没有。
4. **选中的目标不进地址**：目标 id 是 64 位雪花，TanStack 默认的查询串解析会把纯数字读成 JSON 数字丢精度；选中放在 `GoalsStore`，
   周期、筛选与 15.3 的两组页签（`by` / `credit`）在地址里，侧栏切到 11–14 时只带周期与筛选。
5. **「站点发过的事件」只数 clean**（§6.3 原文没说）：bot 刷出来的事件名不该出现在「Make it a goal」里。
6. **15.3 First visit 的基数只算真人访客**：分母是区间内的真人访客按首访来源分组，与 Converting visit 同一个口径。
7. **令牌 `up`**（KitV2 01 已有，代码里原先没用到）：磁贴的 ▲ 用它，▼ 用 `red`。
8. **币种下拉**只列常用 9 种（USD EUR GBP CAD AUD JPY CNY INR BRL）；后端接受任何 3 位大写代码。
9. **15.4 的行不能点**：同 §13.1，「被排除」不是访问级维度。
10. **06 那一节叫「Goals & revenue」**（§9 原写「Goals & events」）：目录项与稿一致；锚点仍是 `#goals-and-events`（15a 已链）。
    示例代码 `uvmeter.track(…, { revenue, currency })` 在 06、15a、M4 三处同出 `TrackSnippet`。

## 15. 第 4 期与设计稿 / 本文的出入（2026-12-05，回写设计稿 Design notes）

1. **步骤字段 `pattern`**（§3.5 原写 `match`）：同 §14.1，与目标同名。
2. **`within = visit` 也按真人访客计数**（§6.4 原写「真人访问」）：设计稿 16.1 / 16.2 写的都是「human visitors」；同一访客的几次访问
   各走一遍时只算一个人，否则完成率的分子分母单位不一。访问只决定「后面的步骤要在同一次访问里」。
3. **筛选（W3）只落在第 1 步**：后面的步骤可能在另一次访问里（7 天漏斗），筛的是「从哪儿进来的人」。
4. **后面的步骤也不越过区间的最后一天**：区间外的事不算这个区间的（7 天漏斗在区间末尾进来的人，完成率会偏低一点，这是如实的）。
5. **16.3 一行 = 加上这个筛选后的漏斗**：第 1 步按「值 × 访客」各取最早一次，同一个访客从两个渠道进来过就在两行里都算。
   这样点一行加筛选后，磁贴与 16.2 的数恰好等于那一行（按访客最早那次归一行就对不上）。值为空的一行显示 Unknown、灰色排最后、不能点。
6. **缓存不「合并今天」**（§3.6 原写只缓存已结束的日子、今天现算再合并）：漏斗的计数不可加（同一访客跨天只算一次），合并不出正确的数。
   改为缓存整个区间：已结束的区间一直有效；含今天的 5 分钟内算新，过期了先给旧数、后台重算（「stale-while-revalidate」）。
   每块最多等 3 秒，算不完回「计算中」（不用 `statement_timeout` 打断再重来：后台任务接着同一条查询算完写回）。
   认领用 `ON CONFLICT … DO UPDATE … WHERE` 原子完成，同一块只有一个请求在算；算了 2 分钟还没写回的当作丢了、可重新认领；失败的 1 分钟内不重试。
7. **缓存表**：雪花 `id` 主键 + `params_hash` 部分唯一索引（只看未删除的；§3.6 原写复合主键），多 `subject_id`（漏斗 id，改 / 删漏斗时按它软删旧结果，
   不靠清理任务）与 `error`（最近一次失败原因，只进日志）。缓存键里还带一个算法版本号（`FunnelService::ALGORITHM`），改了算法上线后旧结果自然作废。
8. **一个报表接口给齐整页**：`GET reports/funnels?period_days=&filter=&funnel_id=&by=`（§7 原写 `reports/funnels/{funnel_id}`），回所有漏斗的磁贴
   （每格本期 + 上期）、选中漏斗的 16.2 / 16.3、上一周期的起止日期（磁贴的「vs …」由后端给，前端不按「今天」再推一遍）、没有漏斗时的起步漏斗；
   「计算中」按块标在 `computing` / `breakdown_computing` 上，不是整个响应换成 `{ "status": "computing" }`（已经算好的磁贴照常显示）。
9. **16a 起步漏斗**的取法（设计稿只有一个样例）：最热的落地页 → 再取两个热门页面凑步 → 站点的第一个目标收尾（没有目标时全用页面，叫「Top pages」），
   7 天内，近 30 天的数据；拼不出两步时不给起步漏斗，只留「Build a funnel」。建起步漏斗失败的原因就地显示在按钮下面（不用 toast）。
10. **数量上限检查**抽成 `billing::rule_limit::RuleLimit`，目标与漏斗共用（原来是 `GoalService` 里的私有方法）；仍先看 `FreeBeta`，现在恒放行。
11. **16e 的文案**用 11–15 共用的 `LoadFailedNotice`（「…Your data is safe — collection keeps running.」），不另写「Your funnels and events are safe.」。
12. **磁贴还在算时**数字写「…」、那一行写「Working it out…」（设计稿没画单格计算中）；涨跌比的是完成率（设计稿 `renderVals` 同此）。
13. **16b 只说后续步骤**：第 1 步就没人时不出 16b（磁贴已是「0 of 0」）；相近页面取近 30 天、路径开头一样的（与 15b 同一条 `GoalRule::similar_prefix`）。

## 16. 第 5 期与设计稿 / 本文的出入（2026-12-05，回写设计稿 Design notes）

1. **`t_user_firsts` 与 `t_visitor_firsts` 共用一条写入路径**：`visit::domain::Who`（Visitors / Users）给出首访表名与身份列，`VisitProjector`
   对两者跑同一段「取真人访问 → 窗口取首访来源 → upsert / 软删」，不按表各写一份。`t_visits` 加部分索引 `t_visits_site_user_day_idx`
   （`user_id IS NOT NULL`）：重算某个用户要找他跨所有月分区的访问，绝大多数访问没有 `user_id`，索引几乎不占地方。存量照旧用 `rebuild-derived` 回填。
2. **缓存分两块、各是整块结果**（§6.5 原写「按周，已结束的周不变」）：同 §15.6，去重的人数不能按周相加。同期群（17.1 + 17.3）一块、
   按天（17.2）一块：同期群不受周期影响，切 7 / 30 / 90 天只重算按天那块。两块各自可能「计算中」（`cohorts_computing` / `daily_computing`），
   前端与 16 共用 `ComputingPoller` 每 3 秒静默再问；同期群在算时画「Working out who came back…」（设计稿 17–17d 没画这一态）。
3. **残缺的首周不当同期群**：同期群从站点第一个**完整**周（周一）起算；首周之前就来了的人有真实的首访日、不会被当成新人。
   `ready_on` = 第一个完整周的周一 + 14 天（首周 + 它的第 1 周，§6.5「不足两个完整周 → 17b」），17b 的「on Dec 14」就是它。
4. **每行最后一格是本周（还在进行）**：设计稿同样画了、没区分；照画，但悬停写「so far … (still running)」，图例下面加一句
   「The last cell in each row is this week, still filling in」，免得把还在长的数读成下滑。
5. **All cohorts 行只平均已过完那一周的同期群**（设计稿「Average of the cohorts that reached week k」）：把还在进行的周算进去会把平均拉低，
   所以最右一两列常是空的。加权平均（回来的人合计 ÷ 同期群人数合计），不是各行百分比的平均。色阶的顶取平均行最高值 × 1.1（设计稿同此），不拿单格。
6. **17.3 只取第 4 周已过完的同期群**（图注写「the newest cohorts with a finished week 4」）；还没有时整块换成一句「Shows once a cohort has finished
   its fourth week back」。表格用 11–15 共用的 `ReportTable`（真 `<table>`、可排序、点行加 `channel:` 筛选、人数 < 30 标 FEW VISITS），不另画一份。
7. **筛选怎么落**：同期群套在**首次访问那一行**（首访表的 `first_seen_at` 对上 `t_visits.started_at`，再套 `ReportScope::visits`），所以全部维度
   都能筛（含 Page 的 EXISTS），不只首访表里存的四列；「之后回没回来」不套筛选。17.2 设计稿没说，按 11–14 的口径套在当天的访问上。
8. **Safari 的比例**＝同期群里首访用 Safari 或 iOS 浏览器的人（uap-core 的 `Safari*` 或系统 `iOS`）；不到 1% 时不出琥珀条。
   Signed-in users 页签不出这条（设计稿同此）。
9. **17a 时不算同期群**（站点还没有任何 `t_user_firsts` 行），17.2 照常画（全是 0 时就是空图）；17a 里的写法直接用安装指南的同一份
   `DocsContent.IDENTIFY_CODE`（设计稿样例 id `u_8421`，指南里是 `user_8213`，以指南为准，两处不各写一份）。
10. **06 没有改**：§9 写的「安装指南新增 Signed-in users 一节」在第 3 期之前就已经有了（`#users`：identify / reset 的写法与「别传邮箱」），
    17a 直接链到 `/docs/install-analytics-script#users`；锚点挪成 `DocsContent.USERS_ID` 常量与 15a 的同一个做法。公开产物零差异（14 个文件逐个比对）。
11. **接口** `GET reports/retention?who=&period_days=&filter=` 一次回齐（§7 同）：`has_identify`、`history_from`、`ready_on`、`enough_history`、
    `this_week`、同期群（每行 `week` / `size` / `returned[]`，`returned` 只到已开始的周）、`safari_share`、17.3、按天。`who` 不认识回 400。

## 17. 事件去重键（2026-12-07，上线后补）

起因：meme 接入转化事件时发现 `purchase` 会在结账弹窗与付款回跳的账号页各发一次（GA4 靠 `transaction_id` 去重，我们原来不去重，收入会翻倍）。
用户「Uvmeter 是不是也可以去重」→「transaction_id 还不如有 key，采用更通用的写法」。

1. **写法**：`uvmeter.track(name, props, { key })`，第三个参数，不占 `props.key`（站长的属性里很可能本来就有叫 key 的东西）。任何事件都能带，
   不限购买。SDK 截在 64 字、空串当没传（`Tracker.cleanKey`）；边缘 `IngestEvent::validate` 超长 / 空串丢整条。
2. **契约**：`IngestEvent` 加可选 `key`，`QueuedEvent::SCHEMA_VERSION` 1 → 2（v1 消息反序列化成 `None`，源站兼容新旧）；落库列 `t_events.dedupe_key`
   （迁移 `m20261207_000001_event_dedupe_key`，可空、只改目录），部分索引 `t_events_site_event_dedupe_key_idx (site_id, event, dedupe_key, id) WHERE dedupe_key IS NOT NULL`。
   发版顺序照旧 backend → edge（边缘先发会写出 v2，旧源站不认、不 ack）。
3. **规则**：同站点、同事件名、同键只算最早落库的那条（比雪花 `id`）。不限时间窗：上一周期记过的，这一周期的重复也不算；不看判定：
   第一条被判 bot 的，后来的 clean 重复不顶上来。同一笔订单的 `begin_checkout` 与 `purchase` 用同一个键不会互相吞（事件名不同）。
4. **在出报表时去重，不在入库时挡**：分区表的唯一约束必须带 `ts`，跨月挡不住；原始事件全留，15.4 和排查都看得到每一条；规则以后要改不用回填。
   实现是 `GoalReportRepository::matching` 里一个 `NOT EXISTS`（`first_of_key`），目标的每条查询都从它出发。
5. **只作用于目标（15）**：漏斗按访客 / 访问每步只算一次，留存按人，重复事件本来就不影响；11–14 不数自定义事件。
6. **界面没改**：控制台 M4 / 15 空状态的示例代码仍是不带键的写法（改要先过设计稿）；文档「Goals & revenue」#counting 讲了 `key`。

## 18. AI 渠道（2026-12-07，待设计稿确认）

起因：英文长尾调研（`docs/seo/2026-12-07-en-home-longtail-serp.md`）里「track ChatGPT / AI referral traffic」有中等需求、第一页能进中小厂，
但现在 `chatgpt.com` 落 Referral、`perplexity.ai` 落 Search，报表回答不了「AI 带来了多少人」。用户「4 做」。

1. **新渠道 `AI`**（`Channel::Ai`，线上值 `"AI"`，界面同名；中文也叫「AI」）。判定顺序 Paid → Email → Social → **AI** → Search → Referral → Direct：
   AI 广告带 `utm_medium=cpc` 仍算 Paid；放在 Search 前面，`perplexity.ai` 从搜索表挪过来。
2. **怎么认**：来源主机后缀匹配一张 AI 助手表（`chatgpt.com`、`chat.openai.com`、`perplexity.ai`、`gemini.google.com`、`copilot.microsoft.com`、
   `claude.ai`、`chat.deepseek.com`、`chat.mistral.ai`、`grok.com`、`meta.ai`、`you.com`、`phind.com`、`poe.com`、`kimi.com`、`doubao.com` 等，
   写码时逐个核对这些产品外链实际带出的 referrer）；或 `utm_source` 是 AI 助手自己加的值（ChatGPT 外链会带 `utm_source=chatgpt.com`，
   只看 referrer 会漏掉被浏览器去掉 referrer 的点击）。表与 `SEARCH_HOSTS` 同样是静态数据、只做后缀与小写比较（core 编进 wasm）。
   `gemini.google.com` 不会被 `SEARCH_BRANDS` 的 google 抢走（品牌前只允许 `www` / `m` / `l` / `lm`），AI 又排在 Search 前。
3. **契约变更**：`t_visits.channel` 多一个取值。旧前端遇到 `AI` 只是多一行（值是后端给的字符串、前端不枚举渠道），所以顺序是 backend 先发；
   前端改的只有文档「Traffic sources」的渠道表与 12 Channels 页脚的说明句（`report-sections.ts`）。
4. **存量**：派生表要重算，旧访问才会从 Referral / Search 挪到 AI：发版后由用户跑 `uvmeter rebuild-derived`（写正式库，代理只给命令）；
   不跑的话只有新访问进 AI，图表上会在发版日出现一个台阶。报表缓存（`ReportCache`）5 分钟内自然过期。
5. **诚实边界**：只认得出「点了 AI 助手里的链接」带来的访问；AI 爬虫抓页面不执行脚本，本来就不进报表（爬虫识别工具页要写明，用户同日确认）。
   被 AI 应用内置浏览器去掉 referrer、又没带 UTM 的点击仍是 Direct，文档照实写。
6. **设计稿**：12 Sources 的 Channels 表加一行 AI、页脚说明句补上；文档 Traffic sources 的渠道表加一行（照 06 版式、不另画）。

**实现**（2026-12-07）：
- `uvmeter-core` 的 `ChannelClassifier::AI_HOSTS`（后缀匹配；`utm_source` 小写后等于其中某项也算 AI）：`chatgpt.com`、`chat.openai.com`、
  `com.openai.chatgpt`（ChatGPT 安卓应用的 `android-app://` 来源）、`perplexity.ai`（已从 `SEARCH_HOSTS` 移出）、`gemini.google.com`、`copilot.microsoft.com`、
  `claude.ai`、`chat.deepseek.com`、`chat.mistral.ai`、`grok.com`、`meta.ai`、`you.com`、`poe.com`、`kimi.com`、`kimi.moonshot.cn`（Kimi 旧地址）、`doubao.com`。
  与上文的出入：`phind.com` 没放（Phind 2026-01 停服）；不放整个 `openai.com`（官网与开发者文档）。
- 同处加了 `medium_known` / `closest_medium`（编辑距离 ≤ 2，且不超过候选长度的一半，免得短词乱给建议），给工具页用。
- 公开接口 `GET /api/tools/channel?url=`（`modules/tool`，不要登录、不读库）：`PageUrl::parse` → `ChannelClassifier`（`referrer_host` 恒空），
  回 `{ channel, medium_known, medium_suggestion }`；`url` 解析不出主机或超过 2048 字节回业务错误 `40051 ERR_TOOL_URL_INVALID`。
- 单元测试：仓库禁自由函数（`#[test]` 函数也算），渠道用例写成 `ChannelClassifier` 方法上的文档测试，`cargo test -p uvmeter-core` 会跑。

## 19. 14.4 Pages：bot 与爬虫打开了哪些页面（2026-12-08，已实现）

起因：用户「关于数据分析里面，加上 1. 可以看下 bot 爬取的页面有哪些」；设计稿（AnalyticsReport 14.4 Pages / 14c / 14d、KitV2 11）用户「可以」，
Design notes OPEN 20–23 全按建议。

**口径**：`t_events` 里 `event = pageview`、`verdict IN ('bot', 'crawler')`（suspect 不算，可能是真人），按 `path` 分组；时间范围与 W3 筛选照常作用
（同 14 的其他区块，经 `EventWindow` 的会话子查询）。前 5 页单列 + 「Other pages」一行（与同一张卡的 Crawlers / Networks 同一条规则）。

**列**：PAGE · PAGEVIEWS（bot + crawler）· BOT / CRAWLER（两色条 + 「bot / crawler」两个数，不可排序）· MOSTLY FROM。MOSTLY FROM = 这一页最大的单一来源：
bot 合起来算一个、只写「bot」（OPEN 22：不带网络）；爬虫写 `CrawlerCatalog` 认出的名字；名录外的（含 UA 归并出的长尾）写「Other crawlers」，
它的量 = 这一页 crawler 总数减去认出名字的部分。同票按 bot → 名字升序 → Other crawlers。不标 FEW VISITS；行不能点。

**卡片内的爬虫筛选**（14d）：Crawlers 一栏点一个叫得出名字的爬虫 → 切到 Pages、页签下出胶囊「Crawler is X ✕」+ 常驻「This card only · not a site-wide filter」；
点胶囊清掉，仍停在 Pages。列变成 PAGE · PAGEVIEWS · SHARE（占这个爬虫浏览的比例，crawler 色）。选中的爬虫在地址栏 `?crawler=<名字>`（OPEN 21，同 15 的页签）：
刷新不丢；切周期 / 去筛选时保留；侧栏切到别的报表不带走（侧栏只认周期与 W3 筛选）。它**不是** W3 筛选：爬虫是事件级的，放进 W3 会让 11–13 全空（§13 第 1 条）。
Crawlers 的占比条同日改成 crawler 色；Why flagged / Networks / Pages 的行不能点。

**实现**：
- 接口：挂在 `GET reports/quality` 上，多收 `crawler`、多回 `bot_pages`（不另开端点）：照 15 的页签——页面状态在地址里、跟着整页一个请求（§6.2），
  前端只换爬虫时静默重拉（`ReportStore.load` 判断「只差爬虫」就不回加载态）。响应
  `bot_pages: { crawler: string | null, rows: [{ is_other, path, bot_pageviews, crawler_pageviews, mostly_from: { verdict: "bot" | "crawler", name } | null }] }`；
  带 `crawler` 时 `bot_pageviews` 恒 0、`mostly_from` 恒空，`crawler` 回名录里的写法。
- `crawler` 校验：`QualityQuery::crawler` 在 `CrawlerCatalog::entries()` 里按名字找（不分大小写；不加到 core 上，免得为浏览器用不到的查找重编入库的 wasm），只认名录里的名字（「Other crawlers」不是一个爬虫，那一行不能点）；认不出回 `ERR_COMMON_INVALID`
  （同 `ReportFilter::parse` 对未知维度的处理），前端显示「加载失败」。空串当没给。
- 查询（`StatsRepository`）：`bot_page_counts`（按页计数 + 前 5 / 其他，精确）；不筛爬虫时再对这 5 页跑 `crawler_page_user_agents`（「页 × UA」，
  与 Crawlers 的 `crawler_user_agents` 共用 `crawler_ua_query`，同一个 500 条 UA 上限、长尾归并成 NULL）算 MOSTLY FROM。筛爬虫时先取整站爬虫 UA，
  在 `BreakdownAssembler::user_agents_of` 里用名录挑出这个爬虫的 UA，再 `bot_page_counts(window, Some(uas))`——名录的子串匹配只有 core 一份，不在 SQL 里重写；
  归并掉的长尾认不出名字，所以筛选后的合计与 Crawlers 那一行相等。「前 N + 其他」抽成 `StatsRepository::top_with_other`，Networks 与 Pages 共用。
- 不放进 `StatsService::exclusion_breakdown`：那个也给 14.2 每个异常日各跑一遍，页面用不上；单独的 `StatsService::bot_pages`。
- 空状态：一条都没被标记 → 14b Nothing flagged（Crawlers 同步改成这样，原来一律是 No crawlers）；有标记但没有 bot / 爬虫执行脚本 → 14c；
  按爬虫筛选后一页都没有（换了周期 / 筛选或手改地址才会出现，设计稿没画）→ 「X didn’t run the script in this period」。
- 14b No crawlers 的正文由「visited」改成「ran the script」（OPEN 23，中英同批）。
