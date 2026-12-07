/**
 * 登录类页面的文案（设计稿 02 一组，照 `SignInScreenV2` 逐字搬）：登录 `/login`、注册 `/signup`、忘记密码 `/forgot-password`、
 * 设新密码 `/reset-password`、确认邮箱 `/verify-email`、Google 回调 `/oauth/callback`，以及它们共用的外壳（`components/AuthLayout`）、
 * 就地错误（`AuthCopy`）、Google 按钮（`components/GoogleButton`）。都是应用页（SPA），只在浏览器渲染。
 * 设计稿编号（`data-screen-label`，如「02 Sign in」）不是给人读的字，不在这里（`AuthScreen`）。
 */
export default {
  // ---- 各页 `<title>`（`AuthDocumentTitle`，key 与 `AuthTitleKey` 一一对应）----
  'auth.documentTitle.signIn': 'Sign in — {brand}',
  'auth.documentTitle.signUp': 'Create your account — {brand}',
  'auth.documentTitle.forgot': 'Reset your password — {brand}',
  'auth.documentTitle.reset': 'Set a new password — {brand}',
  'auth.documentTitle.verify': 'Confirming your email — {brand}',
  'auth.documentTitle.oauth': 'Signing in — {brand}',

  // ---- 外壳（`AuthPage` / `CheckInbox` / `AuthLegal`）----
  'auth.layout.homeLabel': '{brand} home',
  'auth.layout.backHome': '← Back to home',
  // 设计稿 02 Flow v2：登录 / 注册即接受条款与隐私政策。「With Google we only read…」是 2026-12-05 改的说法：
  // 有了邮箱登录，原来的「We only read…」只对 Google 成立
  'auth.layout.legal':
    'With Google we only read your name, email and profile picture. By continuing you agree to the <terms>Terms</terms> and <privacy>Privacy Policy</privacy>.',
  // 「去看邮箱」（02l 注册后的确认信 · 02p 重设信）。确认信 24 小时、重设信 1 小时；重设信正文不说账号存不存在
  'auth.inbox.title': 'Check your inbox',
  'auth.inbox.confirmBody': 'We sent a link to {email}. Open it to confirm your email and finish signing up.',
  'auth.inbox.confirmNote': 'The link works for 24 hours. Not there after a minute? Check spam, or send it again.',
  'auth.inbox.resetBody': 'If an {brand} account uses {email}, a link to set a new password is on its way.',
  'auth.inbox.resetNote': 'The link works for 1 hour. Nothing changes until you use it.',
  // 「Send again」倒数 60 秒（与后端限频一致，`ResendCooldown`）；`{time}` 是「0:48」
  'auth.inbox.resendIn': 'Send again in {time}',
  'auth.inbox.sending': 'Sending…',
  'auth.inbox.resend': 'Send again',

  // ---- Google 按钮与分隔线（`components/GoogleButton`）----
  'auth.google.continue': 'Continue with Google',
  'auth.google.opening': 'Opening Google…',
  'auth.google.or': 'OR',

  // ---- 表单字段 ----
  'auth.field.email': 'Email',
  'auth.field.emailPlaceholder': 'you@company.com',
  'auth.field.password': 'Password',
  'auth.field.newPassword': 'New password',
  // 「At least 8 characters.」与太短时的就地提示（02k / 02q）
  'auth.field.passwordHint': 'At least 8 characters.',
  'auth.field.passwordShort': 'Use at least 8 characters. A short sentence works well.',
  'auth.field.emailInvalid': 'That doesn’t look like an email address.',

  // ---- 几页共用的按钮与链接 ----
  'auth.action.signIn': 'Sign in',
  'auth.action.backToSignIn': 'Back to sign in',
  'auth.action.sendNewLink': 'Send a new link',
  'auth.action.changedMind': 'Changed your mind?',

  // ---- 就地错误（`AuthCopy`，卡片顶上的 `Notice`：发生了什么 + 能做什么）----
  // 02e：我们这边的问题。Flow v2 改的托管服务说法（2026-12-03 不做自托管），Google 没配与邮箱登录不可用共用；`{support}` 是客服邮箱
  'auth.error.unavailable.title': 'Sign-in isn’t working right now',
  'auth.error.unavailable.body': 'This is on our side, not your account. Try again in a few minutes, or email {support} if it keeps happening.',
  // Google 那一路的失败（02d–02e；02c「Not allowed」随允许名单一起去掉）
  'auth.error.unverified.title': 'This Google account’s email isn’t verified',
  'auth.error.unverified.body': 'Verify your email with Google first, or use a different account.',
  'auth.error.googleFailed.title': 'Google sign-in didn’t finish',
  'auth.error.googleFailed.body': 'The sign-in link expired or was already used. Nothing was changed. Try again.',
  // 邮箱表单的失败（02f / 02g / 02i / 02j）
  'auth.error.credentials.title': 'That email and password don’t match',
  'auth.error.credentials.body':
    'Check both and try again. Signed up with Google? Use Continue with Google above, or set a password with Forgot password.',
  'auth.error.notConfirmed.title': 'Confirm your email first',
  'auth.error.notConfirmed.body': 'We sent a link to {email} when you signed up. Open it to finish, or get a new one below.',
  'auth.error.tooMany.title': 'Too many tries for this email',
  'auth.error.tooMany.body': 'Wait 15 minutes and try again, or reset your password now.',
  'auth.error.humanCheck.title': 'We couldn’t check that you’re a person',
  'auth.error.humanCheck.body':
    'Cloudflare’s check didn’t pass. Reload the page and try again; if you use a VPN or a strict blocker, try turning it off.',
  // 设计稿没画这一种（与 Google 登录共用后端的「账号已删除」）：照 02e 的句式补的
  'auth.error.accountDeleted.title': 'This account has been deleted',
  'auth.error.accountDeleted.body': 'If that’s a mistake, email {support}.',

  // ---- 登录成功的 toast：没有邮箱可写时说「you」----
  'auth.toast.signedIn': 'Signed in as {email}',
  'auth.toast.signedInYou': 'Signed in as you',
  'auth.toast.passwordSet': 'Password set — signed in as {email}',
  'auth.toast.passwordSetYou': 'Password set — signed in as you',
  'auth.toast.emailConfirmed': 'Email confirmed — signed in as {email}',
  'auth.toast.emailConfirmedYou': 'Email confirmed — signed in as you',

  // ---- 登录（02）----
  'auth.login.title': 'Sign in to {brand}',
  'auth.login.lead': 'Use Google, or the email and password you signed up with.',
  'auth.login.forgot': 'Forgot password?',
  'auth.login.signingIn': 'Signing in…',
  // 02i 试太多次时提交按钮变成去 02o
  'auth.login.resetPassword': 'Reset password',
  'auth.login.newTo': 'New to {brand}?',
  'auth.login.create': 'Create an account',

  // ---- 注册（02k → 02l）----
  'auth.signup.title': 'Create your {brand} account',
  'auth.signup.lead': 'One account for all your sites. No card needed.',
  'auth.signup.creating': 'Creating account…',
  'auth.signup.submit': 'Create account',
  'auth.signup.haveAccount': 'Already have an account?',
  'auth.signup.differentEmail': 'Use a different email',

  // ---- 忘记密码（02o → 02p）：只用过 Google 的账号也走这里设第一个密码 ----
  'auth.forgot.title': 'Reset your password',
  'auth.forgot.lead':
    'Enter the email you use for {brand}. We’ll send a link to set a new password — this also works if you’ve only used Google so far.',
  'auth.forgot.sending': 'Sending…',
  'auth.forgot.submit': 'Send reset link',
  'auth.forgot.remembered': 'Remembered it?',

  // ---- 设新密码（02q / 02r）。设计稿没画「在查」这一刻，用 02m 同款转圈顶一下 ----
  'auth.reset.checking': 'Checking your link…',
  'auth.reset.moment': 'One moment.',
  'auth.reset.expiredTitle': 'This reset link has expired',
  'auth.reset.expiredBody': 'Reset links work for 1 hour and only once. Your password hasn’t changed.',
  'auth.reset.title': 'Set a new password',
  'auth.reset.lead': 'For {email}. You’ll be signed in, and other devices will be signed out.',
  'auth.reset.setting': 'Setting password…',
  'auth.reset.submit': 'Set password and sign in',

  // ---- 确认邮箱（02m → 控制台；02n 链接过期）。确认即登录（2026-12-05 设计稿 02m「One moment — then you’re in.」）----
  'auth.verify.expiredTitle': 'This link has expired',
  'auth.verify.expiredBody':
    'Confirmation links work for 24 hours and only once. Your account is waiting — sign in and we’ll send a fresh one.',
  'auth.verify.expiredNote': 'Already confirmed? Just sign in.',
  'auth.verify.confirming': 'Confirming your email…',
  'auth.verify.moment': 'One moment — then you’re in.',

  // ---- Google 回调（02b）----
  'auth.oauth.title': 'Signing you in…',
  'auth.oauth.lead': 'Checking your Google account. This takes a second or two.',
};
