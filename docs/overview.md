# 项目概览

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。

## 是什么、叫什么

只算真人的网站统计 + 转化追踪（无效流量识别；AdSense 防护在规划中，上线前对外不提，见 `docs/product.md`）。功能参考 [qiayue/pvuv.ai](https://github.com/qiayue/pvuv.ai)，但**公开页不得使用 pvuv.ai 的名字与域名**（那是原作者在运营的真实产品）。

代码、包、环境变量、Cloudflare 资源名一律用 `uvmeter`（2026-12-03 由 `pvuv` 全量改名；环境变量前缀 `UVMETER_`）。
只有指向参考项目 pvuv.ai 的地方保留原名（仓库目录仍叫 `pvuv`）。主站域名 `uvmeter.ai`，API `api.uvmeter.ai`，嵌入代码 `https://in.uvmeter.ai/insight.js`
（2026-12-03 定，见 `docs/design.md`「设计稿里已被后来的决定取代的内容」）。

产品规则（口径、订阅、保留、邮件等）见 `docs/product.md`。

## 结构

选型与约束：`docs/adr/0001-rust-stack.md`（数据访问改 SeaORM 见 `docs/adr/0002-seaorm.md`）。

- `crates/uvmeter-core`（边缘与源站共用，可编译到 wasm）
- `crates/uvmeter-edge`（Cloudflare Worker，workers-rs）
- `crates/uvmeter-infra`（与业务无关的基建：Cloudflare、Google、雪花 id、Waffo 协议；认识业务的封装留在 server）
- `crates/uvmeter-server`（axum 源站，二进制 `uvmeter`；计费在 `modules/billing`，Waffo 准备步骤见 `DEPLOY.md` 4b；
  公开工具页的接口在 `modules/tool`（不要登录、不读库，如 `GET /api/tools/channel` 判 UTM 链接的渠道，规则取自 core 的 `ChannelClassifier`））
- `crates/uvmeter-wasm`（浏览器里用的 core 薄绑定，wasm-bindgen：工具页 T4 的爬虫检查器调 core 的 `CrawlerMatcher` / `CrawlerCatalog`，
  2026-12-07。`make wasm` 生成到 `frontend/src/core/wasm/` 并入库，前端经 `core/tools/crawler-check.ts` 懒加载；过期由 `make wasm-check` 拦）
- `frontend/`（TanStack Start 控制台 + 落地页；见 `docs/frontend.md` 与 `docs/standards/coding.md`「前端」）
- `packages/`（`@uvmeter/ioc`、`@uvmeter/http-client` 自 meme 仓移植；`@uvmeter/sdk` 是自研采集脚本 insight.js，由边缘 Worker 作静态资源托管，上报字段与 `uvmeter-core` 的 `IngestEvent` 一一对应）

## 线上

backend → Railway，数据库 → Supabase（session 模式连接串），前端与边缘 → Cloudflare Workers。一次性准备、环境变量、发版顺序与回滚见 `DEPLOY.md`；
发版规则见 AGENTS.md「硬约束」的「正式发布由用户执行」。

## 登录

2026-12-05 用户「添加邮箱注册和登录的能力」→「邮箱 + 密码」「算同一个账号」「注意接入 cloudflare 的防刷机制」，设计稿 02 / 02f–02s：

- Google 与邮箱 + 密码两条路，**一个邮箱一个账号**（`t_users_email_key` 按 `lower(email)` 唯一；Google 按 sub 认不出再按邮箱认，
  认到还没确认邮箱的账号时作废其密码，防抢注劫持）；
- 邮箱登录在 `modules/auth` 的 `EmailAuthService`（密码 Argon2id、邮件链接令牌 `t_auth_tokens`、
  按邮箱限频 `t_auth_throttle`、Cloudflare Turnstile 服务端校验），不暴露谁有账号（注册 / 忘记密码一律回「收到了」）；
- 链接令牌放在 `#token=` 片段里（`frontend/src/core/auth/link-token.ts`）；本地用 Turnstile 公开测试密钥（`docker/.env.dev.example`）。
- 界面语言（2026-12-07 i18n 第 3 期，系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：`t_users.locale`（`en` / `zh`，NULL = 没选过，
  取值只在应用层 `AccountLocale` 校验；迁移 `m20261207_000002_user_locale`）；`GET /api/auth/me` 的 `user.locale`，`PATCH /api/auth/me {locale}` 改它
  （非法取值回 40005 `ERR_AUTH_LOCALE_INVALID`）。注册 / 登录 / 忘记密码 / 再发确认信的请求体可带 `locale`：注册时写进新账号（Google 首次登录建号为 NULL），
  三封账号邮件（`AuthMailer`，英文 + 简体中文）按「账号上的 → 请求带的 → 英文」选语言。⚠ `.env.dev` 若配了 `UVMETER_EMAIL__*`，本地注册会真的发信；
  只想看信的内容时不配它，信写进日志。
- 任何邮箱已验证的 Google 账号都能登录（2026-12-03 去掉了允许邮箱名单，见 `docs/design.md`「设计稿里已被后来的决定取代的内容」）。

## 站点报表（11–17）

11–17：报表、目标、漏斗、留存。系统设计：`docs/design/2026-12-04-site-reports.md`（已确认，按 §11 分期）：

- 第 1 期底座、第 2 期 11–14 + W4 已完成；
- 第 3 期 15 Goals 已完成（`modules/goal`、`pages/SiteGoals`，连同 06 安装指南的「Goals & revenue」一节，同版上线）；
- 第 4 期 16 Funnels 已完成（`modules/funnel`、`pages/SiteFunnels`）；
- 第 5 期 17 Retention 已完成（`modules/report/retention_*`、`pages/SiteRetention`）；
- 与设计稿的出入记在 §13 / §14 / §15 / §16。

各模块要点：

- 漏斗 / 留存这类重计算走 `modules/report/report_cache.rs` 的 `ReportCache`（整区间缓存、5 分钟算新、等 3 秒算不完回「计算中」，前端经 `core/report/computing-poller.ts` 3 秒轮询）；
- 目标与漏斗的数量上限检查共用 `billing::rule_limit::RuleLimit`；
- 报表接口在 `modules/report`（筛选 `ReportFilter` / `ReportScope` 只在这里实现一次，目标 / 漏斗 / 留存复用）；异常日规则 `UnusualDayRule` 在 `modules/stats`，04 与 14 共用；
- 派生表 `t_visits` / `t_visitor_firsts` / `t_user_firsts` 只由 `modules/visit` 的 `VisitProjector` 写（从事件整行重算，消费端每批调用；两张首访表同构，按 `visit::domain::Who` 走同一段代码）；存量用 `uvmeter rebuild-derived` 回填。
