import type { ContentLanguage } from './domain';

/**
 * 语言的**纯规则**：支持哪几种、对外各写成什么（`<html lang>`、hreflang、`og:locale`、react-intl 的 locale）、浏览器语言标签怎么归并、
 * 用户的选择存在哪个键。不碰 `window` 与框架，`vite.config` / `scripts` 也能引（经 `page-language.ts`，所以本文件 import 只写相对路径）。
 *
 * 对外写法（系统设计 `docs/design/2026-12-07-i18n-zh.md` §2，用户 2026-12-07 定「zh-CN」）：`<html lang>` / hreflang 用 `zh-CN`，
 * `og:locale` 用 `zh_CN`；另挂一条 `hreflang="zh"` 指向同一页（第 2 期）。
 * 与 meme 的出入：meme 只认主语言子标签（`es`、`de`），没有带地区的写法；`zh-CN` 的映射单独写在这里，别处不各写一遍。
 */
export class LocaleTags {
  /** 支持的语言（hreflang 与语言切换的顺序）。 */
  static readonly SUPPORTED: readonly ContentLanguage[] = ['en', 'zh'];

  /** 认不出、或这种语言还没发布时的兜底。英文是唯一的原文（§1）。 */
  static readonly FALLBACK: ContentLanguage = 'en';

  /** 存用户选择的 localStorage 键（§2：照本仓 `uvmeter-*` 的叫法，同 `uvmeter-theme`）。 */
  static readonly STORAGE_KEY = 'uvmeter-locale';

  /**
   * react-intl / `Intl` 用的 locale。英文写 `en-US`：抽语言包之前全站的数字与日期都是 `Intl.*Format('en-US')`，
   * 换成按语言取之后同一个写法，英文界面一个字不变（第 1 期的验收是英文零差异）。
   */
  private static readonly INTL: Readonly<Record<ContentLanguage, string>> = { en: 'en-US', zh: 'zh-CN' };

  /** `<html lang>` 与 hreflang。英文页现在写的是 `en`（`routes/__root.tsx`），不改。 */
  private static readonly HTML: Readonly<Record<ContentLanguage, string>> = { en: 'en', zh: 'zh-CN' };

  /** `og:locale`（Open Graph 用下划线）。 */
  private static readonly OG: Readonly<Record<ContentLanguage, string>> = { en: 'en_US', zh: 'zh_CN' };

  /**
   * 一种语言的页在 hreflang 里挂哪几个值（第 2 期，2026-12-07）。中文挂两条指向同一页：`zh-CN`（用户定的写法）与 `zh`——
   * 只写 `zh-CN` 时，浏览器语言是 `zh-SG`、`zh-TW` 这类的中文用户匹配不上，会落到 x-default 的英文页（系统设计 §2）。
   * Google 允许同一地址挂多个 hreflang 值；只写在页面 `<head>`（{@link hreflangs}），sitemap 不写（2026-12-08 照 meme）。
   */
  private static readonly HREFLANG: Readonly<Record<ContentLanguage, readonly string[]>> = { en: ['en'], zh: ['zh-CN', 'zh'] };

  /**
   * 各语言用自己的文字写的名字（页脚语言切换，设计稿 W1「语言名各用自己的文字写（English、简体中文），不翻译」）：
   * 不进语言包——它在任何语言的页上都是同一个写法，读者靠它找到自己的语言。
   */
  private static readonly AUTONYM: Readonly<Record<ContentLanguage, string>> = { en: 'English', zh: '简体中文' };

  /** hreflang 里没有明确语言偏好时给的那一份（x-default → 英文，系统设计 §2）。 */
  static readonly X_DEFAULT = 'x-default';

  /** react-intl / `Intl` 的 locale。 */
  static intl(language: ContentLanguage): string {
    return LocaleTags.INTL[language];
  }

  /** `<html lang>` 与 hreflang 的写法。 */
  static html(language: ContentLanguage): string {
    return LocaleTags.HTML[language];
  }

  /** `og:locale` 的写法。 */
  static og(language: ContentLanguage): string {
    return LocaleTags.OG[language];
  }

  /**
   * 把几句话拼成一段时句与句之间的空白：英文一个空格，中文没有（句号是全角的，后面再加空格会多出一格；
   * 2026-12-07 第 2 期，条款里按套餐拼的那段最先遇到）。
   * @param locale react-intl 的 locale（`intl.locale`）
   */
  static sentenceGap(locale: string): string {
    return LocaleTags.normalize(locale) === 'zh' ? '' : ' ';
  }

  /** 这种语言自己的名字（见 {@link AUTONYM}）。 */
  static autonym(language: ContentLanguage): string {
    return LocaleTags.AUTONYM[language];
  }

  /** 这种语言的页在 hreflang 里挂的值（见 {@link HREFLANG}）。 */
  static hreflangs(language: ContentLanguage): readonly string[] {
    return LocaleTags.HREFLANG[language];
  }

  /**
   * 把任意语言标签归并到支持的语言；认不出给 null。按主语言子标签归并（`zh-TW`、`zh-Hans`、`zh_CN` → zh，`en-GB` → en），
   * 大小写与分隔符（`-` / `_`）都不讲究。react-intl 的 locale（`en-US`、`zh-CN`）也经这里换回内部的语言。
   */
  static normalize(raw: string | null | undefined): ContentLanguage | null {
    const [primary = ''] = (raw ?? '').trim().toLowerCase().replace(/_/g, '-').split('-');
    return LocaleTags.SUPPORTED.find((language) => language === primary) ?? null;
  }

  /** 类型守卫：localStorage 里的值、将来账号上的偏好，都要先过它。 */
  static isSupported(value: unknown): value is ContentLanguage {
    return LocaleTags.SUPPORTED.includes(value as ContentLanguage);
  }
}
