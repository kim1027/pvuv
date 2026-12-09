import type { ContentLanguage } from './domain';
import { LocaleTags } from './locale-tags';

/**
 * 公开页的内容语言的**唯一规则出处**（系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：
 *
 * - **地址决定语言**：英文是不带前缀的原地址（已发布的英文地址一个都不动），中文在 `/zh` 下（首页 `/zh`）。
 *   公开页不看浏览器语言、不按 IP / 浏览器语言自动跳转（§1「不做按 IP 自动跳转」）：同一个地址永远是同一种语言，搜索引擎按地址收录。
 *   唯一的跳转是访客**自己选过**别的语言时（2026-12-09，`LanguageBoot`）：英文公开页首屏前跳到那种语言的同一页；爬虫没有这份记录，不受影响。
 * - **应用页**（控制台、登录注册：不收录、地址不带前缀）跟访客选的界面语言（`AppLocale`），不归这里。
 * - **哪些地址有各语言版本**（{@link PUBLIC}）：全部公开页。站内链接经项目自己的 `Link`（`core/router`）按「当前在用的语言」加前缀
 *   （{@link localize}），页面里照旧写英文路径，不各处拼 `/zh`。
 * - **整种语言的发布开关**（{@link STATUS}）：草稿时这种语言的页不存在（不预渲染、不进 sitemap、不加 hreflang、链接不加前缀、
 *   界面语言也不切过去）。
 *
 * ## 为什么是无依赖的纯规则文件（与 meme 的出入，§2）
 *
 * meme 的 `PageLanguage` 依赖 react-intl（`useCurrent`）与模板的草稿开关（`DraftGate`），`vite.config` 与 `scripts/prerender` 引不了。
 * 本仓第 2 期起预渲染清单、sitemap、`routes:check` 都要从这里推出中文地址（§3），所以拆成纯规则：只 import 同目录的 `domain` /
 * `locale-tags`，且一律写**相对路径**（Vite 打包配置文件时不认 tsconfig 的 `paths`）。「组件里这一页是哪种语言」读 react-intl 的
 * locale，那一步在 `core/router` 的 `Link` 里（`LocaleTags.normalize(useIntl().locale)`），不在这里。
 * meme 在非正式主机名上能看到草稿语言（`DraftGate.visible`）；本仓没有这套开关，草稿就是哪里都看不到。
 *
 * 第 1 期（2026-12-07）中文是草稿、这里的规则对英文页全是原样返回；同日第 2 期中文公开页发布（{@link STATUS}），`/zh` 路由是
 * `src/routes/zh/*` 一组薄文件，复用英文的页面组件。
 */
export class PageLanguage {
  static readonly DEFAULT: ContentLanguage = LocaleTags.FALLBACK;

  /**
   * 各语言的发布状态。zh 2026-12-07 第 1 期只搭底座时是 `draft`；同日第 2 期中文公开页（`src/routes/zh/*`、`src/locales/zh`）做完，
   * 改成 `published`：预渲染、sitemap、hreflang、页脚的语言切换、链接加前缀都从这里推出（`routes:check` 核对 `/zh` 路由一页不少）。
   * 中文**控制台**是第 3 期，不看这里，看 `AppLocale.APP_LANGUAGES`。
   */
  private static readonly STATUS: Readonly<Record<ContentLanguage, 'draft' | 'published'>> = {
    en: 'published',
    zh: 'published',
  };

  /** 各语言的地址前缀（英文没有）。 */
  private static readonly PREFIX: Readonly<Record<ContentLanguage, string>> = {
    en: '',
    zh: '/zh',
  };

  /**
   * 有各语言版本的公开页（英文路径）。与 `scripts/prerender/routes.ts` 的 `PrerenderRoutes.ALL` 一一对应，
   * `routes:check` 机械核对（加公开页时两处一起改，漏了会报）。
   */
  static readonly PUBLIC: readonly string[] = [
    '/',
    '/docs',
    '/docs/install-analytics-script',
    '/docs/track-button-clicks',
    '/docs/track-conversion-goals',
    '/docs/set-up-conversion-funnel',
    '/docs/track-logged-in-users',
    '/docs/traffic-sources-report',
    '/pricing',
    '/utm-builder',
    '/conversion-funnel-calculator',
    '/conversion-rate-calculator',
    '/crawler-user-agents',
    '/terms',
    '/privacy',
  ];

  /** 这种语言发布了没有。 */
  static isLive(language: ContentLanguage): boolean {
    return PageLanguage.STATUS[language] === 'published';
  }

  /** 正式发布了的语言（第 2 期起预渲染、sitemap、hreflang 只认这些）。 */
  static published(): readonly ContentLanguage[] {
    return LocaleTags.SUPPORTED.filter((language) => PageLanguage.isLive(language));
  }

  /** 这个地址是哪种语言的页（看前缀；不带前缀的是英文）。 */
  static ofPath(pathname: string): ContentLanguage {
    for (const language of LocaleTags.SUPPORTED) {
      const prefix = PageLanguage.PREFIX[language];
      if (prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))) return language;
    }
    return PageLanguage.DEFAULT;
  }

  /** 去掉语言前缀后的英文路径（`/zh/pricing` → `/pricing`，`/zh` → `/`）。 */
  static englishPathOf(pathname: string): string {
    const prefix = PageLanguage.PREFIX[PageLanguage.ofPath(pathname)];
    if (!prefix) return pathname;
    return pathname.slice(prefix.length) || '/';
  }

  /** 英文路径在某种语言下的地址（`/pricing` → `/zh/pricing`，`/` → `/zh`）。不管它是不是公开页，调用方先判。 */
  static pathIn(language: ContentLanguage, englishPath: string): string {
    const prefix = PageLanguage.PREFIX[language];
    if (!prefix) return englishPath;
    return englishPath === '/' ? prefix : `${prefix}${englishPath}`;
  }

  /**
   * 一张公开页在各个**已发布**语言下的地址（hreflang、页脚的语言切换都用这一份）。不是公开页的给空表。
   * @param pathname 这一页任一语言的地址（`/pricing` 或 `/zh/pricing` 结果相同）
   */
  static alternates(pathname: string): ReadonlyArray<{ readonly language: ContentLanguage; readonly path: string }> {
    if (!PageLanguage.isPublic(pathname)) return [];
    const english = PageLanguage.englishPathOf(pathname);
    return PageLanguage.published().map((language) => ({ language, path: PageLanguage.pathIn(language, english) }));
  }

  /**
   * 一张公开页的全部 hreflang（第 2 期，2026-12-07）：每种已发布语言的每个写法一条（含自己；中文 `zh-CN` + `zh`，`LocaleTags.hreflangs`），
   * 再加 `x-default` → 英文。页面 `<head>`（`PublicHead`）与构建检查（`SnapshotCheck`）都用这一份，不各拼一遍。
   * sitemap 不写 hreflang（2026-12-08 照 meme：Google 认 `<head>` 一处就够，见 `scripts/prerender/sitemap.ts`）。
   * 只有一种语言已发布、或不是公开页时给空表（自己指自己没有意义，照 meme 的 `Seo`）。
   * @param pathname 这一页任一语言的地址
   * @returns `hreflang` 值与站内路径（调用方各自换成绝对地址）
   */
  static hreflangs(pathname: string): ReadonlyArray<{ readonly hreflang: string; readonly path: string }> {
    const alternates = PageLanguage.alternates(pathname);
    if (alternates.length < 2) return [];
    const english = PageLanguage.pathIn(PageLanguage.DEFAULT, PageLanguage.englishPathOf(pathname));
    return [
      ...alternates.flatMap((one) => LocaleTags.hreflangs(one.language).map((hreflang) => ({ hreflang, path: one.path }))),
      { hreflang: LocaleTags.X_DEFAULT, path: english },
    ];
  }

  /** 这个（英文或带前缀的）路径是不是有各语言版本的公开页。 */
  static isPublic(pathname: string): boolean {
    return PageLanguage.PUBLIC.includes(PageLanguage.englishPathOf(pathname));
  }

  /**
   * 站内链接按语言改写：目标是有各语言版本的公开页、且这种语言已发布时加前缀（查询串与锚点原样带上）；应用页、已经带前缀的、
   * 站外链接原样返回。`Link`（`core/router`）经它，页面里照旧写英文路径。
   */
  static localize(href: string, language: ContentLanguage): string {
    if (language === PageLanguage.DEFAULT || !href.startsWith('/') || href.startsWith('//')) return href;
    const cut = href.search(/[?#]/);
    const path = cut < 0 ? href : href.slice(0, cut);
    const rest = cut < 0 ? '' : href.slice(cut);
    if (PageLanguage.ofPath(path) !== PageLanguage.DEFAULT) return href;
    if (!PageLanguage.isPublic(path) || !PageLanguage.isLive(language)) return href;
    return `${PageLanguage.pathIn(language, path)}${rest}`;
  }

  /**
   * 一个地址该用哪种语言的界面：公开页按地址（草稿语言当英文）；应用页给 null，由调用方用访客选的界面语言（`AppLocale`）。
   * 根路由的 `IntlProvider` 与公开页的 `head()` 都按它，两边一致。
   */
  static ofPublicPage(pathname: string): ContentLanguage | null {
    if (!PageLanguage.isPublic(pathname)) return null;
    const language = PageLanguage.ofPath(pathname);
    return PageLanguage.isLive(language) ? language : PageLanguage.DEFAULT;
  }
}
