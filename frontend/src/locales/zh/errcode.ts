import type en from '@/locales/en/errcode';

/**
 * 中文 errcode 模块（与 `@/locales/en/errcode` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 * 后端业务码（`errcode.ERR_…`）的译文是第 3 期（中文控制台）加的：中文界面按业务码显示这里，英文界面直接显示后端原文（`FailureMessage`）。
 * 后端原文带名字的（重名）译成不带名字的说法：输入框里就是用户刚填的名字。
 */
export default {
  'errcode.transport': '连不上服务器，请检查网络连接后重试。',

  'errcode.ERR_INTERNAL': '服务器出了点问题，请稍后重试。',
  'errcode.ERR_COMMON_NOT_FOUND': '找不到这项内容。',

  'errcode.ERR_AUTH_REDIRECT_INVALID': 'OAuth 回调地址无效。',
  'errcode.ERR_AUTH_GOOGLE_EXCHANGE': 'Google 登录失败，请重试。',
  'errcode.ERR_AUTH_EMAIL_UNVERIFIED': '这个 Google 账号的邮箱还没有验证。',
  'errcode.ERR_AUTH_ACCOUNT_DELETED': '这个账号已删除。',
  'errcode.ERR_AUTH_GOOGLE_UNCONFIGURED': '这台服务器没有配置 Google 登录。',
  'errcode.ERR_AUTH_HUMAN_CHECK': '没能确认你是真人。',
  'errcode.ERR_AUTH_PASSWORD_LENGTH': '密码至少要 8 个字符。',
  'errcode.ERR_AUTH_EMAIL_INVALID': '这看起来不是一个邮箱地址。',
  'errcode.ERR_AUTH_CREDENTIALS': '邮箱和密码不匹配。',
  'errcode.ERR_AUTH_EMAIL_NOT_CONFIRMED': '请先确认邮箱。',
  'errcode.ERR_AUTH_LINK_EXPIRED': '这个链接已过期或已经用过。',
  'errcode.ERR_AUTH_TOO_MANY': '这个邮箱尝试次数太多了。',
  'errcode.ERR_AUTH_EMAIL_UNAVAILABLE': '邮箱登录暂时不可用。',
  'errcode.ERR_AUTH_LOCALE_INVALID': '不支持这种语言。',

  'errcode.ERR_SITE_NOT_FOUND': '找不到这个站点。',
  'errcode.ERR_SITE_EDGE_SYNC': '没能把站点发布到边缘节点。什么都没有保存，请重试。',
  'errcode.ERR_GOAL_NOT_FOUND': '找不到这个目标。',
  'errcode.ERR_GOAL_NAME_TAKEN': '已经有同名的目标了，请换一个名字。',
  'errcode.ERR_FUNNEL_NOT_FOUND': '找不到这个漏斗。',
  'errcode.ERR_FUNNEL_NAME_TAKEN': '已经有同名的漏斗了，请换一个名字。',

  'errcode.ERR_BILLING_PRICE_UNAVAILABLE': '这个套餐暂时无法购买。',
  'errcode.ERR_BILLING_ALREADY_SUBSCRIBED': '你已经在用这个套餐，或者订阅正在取消、付款失败。请先恢复订阅，或等订阅结束。',
  'errcode.ERR_BILLING_PLAN_CHANGE_BLOCKED': '现在无法更换套餐。',
  'errcode.ERR_BILLING_RESUME_NOT_ALLOWED': '这个订阅无法恢复。等它结束后可以重新订阅。',
  'errcode.ERR_BILLING_CHECKOUT_NOT_FOUND': '找不到这笔付款。',
  'errcode.ERR_BILLING_SUBSCRIPTION_NOT_FOUND': '你还没有可以管理的订阅。',
  'errcode.ERR_BILLING_GATEWAY': '支付服务没有响应。什么都没有改动，请重试。',
  'errcode.ERR_BILLING_UNAVAILABLE': '这台服务器没有开通付款。',
  'errcode.ERR_BILLING_FREE_BETA': 'Uvmeter 免费内测期间不收费，现在还没有可以购买的套餐。',

  'errcode.ERR_TOOL_URL_INVALID': '这个页面地址无效。',
} satisfies Record<keyof typeof en, string>;
