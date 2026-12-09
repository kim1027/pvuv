# 编码规范

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。

**通用规范在全局 skill `coding-standards`**（`~/.agents/skills/coding-standards/SKILL.md`：卫语句、不写自由函数、复用优先、
注释讲 why（TS 用 JSDoc）、`@/` 别名不写扩展名、DI 模块只导出 Module 类、pages / routes 分工、wire 字段 snake_case、高内聚低耦合判据、
编码前置纪律、改代码用编辑工具、不做 TDD），写代码、写方案、派 subagent、做 review 前先读它。
本文件只记**本仓特有**的落法；两边冲突时以本文件为准。读不到那个 skill 时，至少守住根目录 `AGENTS.md`「硬约束」里的几条。

## 门禁

- `make lint`：`cargo clippy -D warnings`（server 等按宿主目标，`uvmeter-edge` 按 `wasm32-unknown-unknown` 单独查）、`uvmeter-core` 编到 wasm、
  `sg scan`（ast-grep）、`bun run lint`（frontend 的 biome + `routes:check` + tsc，packages 的 typecheck）。命令与构建见 `docs/dev/commands.md`。
- 不做 TDD，只有用户对某个任务明确要求时才做；落库 / 建表 / 接口类改动保留必要的运行时验证（例如 `make seed` + 看板、`make health`）。

## Rust（`crates/*`）

- **不写自由函数**：逻辑进类型的 `impl`。门禁是 `rules/no-free-function.yml`（`sgconfig.yml` 指向 `rules/`），
  例外只有 `main`（含 `#[tokio::main]`）与 workers-rs 的 `#[event(...)]` 入口。
- **放置**：边缘与源站共用、要能编到 wasm 的放 `uvmeter-core`；与业务无关的基建（Cloudflare、Google、雪花 id、Waffo 协议）放 `uvmeter-infra`；
  认识业务的封装留在 `uvmeter-server`（各业务在 `src/modules/<area>`，源站自己的基建在 `src/infra/`）。新写之前先查这几处有没有现成的。
- **数据访问**照 `docs/adr/0002-seaorm.md`：SeaORM 2.0、统计查询也用查询构造器（不写 SQL 字符串）、一个实体一个 repository 文件；
  实体在 `crates/uvmeter-server/src/entity/`（一张表一个文件，文件名 = 表名）。
- **库表规范**（详见 ADR 0002「库表规范」）：表 / 分区 / 索引 / 约束一律 `t_` 开头；`id BIGINT` 雪花主键（接口上序列化成字符串）；
  别的表的 `user_id` 指向 `t_users.id`；`created_at` / `updated_at` / `deleted_at` 是 Unix 毫秒 BIGINT、`deleted_at` 默认 0；
  一律软删（判活、软删、刷新 `updated_at` 走 `entity/audit.rs` 的 `AuditedEntity`），唯一例外是数据保留到期的硬删（见 `docs/product.md`）。
- **迁移**在 `crates/uvmeter-server/src/migration/`（`mYYYYMMDD_NNNNNN_<名>.rs`，编进二进制，`uvmeter migrate` 执行）；
  结构变更一律加新迁移，不改已执行的迁移。列用官方 `sea_orm_migration::schema` 的辅助方法。
- **日志**照 meme（2026-12-08）：排版在 `uvmeter-infra/src/logging.rs`（开发与线上都是带颜色的人读格式，同 meme 在 Railway 上的实际输出）。每个 HTTP 请求有一个 request id
  （`uvmeter-infra/src/request_id.rs`，请求头 `x-request-id` 带了就沿用），请求里打的每条日志自动带上（级别后面那一格 `[id]`），
  并经信封 `request_id` 与响应头 `x-request-id` 回给前端；除 HEAD / OPTIONS 外（GET 也算，2026-12-09 起，meme 的 GET 不打；名单可用 `UVMETER_LOG__SINGLE_LINE_METHODS` 覆盖）进来时先打一条 `[Request Start] | method=… | path=…`，
  每个请求结束打一条 `[Request End] | method=… | path=… | status=… | latency=… | OK 或 code=… | ERR_…`
  （`http/logger.rs`，INFO 级，格式照 meme 在 Railway 上的实际输出）：开始那条正文里带 `query=` / `body=`，结束那条带 `response=`
  （HEAD / OPTIONS 没有开始那条，`query=` 记在结束那条上）；
  只记 JSON、每段截到 1024 字符，**按字段名脱敏**（`password` / `token` / `secret` / `signature` / `cookie` 等片段、`checkout_url` / `portal_url`、
  字符串的 `code`）——新接口的请求或响应里有凭证、字段名又不在这张表里的，先把名字加进 `LogPayload`；
  支付回调只记 `[omitted]`（原文在 `t_payment_events.payload`）；请求头一律不记。新写的业务日志（已照做的有 `event/consumer.rs`）正文写成 `[Tag] key=value | key=value | 说明`，
  信息都进正文，只有 `error = ?err` 这类多行详情留结构化字段。

## 前端（照 meme）

- `src/routes/*` 只做路由并委托 `src/pages/<Page>/index.tsx`；数据走 `repositories/*`（拼 path + zod schema）→ `stores/*`（MobX，经 `@uvmeter/ioc` 构造注入，`RootStore` 装配）。
- 控制台外壳在 `src/layouts/ConsoleLayout`（登录守卫在 `_console` 路由的 `beforeLoad`）；共享原子在 `src/components/`。
- 免费工具页（2026-12-07 起四张）共用 `src/layouts/ToolLayout`：外壳 `ToolLayout`、首屏 `ToolHero`、W5 一节 `ToolHowTo`（按语言包前缀 + 步骤名拼字）、
  `ToolFaq` / `ToolRelated` / `ToolClosing`、正文小件 `ToolHeading` / `TryLink` / `SampleLine` / `ToolCode`；`<head>` 是 `core/tools/tool-page-seo.ts`
  的 `ToolPageSeo`（每页一个实例，同 `DocsArticleSeo`），问答经 `ToolQuestions.of`。新工具页照这一套拼，不在页面里另写一份。
- `frontend/biome.json` 关了 `noStaticOnlyClass`（它建议把纯静态类改成自由函数，与「不写自由函数」冲突），别打开。
- 公开页、Worker、爬虫文件的约定见 `docs/frontend.md`；公开页的 SEO / GEO 前置见 `docs/standards/seo-geo.md`。

## 主题与令牌

- 令牌在 `frontend/tailwind.css` 的 `@theme`（与设计稿 Kit 同名）；配色与浅色 / 深色的决定见 `docs/design.md`「视觉语言」。
- 代码里：颜色类走 `@theme inline` → `--uv-*` 原始变量，浅色值在 `:root[data-theme='light']`；
  手写 CSS / 任意值写 `var(--uv-x)` 不写 `var(--color-x)`；要在浅色页里保持深色的块挂 `theme-dark`；`<head>` 启动脚本与 `ThemeStore` 的约定都在 `core/theme/theme-document.ts`。
