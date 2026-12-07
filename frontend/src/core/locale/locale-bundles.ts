import { observable, runInAction } from 'mobx';
import type { ContentLanguage, LazyLocaleBundle, LocaleMessages } from '@/core/locale/domain';
import en from '@/locales/en';

/**
 * 语言包的加载与登记（照 meme 的 `LocaleBundles`）。英文**内置**（静态打进入口）：预渲染的英文 HTML 要在同样的英文上接管。
 *
 * 其余语言**按需**（{@link LOADERS}，每种一个分块）：⚠️ 别把新语言静态 import 进来，会打进所有访客的入口。
 * 2026-12-07 第 2 期登记了中文（`src/locales/zh`），先给 `/zh` 公开页用：`/zh` 布局路由的 `head()` 在子页的 `head()` 与渲染之前
 * {@link ensure}（`routes/zh.tsx` 的注释写了为什么放在 `head()`）。登记了不等于控制台会切过去——应用页切不切看
 * `AppLocale.APP_LANGUAGES`（中文控制台是第 3 期）。
 *
 * 与 meme 的出入：meme 的公开页由各语言的薄外壳**静态**引入语言包（随那种语言的路由分块走），本仓公开页的标题与描述在路由的
 * `head()` 里取字（meme 用 `<Seo>` 组件），`head()` 不进代码分块，静态引入会把中文打进所有访客的入口，所以改成按需下载、`head()` 里等它。
 *
 * 不拿英文垫底：译文的每个模块都整份译（`src/locales/zh/<模块>.ts` 的 `satisfies Record<keyof typeof en, string>` 保证），
 * 缺 key 是 typecheck 错误，不是运行时的事（§2）。
 */
export class LocaleBundles {
  private static readonly LOADERS: Readonly<Partial<Record<ContentLanguage, () => Promise<LazyLocaleBundle>>>> = {
    zh: () => import('@/locales/zh'),
  };

  /**
   * 已就绪的文案表（内置的英文开局就在）。MobX 可观察：站内从英文页跳到中文页时，根路由的 `IntlProvider`（observer）可能先按新地址
   * 渲染了一次、那时中文还没下载完（拿到的是 {@link loaded} 的英文兜底）；下载完这里一变，它跟着重新渲染成中文。
   */
  private static readonly ready = observable.map<ContentLanguage, LocaleMessages>([['en', en]], { deep: false });

  private static readonly loading = new Map<ContentLanguage, Promise<void>>();

  /** 这种语言有没有语言包（内置或可按需下载）。 */
  static available(language: ContentLanguage): boolean {
    return LocaleBundles.ready.has(language) || LocaleBundles.LOADERS[language] !== undefined;
  }

  /** 确保这种语言的文案已就绪（内置的立即返回；按需的下载一次，失败了下次再试）。 */
  static ensure(language: ContentLanguage): Promise<void> {
    if (LocaleBundles.ready.has(language)) return Promise.resolve();
    const loader = LocaleBundles.LOADERS[language];
    if (!loader) return Promise.reject(new Error(`no locale bundle for ${language}`));
    const existing = LocaleBundles.loading.get(language);
    if (existing) return existing;
    const pending = loader().then((bundle) => {
      runInAction(() => LocaleBundles.ready.set(language, bundle.messages));
    });
    LocaleBundles.loading.set(language, pending);
    pending.catch(() => LocaleBundles.loading.delete(language));
    return pending;
  }

  /** 已就绪的文案表；还没下载好的语言给英文（正常走不到：公开页在 `head()` 里等过，应用页在下载完之后才切过去）。 */
  static loaded(language: ContentLanguage): LocaleMessages {
    return LocaleBundles.ready.get(language) ?? en;
  }
}
