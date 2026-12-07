# frontend（TanStack Start）

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。
> 分层（routes → pages、repositories → stores、ioc）与主题令牌的写法在 `docs/standards/coding.md`「前端」「主题与令牌」。

- 公开页（SEO / GEO）的前置标准、三处登记与验收：`docs/standards/seo-geo.md`。
- 公开页 = 预渲染 + 正式主机名上由前端 Worker 实时 SSR（边缘缓存 5 分钟，失败退回预渲染；**要 Workers 付费版**）；
  应用页（控制台、登录）= `ssr: false` 的 SPA 外壳，`noindex`。
- `worker.ts` 负责 www / http 301、`/api` 同源转发、公开页实时 SSR、SPA 外壳与爬虫文件。
- robots 是 `public/robots.txt`；sitemap / `llms.txt` / `llms-full.txt` / 各页 `.md` 由构建后一步（`scripts/prerender`，要本机 Chrome）按 `PrerenderRoutes` 写出。
- 正式域名等写死的事实在 `src/core/site/domain.ts`。

## 多语言（i18n）

方案与分期：`docs/design/2026-12-07-i18n-zh.md`（照 meme 的 react-intl 做法）。2026-12-07 第 1 期只搭底座、把英文抽进语言包；中文页与中文控制台是第 2 / 3 期。

- **语言包**：英文是唯一的原文，在 `frontend/src/locales/en/<模块>.ts`，`src/locales/en.ts` 合成一张表（模块清单与写法见那个文件的文件头）。
  key 写 `<模块>.<页面或块>.<名字>`，模块 = 文件名第一段（`docs-goals.ts` 的 key 是 `docs.goals.*`）。讲文案出处的注释（设计稿编号、用户原话）写在 key 上方。
  第 2 期起中文在 `src/locales/zh/<模块>.ts`，每个模块 `satisfies Record<keyof typeof en, string>`（少一条 typecheck 就报错，不拿英文垫底）。
- **怎么取字**：组件里 `useIntl().formatMessage({ id }, values)` 或 `<FormattedMessage>`；React 之外（store 的 toast、view model）`AppLocale.intl()`；
  公开页的 `head()` 读不到 `IntlProvider`，用 `AppLocale.forPage(path)`（按地址取语言）；控制台与登录类路由的 `<title>` 走
  `ConsoleDocumentTitle`（`layouts/ConsoleLayout/document-title.ts`）与 `AuthDocumentTitle`（`components/AuthLayout/document-title.ts`），不在路由里拼。常量表（content.ts、目录类）里放 `MessageDescriptor`（`{ id }`），渲染处再 format；
  公开页也会用到的 core（`PlanCatalog.priceTag`、`FreeBeta`）接 `intl` 参数，只在控制台出现的 core（`ReportLabels`、`PeriodChange`、`SignalMeta`）内部用 `AppLocale.intl()`。
- **ICU**：复数写 `{count, plural, one {# step} other {# steps}}`，不在代码里拼 s；已格式化的数字（千分位、金额）当字符串参数传；句中的链接 / 加粗 / 代码用富文本标签，
  不拆碎句子。全站通用标签在 `components/RichText`（`<b>` = 界面名字的 ink 加粗、`<bc>` = 图说里的、`<strong>`、`<em>`、`<code>`），链接在调用处给（`<link>…</link>`）。
  文案里字面的 `{` `}` `<`（代码示例、`<script>`）会被解析，这类片段作参数传。品牌名原来拼 `SiteConfig.NAME` 的写 `{brand}`。
- **语言规则**：公开页的语言由地址决定（`core/locale/page-language.ts` 的 `PageLanguage`，无依赖的纯规则文件，`vite.config` / `scripts` 用相对路径引；中文加 `/zh`，
  草稿语言哪里都不出现）；应用页跟 `AppLocale`（账号 → localStorage `uvmeter-locale` → 浏览器语言 → 英文，`RouteGuards` 里渲染前 `prepare`）。
  对外写法（`zh-CN`、`zh_CN`、react-intl 的 `en-US`）只在 `LocaleTags`。根路由外层的 `components/AppIntlProvider` 按这两条给语言。
- **站内链接**一律用 `@/core/router` 的 `Link`（就是 TanStack 的 Link，多一步按当前语言给公开页加前缀）；ast-grep `no-direct-router-link` 拦直接引 TanStack 的。
- **失败提示**：`FailureMessage`（HTTP 出口统一改写）：传输层失败给 `errcode.transport`，业务失败查 `errcode.<ERR_…>`、查不到用后端原文。
- **门禁**：`bun run locales:check`（在 `bun run lint` 里：英文值不空、没有汉字、括号与标签配平、代码里的字面 key 都存在、译文的占位 / 分支 / 标签与英文一致）；
  ast-grep `no-hardcoded-jsx-text`（在 `make lint` 的 `sg scan` 里：pages / layouts / components 里 JSX 的英文文本节点与 aria-label / placeholder / title / alt / label 等文案类属性的字面量）。
  品牌、代码、路径、事件名等不译的字走常量或参数，不写成 JSX 字面量。
- `routes:check` 另核对 `PageLanguage.PUBLIC` 与 `PrerenderRoutes.ALL` 一致（公开页加一页时两处一起改）。
- `frontend/wrangler.json` 不写注释，各配置项的解释在 `DEPLOY.md`「6. 前端 Worker 的配置项」。
