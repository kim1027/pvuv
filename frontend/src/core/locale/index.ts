import { observable, runInAction } from 'mobx';
import { createIntl, createIntlCache, type IntlShape } from 'react-intl';
import type { ContentLanguage, LocaleMessages } from '@/core/locale/domain';
import { LocaleBundles } from '@/core/locale/locale-bundles';
import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';

/**
 * 界面语言的**唯一规则出处**（照 meme 的 `AppLocale`，系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：当前是哪种、怎么切，
 * 以及 React 之外取文案的 {@link intl}（store 里的 toast、`FailureMessage`、公开页 `head()` 的标题与描述）。
 *
 * ## 判定顺序（应用页）
 *
 * 1. 账号上的 `locale`（第 3 期：控制台的登录守卫确认身份后传给 {@link prepare}；顶条「Language」经 `AuthStore.chooseLocale` → {@link apply}）；
 * 2. 用户选过 → localStorage `uvmeter-locale`（`LocaleTags.STORAGE_KEY`；打开过 `/zh` 公开页的访客也记成 zh，第 2 期）；
 * 3. 没选过 → 浏览器语言（`zh*` → zh）；
 * 4. 都认不出 → 英文。
 *
 * 这种语言的控制台还没译好（{@link APP_LANGUAGES}）、还没发布（`PageLanguage.isLive`）或没有语言包（`LocaleBundles.available`）时
 * 不切过去，给英文：第 1 期中文是草稿；第 2 期中文公开页发布了、控制台还没译；2026-12-07 第 3 期控制台译完，中文控制台上线。
 *
 * ## 只管应用页
 *
 * **公开页的语言由地址决定**（`PageLanguage`），不看这里；根路由的 `IntlProvider` 在公开页上按地址给语言（`PageLanguage.ofPublicPage`）。
 * 应用页（控制台、登录注册）只在浏览器渲染，渲染前先 {@link prepare}（`RouteGuards`），所以不会先闪一下英文。
 *
 * ## 先英文接管，再换语言
 *
 * 当前语言一开始永远是英文（服务端 / 预渲染也是），接管之后才 {@link prepare}：预渲染的英文 HTML 必须在同样的英文上接管。
 */
export class AppLocale {
  /**
   * 应用页（控制台、登录注册）已经译好的语言。2026-12-07 第 2 期中文公开页发布时控制台模块还是英文原文，切过去会是中英夹杂的控制台，
   * 所以只有 `en`；同日第 3 期把控制台 8 个模块（auth / billing / console / sites / report / goals / funnels / retention）译完，加上 `zh`。
   * 以后加新语言：控制台模块译完再加进来，公开页先发布不受影响。
   */
  private static readonly APP_LANGUAGES: readonly ContentLanguage[] = ['en', 'zh'];

  /** 界面正在用的语言（MobX 可观察：根路由的 `IntlProvider` 跟着它换文案）。服务端 / 预渲染永远是英文。 */
  private static readonly active = observable.box<ContentLanguage>(LocaleTags.FALLBACK);

  /** `createIntl` 的缓存：同一种语言只建一次。 */
  private static readonly cache = createIntlCache();
  private static readonly intls = new Map<ContentLanguage, IntlShape>();

  /** 界面当前用的语言。 */
  static current(): ContentLanguage {
    return AppLocale.active.get();
  }

  /** 这种语言的文案表（`IntlProvider` 用）。 */
  static messages(language: ContentLanguage = AppLocale.current()): LocaleMessages {
    return LocaleBundles.loaded(language);
  }

  /**
   * React 之外取文案：某种语言（缺省是当前界面语言）的 `IntlShape`。组件里照旧用 react-intl 的 `useIntl()`
   * （由根路由的 `IntlProvider` 提供，两边同一份文案、同一个 locale）。
   *
   * 公开页的 `head()` 传这一页的语言（`PageLanguage.ofPublicPage(path)`）：`head()` 里读不到 `IntlProvider`，按地址算（§2）。
   */
  static intl(language: ContentLanguage = AppLocale.current()): IntlShape {
    const messages = AppLocale.messages(language);
    const existing = AppLocale.intls.get(language);
    // 缓存按文案表认：语言包还没下载完时拿到的是英文兜底，那一份不能当这种语言的定稿缓存下来
    if (existing && existing.messages === messages) return existing;
    const intl = createIntl(
      { locale: LocaleTags.intl(language), defaultLocale: LocaleTags.intl(LocaleTags.FALLBACK), messages },
      AppLocale.cache,
    );
    AppLocale.intls.set(language, intl);
    return intl;
  }

  /**
   * 公开页 `head()` 用的 `IntlShape`：按这一页的地址取语言（`PageLanguage.ofPublicPage`；不是公开页的按英文）。
   * `head()` 里读不到 `IntlProvider`（§2），各页的 `seo.ts` 一律经这里，不各自判语言。
   * @param path 这一页的站内路径（与 `PublicHead.of` 的 `path` 同一个）
   */
  static forPage(path: string): IntlShape {
    return AppLocale.intl(PageLanguage.ofPublicPage(path) ?? PageLanguage.DEFAULT);
  }

  /**
   * 应用页渲染前调（`RouteGuards`）：目标语言是英文以外的就下载、切过去。下载失败**不挡页面**：停在英文，
   * 但不存成用户的选择，下次打开再试。返回时界面已经是最终的语言。
   *
   * 账号上选过语言（`account`）时以它为准，并记进本机（{@link remember}）：登出后的登录页、下次打开时与身份确认并行的那次猜测
   * （`RouteGuards.requireSignIn`）都按它，不会先切到本机旧的选择再切回来（照 meme：账号语言经 `apply` 写进 localStorage）。
   * @param account 账号上的语言（`/auth/me` 的 `user.locale`）；游客、没选过、或还不知道是谁时不传
   */
  static async prepare(account?: ContentLanguage | null): Promise<void> {
    if (account) AppLocale.remember(account);
    const language = AppLocale.detect();
    if (language === AppLocale.current()) return;
    try {
      await AppLocale.switchTo(language);
    } catch {
      // 停在当前语言（见上）
    }
  }

  /** 切换语言并**记住这个选择**。下载失败时抛出，界面停在原来的语言。 */
  static async apply(language: ContentLanguage): Promise<void> {
    await AppLocale.switchTo(language);
    AppLocale.remember(language);
  }

  /**
   * 记住访客选的语言，不切界面（页脚的语言切换、打开过某种语言的公开页时用；第 2 期 2026-12-07；第 3 期账号上的语言也经这里记进本机）。
   * 应用页下次 {@link prepare} 时按它切——前提是那种语言的控制台已经译好（{@link APP_LANGUAGES}）。
   */
  static remember(language: ContentLanguage): void {
    try {
      window.localStorage.setItem(LocaleTags.STORAGE_KEY, language);
    } catch {
      // 隐私模式 / 禁用存储时存不下，不影响这一页
    }
  }

  /**
   * 控制台能切到的语言（顶条账号菜单「Language」的选项，设计稿 W0 Account menu，2026-12-07 第 3 期），按 `LocaleTags.SUPPORTED` 的顺序。
   * 与 {@link detect} 同一个「能不能切」的判断：菜单里不会出现切了也不生效的语言。
   */
  static choices(): readonly ContentLanguage[] {
    return LocaleTags.SUPPORTED.filter((language) => AppLocale.ready(language));
  }

  /** 用户选过的或浏览器的语言；控制台还没译好、还没发布或没有语言包的给英文。 */
  private static detect(): ContentLanguage {
    const language = AppLocale.stored() ?? AppLocale.fromBrowser();
    return AppLocale.ready(language) ? language : LocaleTags.FALLBACK;
  }

  /** 这种语言的控制台能不能用：已译好、已发布、有语言包。 */
  private static ready(language: ContentLanguage): boolean {
    return AppLocale.APP_LANGUAGES.includes(language) && PageLanguage.isLive(language) && LocaleBundles.available(language);
  }

  private static async switchTo(language: ContentLanguage): Promise<void> {
    await LocaleBundles.ensure(language);
    runInAction(() => AppLocale.active.set(language));
  }

  private static stored(): ContentLanguage | null {
    try {
      const value = window.localStorage.getItem(LocaleTags.STORAGE_KEY);
      return LocaleTags.isSupported(value) ? value : null;
    } catch {
      // 服务端没有 window；隐私模式 / 禁用存储时访问 localStorage 本身会抛
      return null;
    }
  }

  private static fromBrowser(): ContentLanguage {
    if (typeof navigator === 'undefined') return LocaleTags.FALLBACK;
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const tag of candidates) {
      const language = LocaleTags.normalize(tag);
      if (language) return language;
    }
    return LocaleTags.FALLBACK;
  }
}
