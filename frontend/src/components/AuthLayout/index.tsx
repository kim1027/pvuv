import { Link } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { Button, LinkButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { Logo } from '@/components/Logo';
import type { ResendCooldown } from '@/core/auth/resend-cooldown';
import { SiteConfig } from '@/core/site/config';
import { Cx } from '@/core/ui/cx';

/**
 * 登录类页面的外壳（设计稿 02 一组：02 登录 · 02k 注册 · 02o 忘记密码 · 02q 新密码 · 02l–02r 各种「去看邮箱 / 链接过期」）：
 * 点阵底、左上角 Logo 回首页、居中一张 420 宽的卡片、底部「← Back to home」。`busy` 时顶部走进度条（02a 去 Google 的路上）。
 */
export const AuthPage: React.FC<{ label: string; busy?: boolean; children: React.ReactNode }> = ({ label, busy, children }) => (
  <div data-screen-label={label} className="bg-dot-grid relative flex min-h-screen flex-col">
    {busy ? (
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-brand-bg">
        <div className="h-[3px] w-2/5 animate-[uv-route_1.1s_ease-in-out_infinite] bg-brand" />
      </div>
    ) : null}
    <div className="px-6 py-5">
      <Link to="/" aria-label={`${SiteConfig.NAME} home`} className="no-underline">
        <Logo />
      </Link>
    </div>
    <main className="flex flex-auto items-center justify-center p-6">
      <Card className="flex w-full max-w-[420px] flex-col gap-5 p-8">{children}</Card>
    </main>
    <div className="px-6 py-5 text-center text-[13px]">
      <Link to="/" className="text-muted">
        ← Back to home
      </Link>
    </div>
  </div>
);

/** 卡片标题 + 一句说明。 */
export const AuthHeading: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="flex flex-col gap-2">
    <h1 className="m-0 font-display text-2xl font-bold tracking-[-0.01em] text-ink">{title}</h1>
    <p className="m-0 text-sm leading-relaxed text-muted">{children}</p>
  </div>
);

/** 在做（02b 从 Google 回来、02m 确认邮箱）：转圈 + 标题 + 要多久。 */
export const AuthSpinner: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="flex flex-col items-center gap-4 py-4 text-center">
    <div aria-hidden="true" className="size-7 animate-[uv-spin_0.8s_linear_infinite] rounded-full border-[3px] border-line border-t-brand" />
    <h1 className="m-0 font-display text-[22px] font-bold text-ink">{title}</h1>
    <p className="m-0 text-sm text-muted">{children}</p>
  </div>
);

export interface AuthMessageProps {
  /** `mail` 去看邮箱（紫色信封，02l / 02p）· `expired` 链接过期（琥珀色时钟，02n / 02r）。 */
  icon: 'mail' | 'expired';
  title: string;
  body: React.ReactNode;
  note?: string;
  /** 主按钮（02n「Sign in」、02r「Send a new link」）。 */
  primary?: { label: string; onClick: () => void };
  /** 下面一排小链接 / 链接样的按钮。 */
  links?: React.ReactNode;
}

/** 一段话 + 接下来能做什么（设计稿 02l / 02n / 02p / 02r）。 */
export const AuthMessage: React.FC<AuthMessageProps> = ({ icon, title, body, note, primary, links }) => (
  <div className="flex flex-col gap-4">
    <div
      aria-hidden="true"
      className={Cx.join(
        'flex size-11 items-center justify-center rounded-btn',
        icon === 'mail' ? 'bg-brand-bg text-brand-text' : 'bg-amber-bg text-amber',
      )}
    >
      {icon === 'mail' ? (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
    </div>
    <div className="flex flex-col gap-2">
      <h1 className="m-0 font-display text-2xl font-bold tracking-[-0.01em] text-ink">{title}</h1>
      <p className="m-0 text-sm leading-relaxed text-body">{body}</p>
      {note ? <p className="m-0 text-[13px] leading-normal text-muted">{note}</p> : null}
    </div>
    {primary ? (
      <Button size="l" className="w-full" onClick={primary.onClick}>
        {primary.label}
      </Button>
    ) : null}
    {links ? <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">{links}</div> : null}
  </div>
);

/**
 * 「去看邮箱」（02l 注册后的确认信 · 02p 重设信）。「Send again」倒数 60 秒（与后端限频一致，`ResendCooldown`），
 * 倒数时是灰字，到点变成链接样的按钮。
 * @param kind `confirm` 确认信（24 小时）· `reset` 重设信（1 小时，正文不说账号存不存在）
 * @param back 第二个链接（「Use a different email」「Back to sign in」）
 */
export const CheckInbox: React.FC<{
  kind: 'confirm' | 'reset';
  email: string;
  cooldown: ResendCooldown;
  sending: boolean;
  onResend: () => void;
  back: React.ReactNode;
}> = observer(({ kind, email, cooldown, sending, onResend, back }) => {
  const confirm = kind === 'confirm';
  const resend =
    cooldown.left > 0 ? (
      <span className="text-muted">Send again in {cooldown.label}</span>
    ) : (
      <LinkButton onClick={onResend} disabled={sending}>
        {sending ? 'Sending…' : 'Send again'}
      </LinkButton>
    );
  return (
    <AuthMessage
      icon="mail"
      title="Check your inbox"
      body={
        confirm
          ? `We sent a link to ${email}. Open it to confirm your email and finish signing up.`
          : `If an ${SiteConfig.NAME} account uses ${email}, a link to set a new password is on its way.`
      }
      note={
        confirm
          ? 'The link works for 24 hours. Not there after a minute? Check spam, or send it again.'
          : 'The link works for 1 hour. Nothing changes until you use it.'
      }
      links={
        <>
          {resend}
          {back}
        </>
      }
    />
  );
});

/** 卡片底部的「另一条路」一行（「New to Uvmeter? Create an account」）。 */
export const AuthSwitch: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
  <p className="m-0 text-center text-[13px] text-muted">
    {text} <span className="font-semibold">{children}</span>
  </p>
);

/**
 * 卡片底部的条款一行（设计稿 02 Flow v2：登录 / 注册即接受条款与隐私政策）。只在登录与注册上有，忘记 / 重设密码不是「开始用」。
 * 「With Google we only read…」是 2026-12-05 改的说法：有了邮箱登录，原来的「We only read…」只对 Google 成立。
 */
export const AuthLegal: React.FC = () => (
  <p className="m-0 border-t border-line pt-4 text-xs leading-normal text-muted">
    With Google we only read your name, email and profile picture. By continuing you agree to the <Link to="/terms">Terms</Link>{' '}
    and <Link to="/privacy">Privacy Policy</Link>.
  </p>
);
