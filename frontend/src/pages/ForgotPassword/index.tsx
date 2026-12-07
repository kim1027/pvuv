import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { AuthHeading, AuthPage, AuthSwitch, CheckInbox } from '@/components/AuthLayout';
import { AuthCopy } from '@/components/AuthLayout/copy';
import { AuthScreen } from '@/components/AuthLayout/screen';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { Turnstile } from '@/components/Turnstile';
import { ResendCooldown } from '@/core/auth/resend-cooldown';
import { TurnstileAction, TurnstileHandle } from '@/core/auth/turnstile';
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
  const intl = useIntl();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EmailAuthError | null>(null);
  const [sent, setSent] = useState(false);
  const [turnstile] = useState(() => new TurnstileHandle());
  const [cooldown] = useState(() => new ResendCooldown());
  useEffect(() => () => cooldown.stop(), [cooldown]);

  const email = emailAuth.draftEmail;
  const notice = error ? AuthCopy.notice(intl, error, email) : null;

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
    <AuthPage label={sent ? AuthScreen.RESET_SENT : AuthScreen.FORGOT}>
      {sent ? (
        <CheckInbox
          kind="reset"
          email={email}
          cooldown={cooldown}
          sending={busy}
          onResend={() => void send()}
          back={<Link to="/login">{intl.formatMessage({ id: 'auth.action.backToSignIn' })}</Link>}
        />
      ) : (
        <>
          <AuthHeading title={intl.formatMessage({ id: 'auth.forgot.title' })}>
            {intl.formatMessage({ id: 'auth.forgot.lead' }, { brand: SiteConfig.NAME })}
          </AuthHeading>
          {notice ? <Notice title={notice.title}>{notice.body}</Notice> : null}
          <form noValidate onSubmit={submit} className="flex flex-col gap-5">
            <TextField
              label={intl.formatMessage({ id: 'auth.field.email' })}
              type="email"
              autoComplete="email"
              placeholder={intl.formatMessage({ id: 'auth.field.emailPlaceholder' })}
              value={email}
              onChange={(e) => {
                emailAuth.setDraftEmail(e.target.value);
                setError(null);
              }}
            />
            <Button type="submit" size="l" className="w-full" busy={busy}>
              {intl.formatMessage({ id: busy ? 'auth.forgot.sending' : 'auth.forgot.submit' })}
            </Button>
          </form>
          <AuthSwitch text={intl.formatMessage({ id: 'auth.forgot.remembered' })}>
            <Link to="/login">{intl.formatMessage({ id: 'auth.action.backToSignIn' })}</Link>
          </AuthSwitch>
        </>
      )}
      <Turnstile handle={turnstile} action={TurnstileAction.FORGOT} />
    </AuthPage>
  );
});

export default ForgotPassword;
