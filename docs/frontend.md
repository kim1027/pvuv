# frontend（TanStack Start）

> 从根目录 AGENTS.md（原 CLAUDE.md）拆出，2026-12-07。文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。
> 分层（routes → pages、repositories → stores、ioc）与主题令牌的写法在 `docs/standards/coding.md`「前端」「主题与令牌」。

- 公开页（SEO / GEO）的前置标准、三处登记与验收：`docs/standards/seo-geo.md`。
- 公开页 = 预渲染 + 正式主机名上由前端 Worker 实时 SSR（边缘缓存 5 分钟，失败退回预渲染；**要 Workers 付费版**）；
  应用页（控制台、登录）= `ssr: false` 的 SPA 外壳，`noindex`。
- `worker.ts` 负责 www / http 301、公开页带尾斜杠的地址 301 到不带的（2026-12-08）、`/api` 同源转发、公开页实时 SSR、SPA 外壳与爬虫文件。
- robots 是 `public/robots.txt`；sitemap / `llms.txt` / `llms-full.txt` / 各页 `.md` 由构建后一步（`scripts/prerender`，要本机 Chrome）按 `PrerenderRoutes` 写出。
  sitemap 照 meme 只有 `<loc>` / `<lastmod>`，写之前 `Sitemap.check` 先查一遍（地址不重复、lastmod 合法）。
- 正式域名等写死的事实在 `src/core/site/domain.ts`。
- 分享卡（og:image，设计稿 W6，2026-12-08）：每种语言一张 1200 × 630 PNG，`public/og/default.png`、`public/og/zh/default.png`，入库；地址与尺寸在
  `src/core/site/share-card.ts`，`PublicHead` 写进每页 `<head>`，`SnapshotCheck` 查 meta 与图的真实尺寸。图上的字在语言包 `shell.ogCard.*`（alt 是 `shell.ogImageAlt`）；
  改了字、令牌、字体或 `Logo` 后在 frontend 下 `bun run og:cards` 重拍（`scripts/og`，本机 Chrome），看过两张图再提交。

## 多语言（i18n）

方案与分期：`docs/design/2026-12-07-i18n-zh.md`（照 meme 的 react-intl 做法）。2026-12-07 第 1 期只搭底座、把英文抽进语言包；第 2 期（同日）出了
14 张中文公开页；中文控制台是第 3 期。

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
- **中文公开页（第 2 期）**：`src/routes/zh.tsx` 是外壳（`layouts/LanguageLayout`：打开就记下 `uvmeter-locale`），下面
  `src/routes/zh/*` 每页一个薄文件，复用英文的页面组件、`head()` 传 `'zh'`（各 `*Seo.head(language)` / `ToolPageSeo.head` /
  `DocsArticleSeo.head` 按 `PageLanguage.pathIn` 推出自己的地址）。`PrerenderRoutes.ALL` 与 `config/routes.ts` 的中文地址都由
  `PageLanguage.published()` × `PageLanguage.PUBLIC` 推出，`routes:check` 再推一遍核对三处（路由文件、预渲染、Worker 地址）。
  **公开页加一页 = 英文路由 + `src/routes/zh/` 一个薄文件 + `PageLanguage.PUBLIC` + `PrerenderRoutes` 英文那条**，中文的预渲染与 Worker 地址自动有。
- **按上次选的语言打开（2026-12-09，用户定）**：本机 `uvmeter-locale` 记的是已发布的非英文语言时，英文公开页由 `<head>` 里的
  内联启动脚本（`core/locale/language-boot.ts` 的 `LanguageBoot`，根路由挂在主题脚本之前）在首屏前 `location.replace` 到同一页的 `/zh` 版。
  只认访客自己存过的选择（打开过中文页、页脚切过、控制台 / 账号选过），**不看浏览器语言**；点页脚「English」记成 `en` 就不再跳。
  爬虫没有 localStorage，收录与「同一地址同一语言」不受影响。这是对系统设计 §1「不自动跳转」与 meme（英文公开页固定英文）的有意偏离。
- **中文语言包按需下载**：`LocaleBundles` 的 `LOADERS`（`import('@/locales/zh')`，单独一块），在 `/zh` 外壳的 `head()` 里 `await`——
  TanStack 在服务端渲染、浏览器接管、站内跳转时都先按父 → 子跑完 `head()` 再渲染。别把中文包静态 import 进根路由或通用组件（会进英文访客的入口）。
- **`<html lang>`、hreflang、`og:locale`**：`<html lang>` 在 `routes/__root.tsx` 按地址给（公开页是那一页的语言，应用页与外壳 `en`）。
  hreflang 一页 4 条（en、zh-CN、zh 同指中文页、x-default → 英文），出处只有 `PageLanguage.hreflangs`：`PublicHead`（页面 `<head>`）、
  `SnapshotCheck`（逐条核对 + 跨页双向）都用它。sitemap 不写 hreflang（2026-12-08 照 meme，理由见 `scripts/prerender/sitemap.ts` 文件头）。`og:locale` 是这一页的语言，其余写 alternate。
  结构化数据只在译本加 `inLanguage`。`.md` 的 YAML 头译本多 `lang`；`llms.txt` 在英文「Pages」后按语言分组。
- **中文控制台（第 3 期，2026-12-07）**：`AppLocale.APP_LANGUAGES = ['en', 'zh']`。顺序是账号（`GET /api/auth/me` 的 `user.locale`）→ localStorage → 浏览器 → 英文；
  `RouteGuards.requireSignIn` 先与身份并行按本机 `prepare()`，身份到了再 `prepare(user.locale)`（账号有值就记进本机并切），所以控制台渲染前语言包已到、不闪英文。
  `/reset-password`、`/verify-email`、`/oauth/callback` 的 `beforeLoad` 是 `RouteGuards.prepareLocale`。顶条账号菜单（`layouts/ConsoleLayout/AccountMenu`）切语言走
  `AuthStore.chooseLocale`：先 `PATCH /api/auth/me {locale}`，存上了才原地切（失败给提示、界面不动），再 `router.invalidate()` 重算 `<title>`。
  注册 / 登录 / 重发确认 / 忘记密码的请求都带当前 `locale`（后端按它选邮件语言）。应用页的 `<html lang>` 由 `AppIntlProvider` 的 effect 按 `AppLocale` 改写
  （Document 按地址渲染成 `en`）。`FailureMessage` 在英文界面仍用后端原文（与改前一致），中文界面查 `errcode.<ERR_…>`。
- **页面语言相关的格式**：公开页的数字与日期按 `intl.locale`（`PlanCatalog.pageviewsText(intl, plan)` 中文紧凑写法、`DateFormat.calendarDay(date, intl.locale)`），
  不按界面语言；中文句子拼接用 `LocaleTags.sentenceGap`。中文排版（字体栈、`:lang(zh)` 的小标题 / 标题字距、行高）在 `tailwind.css`，组件不分语言。
- `frontend/wrangler.json` 不写注释，各配置项的解释在 `DEPLOY.md`「6. 前端 Worker 的配置项」。
