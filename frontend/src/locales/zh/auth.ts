import type en from '@/locales/en/auth';

/**
 * 中文 auth 模块（与 `@/locales/en/auth` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。2026-12-08 第 4 期 APP 批母语审校。
 *
 * - 「Continue with Google」写「使用 Google 账号继续」：与中文认证邮件里的写法一致（后端 `AuthMailer`，两边一起改）。
 * - 按钮、标题要短；`{brand}` 是 Uvmeter（不译）。
 */
export default {
  'auth.documentTitle.signIn': '登录 — {brand}',
  'auth.documentTitle.signUp': '创建账号 — {brand}',
  'auth.documentTitle.forgot': '重设密码 — {brand}',
  'auth.documentTitle.reset': '设置新密码 — {brand}',
  'auth.documentTitle.verify': '正在确认邮箱 — {brand}',
  'auth.documentTitle.oauth': '正在登录 — {brand}',

  'auth.layout.homeLabel': '{brand} 首页',
  'auth.layout.backHome': '← 返回首页',
  'auth.layout.legal': '使用 Google 登录时，我们只读取你的姓名、邮箱和头像。继续即表示你同意<terms>服务条款</terms>和<privacy>隐私政策</privacy>。',
  'auth.inbox.title': '去邮箱查收',
  'auth.inbox.confirmBody': '我们已向 {email} 发送确认链接，打开链接确认邮箱即可完成注册。',
  'auth.inbox.confirmNote': '链接 24 小时内有效。一分钟后还没收到？请检查垃圾邮件，或重新发送。',
  'auth.inbox.resetBody': '如果 {email} 注册过 {brand} 账号，设置新密码的链接已经发出。',
  'auth.inbox.resetNote': '链接 1 小时内有效。点开链接之前，密码不会有任何变化。',
  'auth.inbox.resendIn': '{time} 后可重新发送',
  'auth.inbox.sending': '正在发送…',
  'auth.inbox.resend': '重新发送',

  'auth.google.continue': '使用 Google 账号继续',
  'auth.google.opening': '正在打开 Google…',
  'auth.google.or': '或',

  'auth.field.email': '邮箱',
  'auth.field.emailPlaceholder': 'you@company.com',
  'auth.field.password': '密码',
  'auth.field.newPassword': '新密码',
  'auth.field.passwordHint': '至少 8 个字符。',
  'auth.field.passwordShort': '至少需要 8 个字符，用一句短句就很合适。',
  'auth.field.emailInvalid': '邮箱地址格式不对。',

  'auth.action.signIn': '登录',
  'auth.action.backToSignIn': '返回登录',
  'auth.action.sendNewLink': '发送新链接',
  'auth.action.changedMind': '改主意了？',

  'auth.error.unavailable.title': '登录暂时不可用',
  'auth.error.unavailable.body': '问题出在我们这边，与你的账号无关。请过几分钟再试；如果一直这样，请发邮件到 {support}。',
  'auth.error.unverified.title': '这个 Google 账号的邮箱还没有验证',
  'auth.error.unverified.body': '请先在 Google 验证邮箱，或者换一个账号。',
  'auth.error.googleFailed.title': 'Google 登录没有完成',
  'auth.error.googleFailed.body': '登录链接已过期或已被使用，账号没有任何改动，请重试。',
  'auth.error.credentials.title': '邮箱和密码不匹配',
  'auth.error.credentials.body': '请检查后重试。如果是用 Google 注册的，请点上方「使用 Google 账号继续」，或通过「忘记密码」设置密码。',
  'auth.error.notConfirmed.title': '请先确认邮箱',
  'auth.error.notConfirmed.body': '注册时我们已向 {email} 发送确认链接，打开即可完成注册；也可以在下方重新获取。',
  'auth.error.tooMany.title': '这个邮箱尝试次数过多',
  'auth.error.tooMany.body': '请等 15 分钟再试，或者现在就重设密码。',
  'auth.error.humanCheck.title': '没能确认你是真人',
  'auth.error.humanCheck.body': 'Cloudflare 的验证没有通过。请刷新页面后重试；如果你在用 VPN 或严格的拦截插件，可以先关掉试试。',
  'auth.error.accountDeleted.title': '这个账号已删除',
  'auth.error.accountDeleted.body': '如果这是误操作，请发邮件到 {support}。',

  'auth.toast.signedIn': '已登录：{email}',
  'auth.toast.signedInYou': '已登录',
  'auth.toast.passwordSet': '密码已设置，已登录：{email}',
  'auth.toast.passwordSetYou': '密码已设置，已登录',
  'auth.toast.emailConfirmed': '邮箱已确认，已登录：{email}',
  'auth.toast.emailConfirmedYou': '邮箱已确认，已登录',

  'auth.login.title': '登录 {brand}',
  'auth.login.lead': '使用 Google 账号，或注册时的邮箱和密码登录。',
  'auth.login.forgot': '忘记密码？',
  'auth.login.signingIn': '正在登录…',
  'auth.login.resetPassword': '重设密码',
  'auth.login.newTo': '第一次用 {brand}？',
  'auth.login.create': '创建账号',

  'auth.signup.title': '创建 {brand} 账号',
  'auth.signup.lead': '一个账号管理你所有的站点，无需绑定信用卡。',
  'auth.signup.creating': '正在创建账号…',
  'auth.signup.submit': '创建账号',
  'auth.signup.haveAccount': '已经有账号了？',
  'auth.signup.differentEmail': '换一个邮箱',

  'auth.forgot.title': '重设密码',
  'auth.forgot.lead': '输入你的 {brand} 账号邮箱，我们会发送设置新密码的链接。只用 Google 登录过的账号，也可以这样设置密码。',
  'auth.forgot.sending': '正在发送…',
  'auth.forgot.submit': '发送重设链接',
  'auth.forgot.remembered': '想起来了？',

  'auth.reset.checking': '正在检查链接…',
  'auth.reset.moment': '请稍候。',
  'auth.reset.expiredTitle': '这个重设链接已过期',
  'auth.reset.expiredBody': '重设链接 1 小时内有效，且只能用一次。你的密码没有改动。',
  'auth.reset.title': '设置新密码',
  'auth.reset.lead': '账号：{email}。设置后将自动登录，其他设备会退出登录。',
  'auth.reset.setting': '正在设置密码…',
  'auth.reset.submit': '设置密码并登录',

  'auth.verify.expiredTitle': '这个链接已过期',
  'auth.verify.expiredBody': '确认链接 24 小时内有效，且只能用一次。你的账号还在，登录后我们会重新发一封。',
  'auth.verify.expiredNote': '已经确认过了？直接登录即可。',
  'auth.verify.confirming': '正在确认邮箱…',
  'auth.verify.moment': '请稍候，马上就好。',

  'auth.oauth.title': '正在登录…',
  'auth.oauth.lead': '正在核对你的 Google 账号，只需一两秒。',
} satisfies Record<keyof typeof en, string>;
