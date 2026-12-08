import type { IntlShape } from 'react-intl';
import type { DocShotLang } from '@/core/docs/doc-shots';
import { AppLocale } from '@/core/locale';
import { LocaleBundles } from '@/core/locale/locale-bundles';
import type en from '@/locales/en';

/** 语言包里的一条 key。各语言 key 相同（译文 `satisfies Record<keyof typeof en, string>`），英文是唯一原文，按它取类型：写错 key 是 typecheck 错误。 */
type ShotMessageId = keyof typeof en;

/**
 * 截图脚本按界面文字找元素时的「界面文字」：从控制台用的同一份语言包取（2026-12-08 中文截图上线）。
 *
 * 为什么不在脚本里写死：原来写死英文（「+ New funnel」「Add funnel」…），中文控制台上全都找不到；手抄一份中文又会与语言包各改各的。
 * 能用结构定位的（`role`、`data-screen-label` 的设计稿编号、`input[value]`）就不经这里，只有按钮名、标签名、提示这类本来就是
 * 「用户看到的字」的才用它 —— 按用户看到的字点，界面文案一改，截图脚本跟着语言包走，不必同步两处。
 *
 * 取字与格式化走 `AppLocale.intl(lang)`（与控制台同一个 `IntlShape`：ICU 复数、数字千分位的写法逐字一致），语言包由
 * `LocaleBundles.ensure` 下载（与控制台切语言同一条路）。
 */
export class ShotText {
  private constructor(
    readonly lang: DocShotLang,
    private readonly intl: IntlShape,
  ) {}

  /** @returns 这种语言的界面文字（语言包已就绪） */
  static async of(lang: DocShotLang): Promise<ShotText> {
    await LocaleBundles.ensure(lang);
    return new ShotText(lang, AppLocale.intl(lang));
  }

  /**
   * 一条界面文字。富文本占位（如 `funnels.modal.stepsHint` 的 `{any}`）由调用方传纯文本：DOM 里那段的 textContent 就是它。
   * @param id 语言包 key
   * @param values ICU 参数
   */
  t(id: ShotMessageId, values?: Readonly<Record<string, string | number>>): string {
    return this.intl.formatMessage({ id }, values);
  }

  /** 整数，按这种语言的千分位（控制台 `NumberFormat.int` 同一个 locale）。 */
  int(value: number): string {
    return this.intl.formatNumber(value);
  }
}
