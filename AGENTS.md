# AGENTS.md

给在本仓工作的编码代理（Claude Code、Codex 等）看的入口。`CLAUDE.md` 是指向本文件的软链，只改这一份。
本文件只放「每次都要知道的」与文档索引；细节按任务去 `docs/` 读对应文件。

**Uvmeter**（`uvmeter.ai`）：只算真人的网站统计 + 转化追踪（无效流量识别；AdSense 防护在规划中，上线前公开页与控制台都不提，见 `docs/product.md`）。代码、包、环境变量、Cloudflare 资源名一律用 `uvmeter`
（2026-12-03 由 `pvuv` 全量改名；环境变量前缀 `UVMETER_`），只有指向参考项目 pvuv.ai 的地方保留原名。
功能参考 [qiayue/pvuv.ai](https://github.com/qiayue/pvuv.ai)，但**公开页不得使用 pvuv.ai 的名字与域名**（那是原作者在运营的真实产品）。
Rust workspace（`crates/uvmeter-core` / `-edge` / `-infra` / `-server`）+ Bun workspaces（`frontend/` TanStack Start、`packages/*`）；
backend → Railway，数据库 → Supabase，前端与边缘 → Cloudflare Workers（各部分职责见 `docs/overview.md`）。

## 编码前必读

- 每次编码前先读本文件，再按下方索引读与任务相关的 `docs/` 文件，按需查阅其中引用的源码与注释（注释里记着实测的坑与跨模块约束）。
- `docs/` 里留着已被后续决定取代的说明：以标了日期的较新决定和当前实现为准；文档、实现与决策互相冲突时先核实先后，
  无法自行判断的关键冲突向用户说明。
- 保留用户已有的改动，改动聚焦当前任务，不顺手改名、重构或改无关配置。
- 改了行为、约定或踩到新坑，同步更新对应的 `docs/` 文件（不要往本文件堆细节）。

## 硬约束

- **写代码、写方案、派 subagent、做 review 前，先读全局 skill `coding-standards`**（`~/.agents/skills/coding-standards/SKILL.md`，
  `~/.claude/skills/coding-standards/SKILL.md` 是同一份）**和 `docs/standards/coding.md`**（本仓特有的落法，冲突以它为准），
  并把约束写进方案、dispatch 与 reviewer 说明。读不到那个 skill 时（云端会话、别的机器），至少守住下面几条：
  - 不写自由函数，逻辑进类型 / 类（Rust 进 `impl`，例外只有 `main` 与 workers-rs 的 `#[event(...)]` 入口，`sg scan` 机械拦；
    TS 例外是框架强制的 React 组件、route、zod schema、装饰器工厂、config 导出）；复用 `packages/*`、`uvmeter-core` / `uvmeter-infra` 与 `core/` 已有实现，重复代码算违规。
  - TS import 用 `@/` 别名、不写 `.ts` 扩展名；DI 模块的 `index.ts` 只导出 Module 类。
  - 前后端 wire 字段一律 snake_case，契约变更前后端原子同步；雪花 id 在接口上是字符串。
  - 库表照 `docs/adr/0002-seaorm.md`：表名 `t_` 开头、雪花 id 主键、毫秒时间戳、只软删；结构变更走新迁移，不改已执行的迁移。
  - 卫语句优先；类、导出成员、非显然方法写注释（TS 用 JSDoc，Rust 用 `///`），讲 why 不讲 what。
- 新建或改公开页，先过 `docs/standards/seo-geo.md`，写进方案与每个 subagent / reviewer 的说明。
- **设计先行**：界面改动先改 Claude Design 设计稿（`docs/design.md`），用户确认后才写前端代码。
- 不做 TDD，门禁是 `make lint`（clippy 含 wasm、ast-grep、biome、tsc）+ 前端生产构建（见 `docs/dev/commands.md`）；
  落库 / 接口类改动保留必要的运行时验证。交付时说明改了什么、跑了哪些检查、哪些没跑。
- **正式发布由用户执行**（2026-12-03 照 meme 同步）：代理只做本地验证、按要求提交推送，并给出版本、提交、发布顺序与命令；不跑写线上的命令
  （`make release-backend` / `deploy-*`、`wrangler deploy` / `secret put`、`seo:indexnow --submit`），不改 Railway / Supabase / Cloudflare 面板。
  发版照 meme：只在 `release/*` 分支上，`make release-backend VERSION=x.y.z` → `make deploy-edge` → `make deploy-frontend`。
  发版清单、能不能发、发版完成后的收尾，一律按技能 `uvmeter-release`（`.agents/skills/uvmeter-release/SKILL.md`，`.claude/skills` 软链到 `.agents/skills`）做。
  只有用户明确说「发版完成」才合进 `main`、切下一版 `release/vX.Y.Z` 分支、第一个提交递增版本号（Cargo workspace + `frontend` + `packages/sdk`，连同两份锁文件）；合并或推送不算。
- 不输出、不提交凭证；本地变量在不入库的 `docker/.env.dev`（模板 `docker/.env.dev.example`），构建期变量在 `docker/.env.deploy`。

## 文档索引

代码注释里写的「CLAUDE.md「某节」」指的是 2026-12-07 拆分前的章节名，按下表找所在文件（或在 `docs/` 下 grep 该标题）：
「设计稿」→ `docs/design.md`，「视觉语言与产品规则摘要」→ `docs/design.md`「视觉语言」与 `docs/product.md`，「尚未实现」→ `docs/product.md`，
「正式发布由用户执行」→ 本文件「硬约束」。

| 文件                                     | 内容                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `docs/overview.md`                       | 项目概览：命名、目录结构（各 crate / frontend / packages 的职责）、线上资源、登录、站点报表的分期与模块要点 |
| `docs/product.md`                        | 产品规则：数字口径、订阅与套餐、用量与暂停、数据保留、邮件、不做自托管、SOON、Traffic quality 三栏 |
| `docs/standards/coding.md`               | 本仓特有的编码落法（通用部分在全局 skill `coding-standards`）：Rust / 库表 / 前端分层 / 主题令牌   |
| `docs/standards/seo-geo.md`              | SEO / GEO 前置标准（公开页必须遵循）：选词存档、三处登记、验收                                     |
| `docs/frontend.md`                       | frontend：公开页预渲染 + Worker 实时 SSR、应用页 SPA 外壳、`worker.ts` 职责、爬虫文件的生成        |
| `docs/design.md`                         | 设计稿（Claude Design 画布，Flow v2）、视觉语言、已被取代的设计内容                                |
| `docs/dev/commands.md`                   | 常用命令（make / 门禁 / 构建）、端口                                                              |
| `docs/dev/tunnel.md`                     | 本地开发隧道（Cloudflare Tunnel，`dev.uvmeter.ai`）                                               |
| `docs/adr/`                              | 架构决定：`0001-rust-stack.md`（选型与约束）、`0002-seaorm.md`（SeaORM 与库表规范）                |
| `docs/design/`                           | 系统设计：`2026-12-04-site-reports.md`（站点报表 11–17，已确认）等                                 |
| `docs/seo/`                              | SERP 存档（带日期，SEO 选词依据）                                                                 |
| `DEPLOY.md`                              | 部署：一次性准备（Supabase / Google / Cloudflare / Railway / Waffo）、环境变量、发版顺序与回滚     |
| `.agents/skills/`                        | 本仓技能（`.claude/skills` 软链到这里）：`uvmeter-release`                                        |
