import type { IntlShape, MessageDescriptor } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import type { SignInError } from '@/stores/auth';
import type { EmailAuthError } from '@/stores/email-auth';

/** 一条就地错误（`Notice`）：发生了什么 + 能做什么。 */
export interface AuthNoticeCopy {
  title: string;
  body: string;
}

/** 登录成功的三种 toast：登录 · 设好新密码 · 确认了邮箱。 */
export type AuthToast = 'signedIn' | 'passwordSet' | 'emailConfirmed';

/**
 * 登录类页面的文案，照设计稿 02 一组逐字搬过来（`SignInScreenV2` 的 `errors` 与各表单），字在语言包 `auth.*`（2026-12-07 i18n 第 1 期）。
 * 几页共用，集中在这里，免得同一个错误在登录页和注册页说法不一样。各条的出处（设计稿编号）写在语言包里那条 key 的上方。
 */
export class AuthCopy {
  /** 输入框下的就地提示（02k / 02q）。 */
  static readonly PASSWORD_HINT: MessageDescriptor = { id: 'auth.field.passwordHint' };
  static readonly PASSWORD_SHORT: MessageDescriptor = { id: 'auth.field.passwordShort' };
  static readonly EMAIL_INVALID: MessageDescriptor = { id: 'auth.field.emailInvalid' };

  /** 卡片顶上那种错误的标题 + 正文（不含「我们这边的问题」，那条见 {@link unavailable}）。 */
  private static readonly NOTICES = {
    unverified: { title: { id: 'auth.error.unverified.title' }, body: { id: 'auth.error.unverified.body' } },
    googleFailed: { title: { id: 'auth.error.googleFailed.title' }, body: { id: 'auth.error.googleFailed.body' } },
    credentials: { title: { id: 'auth.error.credentials.title' }, body: { id: 'auth.error.credentials.body' } },
    notConfirmed: { title: { id: 'auth.error.notConfirmed.title' }, body: { id: 'auth.error.notConfirmed.body' } },
    tooMany: { title: { id: 'auth.error.tooMany.title' }, body: { id: 'auth.error.tooMany.body' } },
    humanCheck: { title: { id: 'auth.error.humanCheck.title' }, body: { id: 'auth.error.humanCheck.body' } },
    accountDeleted: { title: { id: 'auth.error.accountDeleted.title' }, body: { id: 'auth.error.accountDeleted.body' } },
  } as const satisfies Record<string, { title: MessageDescriptor; body: MessageDescriptor }>;

  /** toast 有邮箱可写时 · 没有时（说「you」）。 */
  private static readonly TOASTS: Readonly<Record<AuthToast, readonly [MessageDescriptor, MessageDescriptor]>> = {
    signedIn: [{ id: 'auth.toast.signedIn' }, { id: 'auth.toast.signedInYou' }],
    passwordSet: [{ id: 'auth.toast.passwordSet' }, { id: 'auth.toast.passwordSetYou' }],
    emailConfirmed: [{ id: 'auth.toast.emailConfirmed' }, { id: 'auth.toast.emailConfirmedYou' }],
  };

  /** 02e：我们这边的问题（Google 没配与邮箱登录不可用共用）。 */
  static unavailable(intl: IntlShape): AuthNoticeCopy {
    return AuthCopy.format(intl, { title: { id: 'auth.error.unavailable.title' }, body: { id: 'auth.error.unavailable.body' } });
  }

  /** Google 那一路的失败（02d–02e），回调页经 `/login?error=` 带回来。 */
  static google(intl: IntlShape, error: SignInError): AuthNoticeCopy {
    if (error === 'unconfigured') return AuthCopy.unavailable(intl);
    return AuthCopy.format(intl, AuthCopy.NOTICES[error]);
  }

  /**
   * 邮箱表单的失败 → 卡片顶上的提示（02f / 02g / 02i / 02j / 02e）。`passwordLength`、`emailInvalid` 是输入框下的就地提示，
   * `linkExpired` 是整张卡换成 02n / 02r，都不在这里。
   * @param email 用户填的邮箱（02g 的正文里要说「我们给 xx 发过链接」）
   */
  static notice(intl: IntlShape, error: EmailAuthError, email: string): AuthNoticeCopy | null {
    switch (error) {
      case 'credentials':
      case 'notConfirmed':
      case 'tooMany':
      case 'humanCheck':
      case 'accountDeleted':
        return AuthCopy.format(intl, AuthCopy.NOTICES[error], { email });
      case 'unavailable':
        return AuthCopy.unavailable(intl);
      default:
        return null;
    }
  }

  /**
   * 登录成功的 toast（「Signed in as …」）。
   * @param email 账号邮箱；没有时（会话还没回来）说「you」
   */
  static toast(intl: IntlShape, kind: AuthToast, email: string | null | undefined): string {
    const [withEmail, withoutEmail] = AuthCopy.TOASTS[kind];
    if (!email) return intl.formatMessage(withoutEmail);
    return intl.formatMessage(withEmail, { email });
  }

  /** 取一条提示的字；`{support}`（客服邮箱）每条都给，用不到的消息会忽略它。 */
  private static format(
    intl: IntlShape,
    copy: { title: MessageDescriptor; body: MessageDescriptor },
    values: Record<string, string> = {},
  ): AuthNoticeCopy {
    const all = { support: SiteConfig.SUPPORT_EMAIL, ...values };
    return { title: intl.formatMessage(copy.title, all), body: intl.formatMessage(copy.body, all) };
  }
}
