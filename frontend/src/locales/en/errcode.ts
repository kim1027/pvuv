/**
 * 失败提示（`core/locale/failure-message.ts` 的 `FailureMessage`）。
 *
 * 后端业务码（`errcode.ERR_…`）英文**不收**：后端的 `message` 本来就是写给用户看的英文，查不到就显示原文（第 3 期中文控制台再加译文）。
 */
export default {
  // 传输层失败（负码：断网、超时、HTTP 错误、响应解析失败）。抽语言包之前写在 `FrontendHttpClientConfig.presentFailure`，四种同一句
  'errcode.transport': 'Couldn’t reach the server. Check your connection and try again.',
};
