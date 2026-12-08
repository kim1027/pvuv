import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import type { ContentLanguage } from '@/core/locale/domain';
import {
  AcceptedSchema,
  LogoutSchema,
  type ResetPeek,
  ResetPeekSchema,
  type Session,
  SessionSchema,
} from '@/repositories/auth/schema';
import { BaseRepository } from '@/repositories/base.repository';

/** auth 接口的路径（邮箱 + 密码的在 `/auth/email/*`，2026-12-05）。 */
class AuthApi {
  static readonly GOOGLE = '/auth/google';
  static readonly LOGOUT = '/auth/logout';
  static readonly ME = '/auth/me';
  static readonly EMAIL_SIGN_UP = '/auth/email/sign-up';
  static readonly EMAIL_SIGN_IN = '/auth/email/sign-in';
  static readonly EMAIL_VERIFY = '/auth/email/verify';
  static readonly EMAIL_RESEND = '/auth/email/resend';
  static readonly EMAIL_FORGOT = '/auth/email/forgot';
  static readonly EMAIL_RESET_PEEK = '/auth/email/reset/peek';
  static readonly EMAIL_RESET = '/auth/email/reset';
}

/**
 * 登录接口调用层：拼 path、挂 schema、原样透传信封，不存状态、不判业务语义（那是 `AuthStore` / `EmailAuthStore` 的事）。
 * **完全不碰令牌**：会话在 backend 种的 HttpOnly cookie 里。
 *
 * 种会话的几个请求（Google、邮箱登录、确认邮箱、重设密码）都用 `serial`：响应种下会话 cookie，之后的请求都靠它，
 * 不能与它并发出发（meme 的做法）。
 */
@injectable()
export class AuthRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  /** Google 换码登录。 */
  loginWithGoogle(code: string, redirectUri: string): Promise<HttpResponse<Session>> {
    return this.http.post(AuthApi.GOOGLE, { code, redirect_uri: redirectUri }, { mode: 'serial', schema: SessionSchema });
  }

  logout() {
    return this.http.post(AuthApi.LOGOUT, {}, { schema: LogoutSchema });
  }

  /** 当前用户与免费内测开关。免登录：访客回 `user: null`，不是 401。 */
  me(): Promise<HttpResponse<Session>> {
    return this.http.get(AuthApi.ME, { schema: SessionSchema });
  }

  /**
   * 存账号的界面语言（顶条「Language」，2026-12-07 i18n 第 3 期）：回更新后的登录态（与 `me` 同形）。
   * @param locale 只发写死的选项；后端认不出回 `ERR_AUTH_LOCALE_INVALID`
   */
  updateLocale(locale: ContentLanguage): Promise<HttpResponse<Session>> {
    return this.http.patch(AuthApi.ME, { locale }, { schema: SessionSchema });
  }

  /**
   * 邮箱注册：回「收到了」（不说邮箱有没有被用过）。
   *
   * 下面几个免登录的请求都带 `locale`（当前界面语言）：那时还没有账号或没登录，后端靠它挑认证邮件的语言
   * （账号上选过的优先，`AccountLocale::for_mail`），注册时还写进新账号。
   */
  signUpWithEmail(email: string, password: string, turnstileToken: string, locale: ContentLanguage) {
    return this.http.post(
      AuthApi.EMAIL_SIGN_UP,
      { email, password, turnstile_token: turnstileToken, locale },
      { schema: AcceptedSchema },
    );
  }

  /** 登录也带 `locale`：没确认邮箱的账号登录时后端会补发确认信（02g）。 */
  signInWithEmail(email: string, password: string, turnstileToken: string, locale: ContentLanguage): Promise<HttpResponse<Session>> {
    return this.http.post(
      AuthApi.EMAIL_SIGN_IN,
      { email, password, turnstile_token: turnstileToken, locale },
      { mode: 'serial', schema: SessionSchema },
    );
  }

  /** 确认邮箱并登录（令牌来自确认信里链接的 `#token=`）。 */
  verifyEmail(token: string): Promise<HttpResponse<Session>> {
    return this.http.post(AuthApi.EMAIL_VERIFY, { token }, { mode: 'serial', schema: SessionSchema });
  }

  resendConfirm(email: string, turnstileToken: string, locale: ContentLanguage) {
    return this.http.post(AuthApi.EMAIL_RESEND, { email, turnstile_token: turnstileToken, locale }, { schema: AcceptedSchema });
  }

  forgotPassword(email: string, turnstileToken: string, locale: ContentLanguage) {
    return this.http.post(AuthApi.EMAIL_FORGOT, { email, turnstile_token: turnstileToken, locale }, { schema: AcceptedSchema });
  }

  /** 看一眼重设链接还能不能用（不消耗）。 */
  peekReset(token: string): Promise<HttpResponse<ResetPeek>> {
    return this.http.post(AuthApi.EMAIL_RESET_PEEK, { token }, { schema: ResetPeekSchema });
  }

  resetPassword(token: string, password: string): Promise<HttpResponse<Session>> {
    return this.http.post(AuthApi.EMAIL_RESET, { token, password }, { mode: 'serial', schema: SessionSchema });
  }
}
