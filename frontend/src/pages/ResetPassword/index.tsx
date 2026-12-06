import { Link, useNavigate } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { AuthHeading, AuthMessage, AuthPage, AuthSpinner, AuthSwitch } from '@/components/AuthLayout';
import { AuthCopy } from '@/components/AuthLayout/copy';
import { Button } from '@/components/Button';
import { PasswordField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { LinkToken } from '@/core/auth/link-token';
import { useStores } from '@/stores';
import { GoogleOAuth } from '@/stores/auth/google-oauth';
import { EmailAuthStore, type EmailAuthError } from '@/stores/email-auth';

/** 打开重设页时链接的情况：在查 · 能用（属于哪个邮箱）· 过期或用过（02r）· 查不了（02e）。 */
type LinkState = { kind: 'checking' } | { kind: 'ok'; email: string } | { kind: 'expired' } | { kind: 'unavailable' };

/**
 * 设新密码（设计稿 02q / 02r，2026-12-05）。地址是重设信里的 `/reset-password#token=…`（令牌在片段里，见 `LinkToken`）。
 *
 * 一打开先问后端链接还能不能用（不消耗）：不能用直接显示 02r，不让人填完密码才发现；能用就在说明里写上是哪个邮箱（02q「For …」）。
 * 设好后登录这一台、登出其它设备（后端 `reset_password`），回控制台。
 * 设计稿没画「在查」这一刻：查询通常一眨眼，用 02m 同款转圈顶一下。
 */
const ResetPassword = observer(() => {
  const { auth, emailAuth, ui } = useStores();
  const navigate = useNavigate();
  const [token] = useState(() => LinkToken.take());
  const [link, setLink] = useState<LinkState>({ kind: 'checking' });
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EmailAuthError | null>(null);

  useEffect(() => {
    if (!token) {
      setLink({ kind: 'expired' });
      return;
    }
    void emailAuth.peekReset(token).then((result) => {
      if ('email' in result) {
        setLink({ kind: 'ok', email: result.email });
        return;
      }
      setLink(result.error === 'linkExpired' ? { kind: 'expired' } : { kind: 'unavailable' });
    });
  }, [token, emailAuth]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!EmailAuthStore.passwordOk(password)) {
      setError('passwordLength');
      return;
    }
    setBusy(true);
    setError(null);
    const failed = await emailAuth.resetPassword(token, password);
    setBusy(false);
    if (failed === 'linkExpired') {
      setLink({ kind: 'expired' });
      return;
    }
    if (failed) {
      setError(failed);
      return;
    }
    ui.toast(`Password set — signed in as ${auth.user?.email ?? 'you'}`);
    void navigate({ href: GoogleOAuth.DEFAULT_REDIRECT, replace: true });
  };

  if (link.kind === 'checking') {
    return (
      <AuthPage label="02q New password">
        <AuthSpinner title="Checking your link…">One moment.</AuthSpinner>
      </AuthPage>
    );
  }

  if (link.kind === 'expired') {
    return (
      <AuthPage label="02r Reset link expired">
        <AuthMessage
          icon="expired"
          title="This reset link has expired"
          body="Reset links work for 1 hour and only once. Your password hasn’t changed."
          primary={{ label: 'Send a new link', onClick: () => void navigate({ to: '/forgot-password' }) }}
          links={<Link to="/login">Back to sign in</Link>}
        />
      </AuthPage>
    );
  }

  if (link.kind === 'unavailable') {
    return (
      <AuthPage label="02e Sign-in unavailable">
        <Notice title={AuthCopy.UNAVAILABLE.title}>{AuthCopy.UNAVAILABLE.body}</Notice>
        <AuthSwitch text="Changed your mind?">
          <Link to="/login">Back to sign in</Link>
        </AuthSwitch>
      </AuthPage>
    );
  }

  const passwordShort = error === 'passwordLength';
  const notice = error && !passwordShort ? AuthCopy.notice(error, link.email) : null;
  return (
    <AuthPage label="02q New password">
      <AuthHeading title="Set a new password">For {link.email}. You’ll be signed in, and other devices will be signed out.</AuthHeading>
      {notice ? <Notice title={notice.title}>{notice.body}</Notice> : null}
      <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-5">
        {/* 隐藏的用户名框：密码管理器靠它知道新密码属于哪个账号 */}
        <input type="email" name="email" autoComplete="username" value={link.email} readOnly hidden />
        <PasswordField
          label="New password"
          autoComplete="new-password"
          value={password}
          invalid={passwordShort}
          hint={passwordShort ? undefined : AuthCopy.PASSWORD_HINT}
          error={passwordShort ? AuthCopy.PASSWORD_SHORT : null}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(null);
          }}
        />
        <Button type="submit" size="l" className="w-full" busy={busy}>
          {busy ? 'Setting password…' : 'Set password and sign in'}
        </Button>
      </form>
      <AuthSwitch text="Changed your mind?">
        <Link to="/login">Back to sign in</Link>
      </AuthSwitch>
    </AuthPage>
  );
});

export default ResetPassword;
