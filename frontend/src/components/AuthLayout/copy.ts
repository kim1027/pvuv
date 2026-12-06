import { SiteConfig } from '@/core/site/config';
import type { SignInError } from '@/stores/auth';
import type { EmailAuthError } from '@/stores/email-auth';

/** 一条就地错误（`Notice`）：发生了什么 + 能做什么。 */
export interface AuthNoticeCopy {
  title: string;
  body: string;
}

/**
 * 登录类页面的文案，照设计稿 02 一组逐字搬过来（`SignInScreenV2` 的 `errors` 与各表单）。几页共用，集中在这里，
 * 免得同一个错误在登录页和注册页说法不一样。
 */
export class AuthCopy {
  /** 02e：我们这边的问题。Flow v2 改的托管服务说法（2026-12-03 不做自托管），Google 没配与邮箱登录不可用共用。 */
  static readonly UNAVAILABLE: AuthNoticeCopy = {
    title: 'Sign-in isn’t working right now',
    body: `This is on our side, not your account. Try again in a few minutes, or email ${SiteConfig.SUPPORT_EMAIL} if it keeps happening.`,
  };

  /** Google 那一路的失败（02d–02e；02c「Not allowed」随允许名单一起去掉）。 */
  static readonly GOOGLE: Record<SignInError, AuthNoticeCopy> = {
    unverified: {
      title: 'This Google account’s email isn’t verified',
      body: 'Verify your email with Google first, or use a different account.',
    },
    googleFailed: {
      title: 'Google sign-in didn’t finish',
      body: 'The sign-in link expired or was already used. Nothing was changed. Try again.',
    },
    unconfigured: AuthCopy.UNAVAILABLE,
  };

  /** 「At least 8 characters.」与太短时的就地提示（02k / 02q）。 */
  static readonly PASSWORD_HINT = 'At least 8 characters.';
  static readonly PASSWORD_SHORT = 'Use at least 8 characters. A short sentence works well.';
  static readonly EMAIL_INVALID = 'That doesn’t look like an email address.';

  /**
   * 邮箱表单的失败 → 卡片顶上的提示（02f / 02g / 02i / 02j / 02e）。`passwordLength`、`emailInvalid` 是输入框下的就地提示，
   * `linkExpired` 是整张卡换成 02n / 02r，都不在这里。
   * @param email 用户填的邮箱（02g 的正文里要说「我们给 xx 发过链接」）
   */
  static notice(error: EmailAuthError, email: string): AuthNoticeCopy | null {
    switch (error) {
      case 'credentials':
        return {
          title: 'That email and password don’t match',
          body: 'Check both and try again. Signed up with Google? Use Continue with Google above, or set a password with Forgot password.',
        };
      case 'notConfirmed':
        return {
          title: 'Confirm your email first',
          body: `We sent a link to ${email} when you signed up. Open it to finish, or get a new one below.`,
        };
      case 'tooMany':
        return { title: 'Too many tries for this email', body: 'Wait 15 minutes and try again, or reset your password now.' };
      case 'humanCheck':
        return {
          title: 'We couldn’t check that you’re a person',
          body: 'Cloudflare’s check didn’t pass. Reload the page and try again; if you use a VPN or a strict blocker, try turning it off.',
        };
      // 设计稿没画这一种（与 Google 登录共用后端的「账号已删除」）：照 02e 的句式补的
      case 'accountDeleted':
        return { title: 'This account has been deleted', body: `If that’s a mistake, email ${SiteConfig.SUPPORT_EMAIL}.` };
      case 'unavailable':
        return AuthCopy.UNAVAILABLE;
      default:
        return null;
    }
  }
}
