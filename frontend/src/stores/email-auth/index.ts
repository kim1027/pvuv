import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable } from 'mobx';
import { AppLocale } from '@/core/locale';
import { AuthRepository } from '@/repositories/auth/auth.repository';
import { AuthErrorCode, type Session } from '@/repositories/auth/schema';
import { AuthStore } from '@/stores/auth';

/**
 * 邮箱 + 密码各个表单可能遇到的失败（与设计稿 02f–02r 一一对应，页面按它挑文案）：
 * - `credentials` 02f 邮箱和密码对不上 · `notConfirmed` 02g 还没确认邮箱 · `tooMany` 02i 试太多次 · `humanCheck` 02j Cloudflare 没通过；
 * - `linkExpired` 02n / 02r 链接过期或用过；`passwordLength` / `emailInvalid` 是输入框下的就地提示；
 * - `unavailable` 02e 我们这边的问题（服务端没配 Turnstile、问不到 Cloudflare、或请求根本没到服务器）；
 * - `accountDeleted` 账号已删除（与 Google 登录同一个后端码）。
 */
export type EmailAuthError =
  | 'credentials'
  | 'notConfirmed'
  | 'tooMany'
  | 'humanCheck'
  | 'linkExpired'
  | 'passwordLength'
  | 'emailInvalid'
  | 'unavailable'
  | 'accountDeleted';

/**
 * 邮箱 + 密码登录（2026-12-05，设计稿 02 / 02f–02s）。页面级的表单状态在各页自己手里，这里只管调接口、翻译失败种类，
 * 成功登录的几个（登录、确认邮箱、重设密码）把登录态交给 `AuthStore.acceptSession`，与 Google 登录走同一处。
 *
 * 会话级，只记着填过的邮箱（`draftEmail`），刻意没有 `dispose`。成功返回 null，失败返回失败种类（同 `AuthStore.loginWithGoogle` 的约定）。
 */
@injectable()
export class EmailAuthStore {
  /**
   * 密码长度（与后端 `PasswordHasher::MIN_LEN` / `MAX_LEN` 一致，按字符数）。前端先拦，省一次往返，也省一个 Turnstile 令牌。
   * 设计稿 02k：只有长度这一条规则。
   */
  static readonly PASSWORD_MIN = 8;
  static readonly PASSWORD_MAX = 128;

  /**
   * 填过的邮箱：登录、注册、忘记密码几页之间带着走（02i「Reset password」跳到 02o 时邮箱已经填好）。只在内存里，
   * 不进地址栏（地址会进日志、历史记录）也不进 localStorage。
   */
  draftEmail = '';

  constructor(
    @inject(AuthRepository) private readonly repo: AuthRepository,
    @inject(HttpClient) private readonly http: HttpClient,
    @inject(AuthStore) private readonly auth: AuthStore,
  ) {
    makeAutoObservable<EmailAuthStore, 'repo' | 'http' | 'auth'>(this, { repo: false, http: false, auth: false }, { autoBind: true });
  }

  setDraftEmail(email: string): void {
    this.draftEmail = email;
  }

  /** 密码长度合不合规（`Array.from` 按 Unicode 字符数，与后端的 `chars().count()` 一致）。 */
  static passwordOk(password: string): boolean {
    const length = Array.from(password).length;
    return length >= EmailAuthStore.PASSWORD_MIN && length <= EmailAuthStore.PASSWORD_MAX;
  }

  /**
   * 下面几个免登录请求带的 `locale` 一律是**当前界面语言**（`AppLocale.current()`；登录注册页是应用页，渲染前已按访客的选择切好）：
   * 后端靠它挑认证邮件的语言、注册时写进新账号（2026-12-07 i18n 第 3 期）。在这里取而不让页面传：页面不该知道请求要带语言。
   */
  async signIn(email: string, password: string, turnstileToken: string): Promise<EmailAuthError | null> {
    return this.session(await this.repo.signInWithEmail(email, password, turnstileToken, AppLocale.current()));
  }

  /** 注册：成功只代表「收到了」（拿已注册的邮箱注册也是成功，后端改发一封「你已经有账号了」）。 */
  async signUp(email: string, password: string, turnstileToken: string): Promise<EmailAuthError | null> {
    return this.accepted(await this.repo.signUpWithEmail(email, password, turnstileToken, AppLocale.current()));
  }

  async verifyEmail(token: string): Promise<EmailAuthError | null> {
    return this.session(await this.repo.verifyEmail(token));
  }

  async resendConfirm(email: string, turnstileToken: string): Promise<EmailAuthError | null> {
    return this.accepted(await this.repo.resendConfirm(email, turnstileToken, AppLocale.current()));
  }

  async forgotPassword(email: string, turnstileToken: string): Promise<EmailAuthError | null> {
    return this.accepted(await this.repo.forgotPassword(email, turnstileToken, AppLocale.current()));
  }

  /** 重设链接还能不能用：能用返回它的邮箱，不能用返回失败种类。 */
  async peekReset(token: string): Promise<{ email: string } | { error: EmailAuthError }> {
    const res = await this.repo.peekReset(token);
    if (this.http.isOk(res)) return { email: res.data.email };
    return { error: EmailAuthStore.errorOf(res.code) };
  }

  async resetPassword(token: string, password: string): Promise<EmailAuthError | null> {
    return this.session(await this.repo.resetPassword(token, password));
  }

  private session(res: HttpResponse<Session>): EmailAuthError | null {
    if (!this.http.isOk(res)) return EmailAuthStore.errorOf(res.code);
    this.auth.acceptSession(res.data);
    return null;
  }

  private accepted(res: HttpResponse<unknown>): EmailAuthError | null {
    return this.http.isOk(res) ? null : EmailAuthStore.errorOf(res.code);
  }

  /** 后端业务码 → 失败种类。没认出来的（含传输失败的负数码、500）一律当「我们这边的问题」。 */
  private static errorOf(code: number): EmailAuthError {
    switch (code) {
      case AuthErrorCode.CREDENTIALS:
        return 'credentials';
      case AuthErrorCode.EMAIL_NOT_CONFIRMED:
        return 'notConfirmed';
      case AuthErrorCode.TOO_MANY:
        return 'tooMany';
      case AuthErrorCode.HUMAN_CHECK:
        return 'humanCheck';
      case AuthErrorCode.LINK_EXPIRED:
        return 'linkExpired';
      case AuthErrorCode.PASSWORD_LENGTH:
        return 'passwordLength';
      case AuthErrorCode.EMAIL_INVALID:
        return 'emailInvalid';
      case AuthErrorCode.ACCOUNT_DELETED:
        return 'accountDeleted';
      default:
        return 'unavailable';
    }
  }
}
