# frontend（TanStack Start）

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。
> 分层（routes → pages、repositories → stores、ioc）与主题令牌的写法在 `docs/standards/coding.md`「前端」「主题与令牌」。

- 公开页（SEO / GEO）的前置标准、三处登记与验收：`docs/standards/seo-geo.md`。
- 公开页 = 预渲染 + 正式主机名上由前端 Worker 实时 SSR（边缘缓存 5 分钟，失败退回预渲染；**要 Workers 付费版**）；
  应用页（控制台、登录）= `ssr: false` 的 SPA 外壳，`noindex`。
- `worker.ts` 负责 www / http 301、`/api` 同源转发、公开页实时 SSR、SPA 外壳与爬虫文件。
- robots 是 `public/robots.txt`；sitemap / `llms.txt` / `llms-full.txt` / 各页 `.md` 由构建后一步（`scripts/prerender`，要本机 Chrome）按 `PrerenderRoutes` 写出。
- 正式域名等写死的事实在 `src/core/site/domain.ts`。
- `frontend/wrangler.json` 不写注释，各配置项的解释在 `DEPLOY.md`「6. 前端 Worker 的配置项」。
