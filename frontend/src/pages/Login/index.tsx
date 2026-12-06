import { Link, useNavigate, useSearch } from '@tanstack/react-router';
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
import type { EmailAuthError } from '@/stores/email-auth';

/**
 * 登录（设计稿 02）。2026-12-05 起 Google + 邮箱密码两条路（用户「添加邮箱注册和登录的能力」→「邮箱 + 密码」「算同一个账号」）：
 * Google 按钮在上（ink 底，换成 Google 自己的 G），「OR」下面是邮箱表单，提交是这一屏唯一的主按钮。
 *
 * 状态：02 默认 · 02a 去 Google（顶部进度条）· 02d–02e 回调页带回的 Google 失败（`?error=`）·
 * 02f 邮箱密码对不上 · 02g 邮箱没确认（按钮变「Send a new link」→ 02l）· 02i 试太多次（按钮变「Reset password」→ 02o）·
 * 02j Cloudflare 没通过 · 02s Cloudflare 要人确认（`Turnstile`，按钮上方）。
 *
 * 与原来的出入：Google 没配（本地没给 client_id）时原来整页显示 02e，现在只把 Google 按钮置灰——邮箱登录还能用，整页报错是误导。
 */
const Login = observer(() => {
  const { auth, emailAuth, ui } = useStores();
  const search = useSearch({ from: '/login' });
  const navigate = useNavigate();
  const [redirecting, setRedirecting] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EmailAuthError | null>(null);
  const [inbox, setInbox] = useState(false);
  const [turnstile] = useState(() => new TurnstileHandle());
  const [cooldown] = useState(() => new ResendCooldown());
  useEffect(() => () => cooldown.stop(), [cooldown]);

  const email = emailAuth.draftEmail;
  const notice = error ? AuthCopy.notice(error, email) : search.error ? AuthCopy.GOOGLE[search.error] : null;

  const startGoogle = () => {
    setRedirecting(true);
    auth.google.start(search.redirect ?? GoogleOAuth.DEFAULT_REDIRECT);
  };

  /** 改了邮箱或密码：上一次的失败不再适用（02g / 02i 的按钮也变回「Sign in」）。 */
  const edit = (apply: () => void) => {
    apply();
    setError(null);
  };

  /** 再发一封确认信（02g「Send a new link」、02l「Send again」）。 */
  const resend = async () => {
    setBusy(true);
    const failed = await emailAuth.resendConfirm(email, await turnstile.token());
    turnstile.reset();
    setBusy(false);
    if (failed) {
      setError(failed);
      setInbox(false);
      return;
    }
    cooldown.start();
    setInbox(true);
  };

  const signIn = async () => {
    setBusy(true);
    setError(null);
    const failed = await emailAuth.signIn(email, password, await turnstile.token());
    turnstile.reset();
    setBusy(false);
    if (failed) {
      setError(failed);
      return;
    }
    ui.toast(`Signed in as ${auth.user?.email ?? email}`);
    void navigate({ href: search.redirect ?? GoogleOAuth.DEFAULT_REDIRECT, replace: true });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (error === 'notConfirmed') {
      void resend();
      return;
    }
    if (error === 'tooMany') {
      void navigate({ to: '/forgot-password' });
      return;
    }
    void signIn();
  };

  const submitLabel = error === 'notConfirmed' ? 'Send a new link' : error === 'tooMany' ? 'Reset password' : 'Sign in';

  return (
    <AuthPage label={inbox ? '02l Check your inbox' : '02 Sign in'} busy={redirecting}>
      {inbox ? (
        <CheckInbox
          kind="confirm"
          email={email}
          cooldown={cooldown}
          sending={busy}
          onResend={() => void resend()}
          back={<LinkButton onClick={() => setInbox(false)}>Back to sign in</LinkButton>}
        />
      ) : (
        <>
          <AuthHeading title={`Sign in to ${SiteConfig.NAME}`}>Use Google, or the email and password you signed up with.</AuthHeading>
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
                onChange={(e) => edit(() => emailAuth.setDraftEmail(e.target.value))}
              />
              <PasswordField
                label="Password"
                autoComplete="current-password"
                value={password}
                invalid={error === 'credentials'}
                onChange={(e) => edit(() => setPassword(e.target.value))}
                aside={
                  <Link to="/forgot-password" className="text-[13px] font-semibold">
                    Forgot password?
                  </Link>
                }
              />
            </div>
            <Button type="submit" size="l" className="w-full" busy={busy}>
              {busy ? 'Signing in…' : submitLabel}
            </Button>
          </form>
          <AuthSwitch text={`New to ${SiteConfig.NAME}?`}>
            <Link to="/signup">Create an account</Link>
          </AuthSwitch>
          <AuthLegal />
        </>
      )}
      {/* 放在两种视图外面：切到 02l 时也不卸载，「Send again」还要向它要令牌 */}
      <Turnstile handle={turnstile} action="sign-in" />
    </AuthPage>
  );
});

export default Login;
