import type { ContentLanguage, LazyLocaleBundle, LocaleMessages } from '@/core/locale/domain';
import en from '@/locales/en';

/**
 * 语言包的加载与登记（照 meme 的 `LocaleBundles`）。英文**内置**（静态打进入口）：预渲染的英文 HTML 要在同样的英文上接管。
 *
 * 其余语言**按需**（{@link LOADERS}，每种一个分块）：⚠️ 别把新语言静态 import 进来，会打进所有访客的入口。
 * 第 1 期（2026-12-07）只有英文，{@link LOADERS} 是空的；第 3 期（中文控制台）在这里登记 `zh: () => import('@/locales/zh')`。
 * 第 2 期的中文**公开页**不经这里：要在接管之前就有，由 `/zh` 路由的分块静态带上（同 meme 的 `LanguageLayout`）。
 *
 * 不拿英文垫底：译文的每个模块都整份译（`src/locales/zh/<模块>.ts` 的 `satisfies Record<keyof typeof en, string>` 保证），
 * 缺 key 是 typecheck 错误，不是运行时的事（§2）。
 */
export class LocaleBundles {
  private static readonly LOADERS: Readonly<Partial<Record<ContentLanguage, () => Promise<LazyLocaleBundle>>>> = {};

  /** 已就绪的文案表（内置的英文开局就在）。 */
  private static readonly ready = new Map<ContentLanguage, LocaleMessages>([['en', en]]);

  private static readonly loading = new Map<ContentLanguage, Promise<void>>();

  /** 这种语言有没有语言包（内置或可按需下载）。没有的语言 `AppLocale` 不切过去。 */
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
      LocaleBundles.ready.set(language, bundle.messages);
    });
    LocaleBundles.loading.set(language, pending);
    pending.catch(() => LocaleBundles.loading.delete(language));
    return pending;
  }

  /** 已就绪的文案表；还没下载好的语言给英文（`AppLocale` 只在下载完之后才切过去，正常走不到）。 */
  static loaded(language: ContentLanguage): LocaleMessages {
    return LocaleBundles.ready.get(language) ?? en;
  }
}
