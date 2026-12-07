/**
 * 登录类页面各屏的 `data-screen-label`（`AuthPage` 的 `label`）：设计稿 02 一组的编号 + 屏名，给对稿与截图用，不是给用户读的字，
 * 不进语言包、不译（2026-12-07 i18n 第 1 期）。写成常量而不是 JSX 字面量：`no-hardcoded-jsx-text` 拦 `label` 属性的字面量。
 */
export class AuthScreen {
  static readonly SIGN_IN = '02 Sign in';
  static readonly CHECK_INBOX = '02l Check your inbox';
  static readonly CREATE_ACCOUNT = '02k Create account';
  static readonly FORGOT = '02o Forgot password';
  static readonly RESET_SENT = '02p Reset email sent';
  static readonly NEW_PASSWORD = '02q New password';
  static readonly RESET_EXPIRED = '02r Reset link expired';
  static readonly UNAVAILABLE = '02e Sign-in unavailable';
  static readonly LINK_EXPIRED = '02n Link expired';
  static readonly CONFIRMING = '02m Confirming your email';
  static readonly SIGNING_IN = '02b Signing in';
}
