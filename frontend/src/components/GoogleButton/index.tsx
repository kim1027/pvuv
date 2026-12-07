import type React from 'react';
import { FormattedMessage } from 'react-intl';

/**
 * 「Continue with Google」（设计稿 02 · 2026-12-05 用户「google 登录的 icon 换一下」）：用 Google 自己的四色 G，
 * 照 Google 登录品牌规范**颜色固定、不跟主题变色**（原来那个圆圈加一横是我们自己画的，不合规范）。
 * 按钮是 ink 底（不是主色）：一屏只有一个主按钮，留给邮箱表单的提交。
 */
export const GoogleButton: React.FC<{ busy: boolean; disabled?: boolean; onClick: () => void }> = ({ busy, disabled, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={busy || disabled}
    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-btn border border-ink bg-ink text-[15px] font-semibold text-on-ink hover:bg-body disabled:cursor-default disabled:opacity-60"
  >
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
    <FormattedMessage id={busy ? 'auth.google.opening' : 'auth.google.continue'} />
  </button>
);

/** Google 按钮与邮箱表单之间的「OR」分隔线。两条线只是装饰（读屏只读出「OR」）。 */
export const OrDivider: React.FC = () => (
  <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.1em] text-muted">
    <span aria-hidden="true" className="h-px flex-auto bg-line" />
    <FormattedMessage id="auth.google.or" />
    <span aria-hidden="true" className="h-px flex-auto bg-line" />
  </div>
);
