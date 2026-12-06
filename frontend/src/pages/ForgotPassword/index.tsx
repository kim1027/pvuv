import { Link } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { AuthHeading, AuthPage, AuthSwitch, CheckInbox } from '@/components/AuthLayout';
import { AuthCopy } from '@/components/AuthLayout/copy';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { Turnstile } from '@/components/Turnstile';
import { ResendCooldown } from '@/core/auth/resend-cooldown';
import { TurnstileHandle } from '@/core/auth/turnstile';
import { SiteConfig } from '@/core/site/config';
import { useStores } from '@/stores';
import type { EmailAuthError } from '@/stores/email-auth';

/**
 * 忘记密码（设计稿 02o → 02p，2026-12-05）。只用过 Google 的账号也走这里设第一个密码（重设信证明了邮箱是他的）。
 * 回话一律「如果有账号用这个邮箱，链接已经在路上」，不说有没有这个账号。邮箱从登录页带过来（`EmailAuthStore.draftEmail`）。
 * 没有条款那一行：忘记密码不是「开始用」。
 */
const ForgotPassword = observer(() => {
  const { emailAuth } = useStores();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EmailAuthError | null>(null);
  const [sent, setSent] = useState(false);
  const [turnstile] = useState(() => new TurnstileHandle());
  const [cooldown] = useState(() => new ResendCooldown());
  useEffect(() => () => cooldown.stop(), [cooldown]);

  const email = emailAuth.draftEmail;
  const notice = error ? AuthCopy.notice(error, email) : null;

  const send = async () => {
    setBusy(true);
    setError(null);
    const failed = await emailAuth.forgotPassword(email, await turnstile.token());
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
    void send();
  };

  return (
    <AuthPage label={sent ? '02p Reset email sent' : '02o Forgot password'}>
      {sent ? (
        <CheckInbox
          kind="reset"
          email={email}
          cooldown={cooldown}
          sending={busy}
          onResend={() => void send()}
          back={<Link to="/login">Back to sign in</Link>}
        />
      ) : (
        <>
          <AuthHeading title="Reset your password">
            Enter the email you use for {SiteConfig.NAME}. We’ll send a link to set a new password — this also works if you’ve only
            used Google so far.
          </AuthHeading>
          {notice ? <Notice title={notice.title}>{notice.body}</Notice> : null}
          <form noValidate onSubmit={submit} className="flex flex-col gap-5">
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => {
                emailAuth.setDraftEmail(e.target.value);
                setError(null);
              }}
            />
            <Button type="submit" size="l" className="w-full" busy={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
          <AuthSwitch text="Remembered it?">
            <Link to="/login">Back to sign in</Link>
          </AuthSwitch>
        </>
      )}
      <Turnstile handle={turnstile} action="forgot" />
    </AuthPage>
  );
});

export default ForgotPassword;
