import { Link, useNavigate } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';
import { AuthMessage, AuthPage, AuthSpinner } from '@/components/AuthLayout';
import { AuthCopy } from '@/components/AuthLayout/copy';
import { Notice } from '@/components/Notice';
import { LinkToken } from '@/core/auth/link-token';
import { useStores } from '@/stores';
import { GoogleOAuth } from '@/stores/auth/google-oauth';
import type { EmailAuthError } from '@/stores/email-auth';

/**
 * 同一个确认链接只提交一次：令牌只能用一次，React 开发模式会把 effect 跑两遍，第二次提交会把第一次刚用掉的令牌判成「过期」。
 * 用模块里的记录而不是 ref（同 `OAuthCallback` 的 `CallbackClaim`，meme 用 ref 时线上出过无限跳转）。
 */
class VerifyClaim {
  private static claimed = new Set<string>();

  static claim(token: string): boolean {
    if (VerifyClaim.claimed.has(token)) return false;
    VerifyClaim.claimed.add(token);
    return true;
  }
}

/**
 * 确认邮箱（设计稿 02m「Confirming your email…」→ 进控制台；02n 链接过期）。地址是确认信里的 `/verify-email#token=…`。
 * 确认即登录（2026-12-05 设计稿 02m「One moment — then you’re in.」）：点了邮件里的链接就证明了邮箱，不用再输一遍密码。
 */
const VerifyEmail = observer(() => {
  const { auth, emailAuth, ui } = useStores();
  const navigate = useNavigate();
  const [token] = useState(() => LinkToken.take());
  const [error, setError] = useState<EmailAuthError | null>(token ? null : 'linkExpired');

  useEffect(() => {
    if (!token || !VerifyClaim.claim(token)) return;
    void emailAuth.verifyEmail(token).then((failed) => {
      if (failed) {
        setError(failed);
        return;
      }
      ui.toast(`Email confirmed — signed in as ${auth.user?.email ?? 'you'}`);
      void navigate({ href: GoogleOAuth.DEFAULT_REDIRECT, replace: true });
    });
  }, [token, emailAuth, auth, ui, navigate]);

  if (error === 'linkExpired') {
    return (
      <AuthPage label="02n Link expired">
        <AuthMessage
          icon="expired"
          title="This link has expired"
          body="Confirmation links work for 24 hours and only once. Your account is waiting — sign in and we’ll send a fresh one."
          note="Already confirmed? Just sign in."
          primary={{ label: 'Sign in', onClick: () => void navigate({ to: '/login' }) }}
        />
      </AuthPage>
    );
  }

  if (error) {
    const notice = AuthCopy.notice(error, '') ?? AuthCopy.UNAVAILABLE;
    return (
      <AuthPage label="02e Sign-in unavailable">
        <Notice title={notice.title}>{notice.body}</Notice>
        <p className="m-0 text-center text-[13px]">
          <Link to="/login">Back to sign in</Link>
        </p>
      </AuthPage>
    );
  }

  return (
    <AuthPage label="02m Confirming your email">
      <AuthSpinner title="Confirming your email…">One moment — then you’re in.</AuthSpinner>
    </AuthPage>
  );
});

export default VerifyEmail;
