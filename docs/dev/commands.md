# 常用命令

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。
> 全部目标见 `make help`；每个目标的注意事项写在 `Makefile` 的注释里。

## 本地开发

开发走 docker compose 全栈（db + backend + frontend 三个服务都在容器里，见 `Makefile` 与 `docker/docker-compose.yml`），
变量来自 `docker/.env.dev`（gitignored；第一次用 `cp docker/.env.dev.example docker/.env.dev`，变量说明见 compose 里 backend 服务的注释）。

```bash
make up           # 前台起全栈；make up-d 后台起；都能只起指定服务（make up-d db）
make down / make rebuild / make restart backend / make logs backend / make ps / make psql
make health       # 探测 backend 健康（看 body 的 db 字段）
make refresh      # 依赖变更后删 node_modules 命名卷；之后必须 make rebuild
make seed OWNER=you@example.com   # 灌演示数据（站点 Ab3xK9pQ），OWNER 须先登录过控制台
make consume      # 前台从开发队列消费
make dev-page     # 采集联调页 http://localhost:5394/?site=<站点ID>&edge=<开发版边缘地址>
make tunnel       # 本地开发隧道 https://dev.uvmeter.ai → frontend（Waffo 测试回调走它；建法与坑见 docs/dev/tunnel.md）
bun run --filter @uvmeter/frontend docs:shots   # 重拍文档 / 工具页的操作截图（要先 make up-d；宿主上跑，用本机 Chrome）
cd frontend && bun run docs:shots --only track-button-clicks   # 只拍某几页（逗号分隔），清单里别的页原样保留、旧图不重新编码（2026-12-08）
```

**操作截图**（`frontend/scripts/docs-shots`，2026-12-07，系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b）：只对本地开发环境
（开跑先核对前端 / backend 是 localhost、docker 是本机、容器属于 `uvmeter-dev`、backend 连的是 compose 的 `db`，任何一条不对就退出）。
每次运行：演示账号 `demo@example.com`（直接写本地库，不走注册：本地 Turnstile 是真密钥、注册会真发信）+ 新建站点「Sample app」（旧的软删）
→ 生成近 7 天与之前 7 天的演示访问，在 backend 容器里 `uvmeter consume --from-file` 灌进去 → 本机 Chrome 按步骤真点、只截内容区，
深色 / 浅色各一张 → 写 `frontend/public/docs/shots/<page>/<step>-<lang>-<theme>.webp` 并整份重写 `frontend/src/core/docs/doc-shots.json`
（页面只认清单）。界面改了就重跑；产出的图与清单一起提交。2026-12-08 起出 `en` + `zh`（`DocsShotsSettings.LANGS`）：每种语言开拍前把演示账号的
`t_users.locale` 设成它、浏览器语言与 localStorage `uvmeter-locale` 也给同一种，跑完恢复账号原来的语言；`/zh` 页按页面语言取 `-zh-` 的图（`HowToSteps`）。
要截的页面与每一步在 `scripts/docs-shots/shot-pages/`，演示数据的构成在 `demo-traffic-catalog.ts`（与页面上写的示例数字对应）。
步骤里按界面文字找的元素（按钮名、页签名、弹窗里的标签）一律按 key 从语言包取字（`shot-text.ts` 的 `ShotText`），报表卡按设计稿编号认（`ShotArea.section`），
不在脚本里写死某一种语言的字；漏斗 / 目标名、活动名是演示数据，中文截图里也是英文原名，中文页的 alt 照截图写。

端口（宿主）：backend `15200`、frontend `5393`、db `5449` → 容器 `5432`、联调页 `5394`；compose 项目名 `uvmeter-dev`。

## 门禁与构建

不做 TDD，门禁是 lint / typecheck / 生产构建：

```bash
make lint         # clippy（含 wasm）+ ast-grep（sg scan）+ biome + tsc
make typecheck    # JS workspace 类型检查
make build        # 生产构建：backend 二进制 + 边缘 wasm + SDK + 前端
bun run --filter @uvmeter/frontend build   # 只构建前端：vite build（公开页预渲染）+ 构建后一步（检查、.md、sitemap、llms.txt）
make backend-image          # 本地构建线上同款 backend 镜像（不推送）
make deploy-frontend-check  # 前端 Worker dry-run（不发布；先构建过一次）
bun run --filter @uvmeter/frontend seo:live   # 正式站 SEO 巡检 + 选词核对（只发 GET；make deploy-frontend 发完自动跑一次，这里是单独重跑，见 docs/standards/seo-geo.md「验收」；--origin 换源）
make deploy-edge-check      # 边缘 Worker dry-run（不发布）
```

**浏览器 wasm**（`crates/uvmeter-wasm`，工具页 T4 的爬虫检查器，2026-12-07）：

```bash
make wasm         # 编 core 的爬虫判定到 frontend/src/core/wasm/（.wasm + JS 胶水 + .d.ts + 关键词与名录快照 crawler-catalog.json + SOURCE_HASH），产物入库
make wasm-check   # 产物是否过期（比对输入文件指纹，make lint 的最后一步）
```

改了 `crates/uvmeter-wasm` 或 core 的 `classify/crawler.rs` / `crawler_catalog.rs` 就跑 `make wasm`，连产物一起提交（否则 `make lint` 失败）。
要本机有 **wasm-bindgen CLI，版本与 `Cargo.lock` 里的 wasm-bindgen 相同**（`cargo install wasm-bindgen-cli --version 0.2.130 --locked`；
版本不对 `make wasm` 会直接提示），也可 `make wasm WASM_BINDGEN=<路径>` 指定。入库而不是构建时生成的理由写在 `Makefile` 的 `wasm` 目标上。

⚠️ 前端生产构建要在**宿主**上跑：构建后一步用本机装的 Chrome（playwright-core 的 channel: chrome）转 Markdown。
构建期变量在 `docker/.env.deploy`（模板 `docker/.env.deploy.example`）。

## 发版

发版命令（`make release-backend` / `deploy-edge` / `deploy-frontend`）由用户执行，见 AGENTS.md「硬约束」、技能 `uvmeter-release` 与 `DEPLOY.md`。
