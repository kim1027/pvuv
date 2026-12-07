import { AppLocale } from '@/core/locale';
import type { FailureLike } from '@/core/locale/domain';

/**
 * 失败提示按界面语言给 —— **后端提示在前端翻译**，后端仍回英文 `message`、不做语言协商（照 meme 的 `FailureMessage`，§2「报错」）。
 *
 * 调用点是 HTTP 出口（`FrontendHttpClientConfig.presentFailure`，所有接口的 `message` 在那里统一改写）。
 *
 * ## 查找规则
 *
 * - **后端业务失败**：按 `errcode` 查 `errcode.<ERR_…>`；查不到用后端原文。英文语言包**不收**这些 key：后端的 `message`
 *   本来就是写给用户看的英文，第 1 期照旧直接显示（中文的业务码译文第 3 期加）。
 * - **传输层失败**（负码，没走到后端）：`@uvmeter/http-client` 造的原文是给开发者看的（`/api/x — HTTP 500`），换成 `errcode.transport`。
 *
 * 与 meme 的出入：meme 按传输失败的种类（network / timeout / parse / http）各给一句；本仓抽语言包之前四种都是同一句
 * 「Couldn’t reach the server…」，照抄这个行为，只留一个 key。meme 还按失败 `data.reason` 细分同一个码，本仓后端没有这种用法，不搬。
 */
export class FailureMessage {
  private static readonly TRANSPORT_ID = 'errcode.transport';

  /** 给人看的失败文案（当前界面语言）。 */
  static of(failure: FailureLike): string {
    const intl = AppLocale.intl();
    const id = failure.code < 0 ? FailureMessage.TRANSPORT_ID : failure.errcode ? `errcode.${failure.errcode}` : null;
    if (!id || !intl.messages[id]) return failure.message;
    return intl.formatMessage({ id });
  }
}
