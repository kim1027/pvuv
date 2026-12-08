/**
 * 失败提示（`core/locale/failure-message.ts` 的 `FailureMessage`）。
 *
 * 后端业务码（`errcode.ERR_…`，2026-12-07 i18n 第 3 期收进来）：**英文界面不用这些值**，直接显示后端的 `message`（规则见 `FailureMessage`）；
 * 这里的英文是译文的原文，逐字抄后端（`crates/uvmeter-server/src` 下各模块的 `error.rs`，撇号照后端写直的），后端改了句子要同步改这里和译文。
 * 后端句子里带具体内容的（重名时的名字、改套餐受阻的三种原因），这里写不带内容的通用说法，译文照它译。
 * `ERR_COMMON_INVALID`（各处校验各自的句子）、`ERR_AUTH_REQUIRED`（401 由 `SessionExpiry` 送去登录页，不显示）不收。
 */
export default {
  // 传输层失败（负码：断网、超时、HTTP 错误、响应解析失败）。抽语言包之前写在 `FrontendHttpClientConfig.presentFailure`，四种同一句
  'errcode.transport': 'Couldn’t reach the server. Check your connection and try again.',

  // ---- 通用（`http/error.rs`、`http/server.rs`）----
  'errcode.ERR_INTERNAL': 'internal error',
  'errcode.ERR_COMMON_NOT_FOUND': 'Not found.',

  // ---- 登录（`modules/auth/error.rs`）。登录注册页多数按业务码挑自己的文案（`AuthCopy`），这几条是兜底 ----
  'errcode.ERR_AUTH_REDIRECT_INVALID': 'Invalid OAuth redirect address.',
  'errcode.ERR_AUTH_GOOGLE_EXCHANGE': 'Google sign-in failed. Please try again.',
  'errcode.ERR_AUTH_EMAIL_UNVERIFIED': "This Google account's email is not verified.",
  'errcode.ERR_AUTH_ACCOUNT_DELETED': 'This account has been deleted.',
  'errcode.ERR_AUTH_GOOGLE_UNCONFIGURED': 'Google sign-in is not configured on this server.',
  'errcode.ERR_AUTH_HUMAN_CHECK': "We couldn't check that you're a person.",
  'errcode.ERR_AUTH_PASSWORD_LENGTH': 'Use a password of at least 8 characters.',
  'errcode.ERR_AUTH_EMAIL_INVALID': "That doesn't look like an email address.",
  'errcode.ERR_AUTH_CREDENTIALS': "That email and password don't match.",
  'errcode.ERR_AUTH_EMAIL_NOT_CONFIRMED': 'Confirm your email first.',
  'errcode.ERR_AUTH_LINK_EXPIRED': 'This link has expired or was already used.',
  'errcode.ERR_AUTH_TOO_MANY': 'Too many tries for this email.',
  'errcode.ERR_AUTH_EMAIL_UNAVAILABLE': "Email sign-in isn't working right now.",
  // 第 3 期新增（`PATCH /auth/me` 等的 `locale` 不是 en / zh）
  'errcode.ERR_AUTH_LOCALE_INVALID': "That language isn't supported.",

  // ---- 站点、目标、漏斗 ----
  'errcode.ERR_SITE_NOT_FOUND': 'Site not found.',
  'errcode.ERR_SITE_EDGE_SYNC': 'Could not publish the site to the edge. Nothing was saved; please retry.',
  'errcode.ERR_GOAL_NOT_FOUND': 'Goal not found.',
  // 后端原文带名字：You already have a goal called “{name}”. Pick another name.
  'errcode.ERR_GOAL_NAME_TAKEN': 'You already have a goal with this name. Pick another name.',
  'errcode.ERR_FUNNEL_NOT_FOUND': 'Funnel not found.',
  'errcode.ERR_FUNNEL_NAME_TAKEN': 'You already have a funnel with this name. Pick another name.',

  // ---- 套餐（`modules/billing/error.rs`）----
  'errcode.ERR_BILLING_PRICE_UNAVAILABLE': "This plan isn't available to buy right now.",
  'errcode.ERR_BILLING_ALREADY_SUBSCRIBED':
    "You're already on this plan, or your subscription is canceling or has a failed payment. Resume it or wait until it ends.",
  // 后端按原因给三句（已排了一次改套餐 / 账期一小时内结束 / 订阅不在生效中），这里是通用说法
  'errcode.ERR_BILLING_PLAN_CHANGE_BLOCKED': "Your plan can't be changed right now.",
  'errcode.ERR_BILLING_RESUME_NOT_ALLOWED': "This subscription can't be resumed. You can subscribe again after it ends.",
  'errcode.ERR_BILLING_CHECKOUT_NOT_FOUND': 'Checkout not found.',
  'errcode.ERR_BILLING_SUBSCRIPTION_NOT_FOUND': "You don't have a subscription to manage.",
  'errcode.ERR_BILLING_GATEWAY': "The payment service didn't respond. Nothing was changed; please try again.",
  'errcode.ERR_BILLING_UNAVAILABLE': "Payments aren't available on this server.",
  'errcode.ERR_BILLING_FREE_BETA': "Uvmeter is free while it's in beta, so there's nothing to buy yet.",

  // ---- 免费工具（`modules/tool/error.rs`）----
  'errcode.ERR_TOOL_URL_INVALID': "That page address isn't valid.",
};
