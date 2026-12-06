import { Link } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { AuthHeading, AuthLegal, AuthPage, AuthSwitch, CheckInbox } from '@/components/AuthLayout';
import { AuthCopy } from '@/components/AuthLayout/copy';
import { Button, LinkButton } from '@/components/Button';
import { PasswordField, TextField } from '@/components/Field';
import { GoogleButton, OrDivider } from '@/components/GoogleButton';
import { Notice } from '@/components/Notice';
import { Turnstile } from '@/components/Turnstile';
import { ResendCooldown } from '@/core/auth/resend-cooldown';
import { TurnstileHandle } from '@/core/auth/turnstile';
import { SiteConfig } from '@/core/site/config';
import { useStores } from '@/stores';
import { GoogleOAuth } from '@/stores/auth/google-oauth';
import { EmailAuthStore, type EmailAuthError } from '@/stores/email-auth';

/**
 * 注册（设计稿 02k → 02l，2026-12-05）。成功只代表「收到了」：拿已注册的邮箱注册，后端改发一封「你已经有账号了」，
 * 这里照样显示 02l——注册页不能被拿来试出谁有账号。点了确认信里的链接才算建好（`/verify-email`）。
 *
 * 密码只有长度一条规则（至少 8 个字符），前端先拦（02k 太短的就地提示），省一次往返和一个 Turnstile 令牌。
 */
const SignUp = observer(() => {
  const { auth, emailAuth } = useStores();
  const [redirecting, setRedirecting] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EmailAuthError | null>(null);
  const [sent, setSent] = useState(false);
  const [turnstile] = useState(() => new TurnstileHandle());
  const [cooldown] = useState(() => new ResendCooldown());
  useEffect(() => () => cooldown.stop(), [cooldown]);

  const email = emailAuth.draftEmail;
  const notice = error ? AuthCopy.notice(error, email) : null;
  const passwordShort = error === 'passwordLength';

  const startGoogle = () => {
    setRedirecting(true);
    auth.google.start(GoogleOAuth.DEFAULT_REDIRECT);
  };

  /** 发一次（注册或再发确认信）：取令牌 → 调接口 → 用掉令牌。成功开始 60 秒倒数。 */
  const send = async (call: (token: string) => Promise<EmailAuthError | null>) => {
    setBusy(true);
    setError(null);
    const failed = await call(await turnstile.token());
    turnstile.reset();
    setBusy(false);
    if (failed) {
      setError(failed);
      setSent(false);
      return;
    }
    cooldown.start();
    setSent(true);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!EmailAuthStore.passwordOk(password)) {
      setError('passwordLength');
      return;
    }
    void send((token) => emailAuth.signUp(email, password, token));
  };

  return (
    <AuthPage label={sent ? '02l Check your inbox' : '02k Create account'} busy={redirecting}>
      {sent ? (
        <CheckInbox
          kind="confirm"
          email={email}
          cooldown={cooldown}
          sending={busy}
          onResend={() => void send((token) => emailAuth.resendConfirm(email, token))}
          back={<LinkButton onClick={() => setSent(false)}>Use a different email</LinkButton>}
        />
      ) : (
        <>
          <AuthHeading title={`Create your ${SiteConfig.NAME} account`}>One account for all your sites. No card needed.</AuthHeading>
          {notice ? <Notice title={notice.title}>{notice.body}</Notice> : null}
          <GoogleButton busy={redirecting} disabled={!auth.google.configured} onClick={startGoogle} />
          <OrDivider />
          <form noValidate onSubmit={submit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-3.5">
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                error={error === 'emailInvalid' ? AuthCopy.EMAIL_INVALID : null}
                onChange={(e) => {
                  emailAuth.setDraftEmail(e.target.value);
                  setError(null);
                }}
              />
              <PasswordField
                label="Password"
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
            </div>
            <Button type="submit" size="l" className="w-full" busy={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
          <AuthSwitch text="Already have an account?">
            <Link to="/login">Sign in</Link>
          </AuthSwitch>
          <AuthLegal />
        </>
      )}
      {/* 两种视图都挂着：02l 的「Send again」还要向它要令牌 */}
      <Turnstile handle={turnstile} action="sign-up" />
    </AuthPage>
  );
});

export default SignUp;
