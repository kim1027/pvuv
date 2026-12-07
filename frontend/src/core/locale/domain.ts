/**
 * `core/locale` 的类型。实现在 `core/locale/index.ts`（界面语言 `AppLocale`）、`page-language.ts`（公开页语言的规则）、
 * `locale-tags.ts`（语言标签的写法）与 `failure-message.ts`（失败提示）。
 */

/**
 * 本仓的语言（系统设计 `docs/design/2026-12-07-i18n-zh.md` §2：内部只用 `en` / `zh`，对外的写法 `zh-CN` 等只在 `LocaleTags` 一处换）。
 *
 * 与 meme 的出入：meme 把界面语言（`AppLocaleCode`，`en-US` 这类 react-intl 的 locale）与公开页的内容语言（`ContentLanguage`）分成两个类型；
 * 本仓两边是同一组取值，只差对外写法，所以只留这一个类型，对外写法由 `LocaleTags` 换算（不在各处各写一遍 `zh-CN`）。
 */
export type ContentLanguage = 'en' | 'zh';

/** 一种语言的文案表（key → ICU 消息）。 */
export type LocaleMessages = Readonly<Record<string, string>>;

/**
 * 按需加载的一种语言（`src/locales/<语言>.ts` 的默认导出，见 `LocaleBundles`）。
 * 第 1 期（2026-12-07）只有英文、没有按需语言，类型留给第 2 / 3 期加中文时用（照 meme 首发只有英文时的做法）。
 */
export interface LazyLocaleBundle {
  readonly messages: LocaleMessages;
}

/** 能翻译的失败：HTTP 信封满足这个形状（`@uvmeter/http-client` 的 `HttpResponse`）。 */
export interface FailureLike {
  readonly code: number;
  readonly errcode?: string;
  readonly message: string;
}
