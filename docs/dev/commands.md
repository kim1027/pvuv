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
```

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
make deploy-edge-check      # 边缘 Worker dry-run（不发布）
```

⚠️ 前端生产构建要在**宿主**上跑：构建后一步用本机装的 Chrome（playwright-core 的 channel: chrome）转 Markdown。
构建期变量在 `docker/.env.deploy`（模板 `docker/.env.deploy.example`）。

## 发版

发版命令（`make release-backend` / `deploy-edge` / `deploy-frontend`）由用户执行，见 AGENTS.md「硬约束」、技能 `uvmeter-release` 与 `DEPLOY.md`。
