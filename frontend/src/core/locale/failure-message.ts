import { AppLocale } from '@/core/locale';
import type { FailureLike } from '@/core/locale/domain';
import { LocaleTags } from '@/core/locale/locale-tags';

/**
 * 失败提示按界面语言给 —— **后端提示在前端翻译**，后端仍回英文 `message`、不做语言协商（照 meme 的 `FailureMessage`，§2「报错」）。
 *
 * 调用点是 HTTP 出口（`FrontendHttpClientConfig.presentFailure`，所有接口的 `message` 在那里统一改写）。
 *
 * ## 查找规则
 *
 * - **后端业务失败**：界面是英文时**直接用后端原文**——它本来就是写给用户看的英文，有的还带着具体内容（「You already have a goal
 *   called “Signup”」），英文界面与抽语言包之前一字不差。其余语言按 `errcode` 查 `errcode.<ERR_…>`，查不到也用后端原文。
 *   2026-12-07 第 3 期：英文包收了这些 key（中英 key 要一一对应，`locales:check`），英文值抄后端原文、只作译文的原文，界面上不用；
 *   带具体内容的几条，译文写成不带内容的说法（输入框里就是用户刚填的值）。`ERR_COMMON_INVALID` 不收：原文是各处校验各自的句子，
 *   一个码对不上一句译文，中文界面仍显示后端英文（多数在前端已先拦下）。
 * - **传输层失败**（负码，没走到后端）：`@uvmeter/http-client` 造的原文是给开发者看的（`/api/x — HTTP 500`），任何语言都换成 `errcode.transport`。
 *
 * 与 meme 的出入：meme 按传输失败的种类（network / timeout / parse / http）各给一句；本仓抽语言包之前四种都是同一句
 * 「Couldn’t reach the server…」，照抄这个行为，只留一个 key。meme 还按失败 `data.reason` 细分同一个码，本仓后端没有这种用法，不搬。
 */
export class FailureMessage {
  private static readonly TRANSPORT_ID = 'errcode.transport';

  /** 给人看的失败文案（当前界面语言）。 */
  static of(failure: FailureLike): string {
    const intl = AppLocale.intl();
    if (failure.code < 0) return intl.formatMessage({ id: FailureMessage.TRANSPORT_ID });
    if (!failure.errcode || AppLocale.current() === LocaleTags.FALLBACK) return failure.message;
    const id = `errcode.${failure.errcode}`;
    if (!intl.messages[id]) return failure.message;
    return intl.formatMessage({ id });
  }
}
