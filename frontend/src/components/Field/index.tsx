import type React from 'react';
import { useId, useState } from 'react';
import { useIntl } from 'react-intl';
import { Cx } from '@/core/ui/cx';

interface FieldMeta {
  /** 标签。多数是一句纯文字；UTM 生成器的 `utm_source · required` 要等宽参数名 + muted 的「required」，所以收 ReactNode。 */
  label: React.ReactNode;
  hint?: string;
  /** 就地错误（后端 400 的那句话），挂在输入框下面，并把边框变红。 */
  error?: string | null;
  /** 不是错误、但值得留意（UTM 生成器 T1b「doesn’t know the medium」）：边框变琥珀色，说明由调用方画在框外。错误优先。 */
  warn?: boolean;
}

/** 输入框的共用样式与无障碍关联（设计稿 Kit 04 · Field）。 */
export class FieldStyle {
  /** 边框、底色、焦点环：两种尺寸共用。尺寸类不能靠后面再拼一个去覆盖（`Cx.join` 不合并 Tailwind 类，谁赢看 CSS 顺序）。 */
  private static readonly BASE =
    'rounded-input border bg-ground text-ink placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-brand/40';

  static control(error?: string | null, warn?: boolean): string {
    return Cx.join(FieldStyle.BASE, 'w-full px-3 py-[11px] text-sm', error ? 'border-red' : warn ? 'border-amber' : 'border-field');
  }

  /** 一行里并排的小输入框（M5 每一步的路径 / 事件名）：没有可见标签（用 `aria-label`），等宽字、矮一档。 */
  static compact(error?: boolean): string {
    return Cx.join(FieldStyle.BASE, 'min-h-10 w-full min-w-0 px-2.5 py-[9px] font-mono text-[13px]', error ? 'border-red' : 'border-field');
  }

  /** 嵌在一句话里的小控件（M4 收入那句里的币种下拉）：宽度随内容。 */
  static inline(): string {
    return Cx.join(FieldStyle.BASE, 'border-field px-2 py-1 font-mono text-xs');
  }

  /** 错误与提示的 id，挂到输入框的 `aria-describedby` 上，读屏能读到它们。 */
  static describedBy(id: string, meta: FieldMeta): string | undefined {
    const ids = [meta.error ? `${id}-error` : '', meta.hint ? `${id}-hint` : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : undefined;
  }
}

/**
 * 标签 + 输入 + 错误 + 提示。标签用 `htmlFor` 指向输入框。
 * `aside` 是标签行右侧的小链接（设计稿 02 密码框上的「Forgot password?」），不放进 `<label>` 里，点它不会聚焦输入框。
 */
const FieldShell: React.FC<FieldMeta & { id: string; aside?: React.ReactNode; children: React.ReactNode }> = ({
  id,
  label,
  hint,
  error,
  aside,
  children,
}) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      {aside}
    </div>
    {children}
    {error ? (
      <span id={`${id}-error`} role="alert" className="text-xs text-red">
        {error}
      </span>
    ) : null}
    {hint ? (
      <span id={`${id}-hint`} className="text-xs text-muted">
        {hint}
      </span>
    ) : null}
  </div>
);

export const TextField: React.FC<FieldMeta & React.InputHTMLAttributes<HTMLInputElement>> = ({ label, hint, error, warn, className, ...input }) => {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        type="text"
        aria-invalid={error ? true : undefined}
        aria-describedby={FieldStyle.describedBy(id, { label, hint, error })}
        className={Cx.join(FieldStyle.control(error, warn), 'min-h-11', className)}
        {...input}
      />
    </FieldShell>
  );
};

export const TextAreaField: React.FC<FieldMeta & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  label,
  hint,
  error,
  className,
  ...textarea
}) => {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={FieldStyle.describedBy(id, { label, hint, error })}
        className={Cx.join(FieldStyle.control(error), 'resize-y', className)}
        {...textarea}
      />
    </FieldShell>
  );
};

/**
 * 密码框（设计稿 02 / 02k / 02q）：右侧的眼睛按钮切换明文，方便在手机上核对输入（设计稿：不要求输两遍）。
 * `autoComplete` 由调用方给（登录 `current-password`、注册与重设 `new-password`），密码管理器靠它区分填旧的还是存新的。
 */
export const PasswordField: React.FC<
  FieldMeta & {
    aside?: React.ReactNode;
    /** 标红但不在下面写字：说明在卡片顶上的提示里（设计稿 02f「邮箱和密码对不上」，提示条说一次就够）。 */
    invalid?: boolean;
  } & React.InputHTMLAttributes<HTMLInputElement>
> = ({ label, hint, error, aside, invalid, className, ...input }) => {
  const id = useId();
  const intl = useIntl();
  const [shown, setShown] = useState(false);
  const marked = Boolean(error) || Boolean(invalid);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} aside={aside}>
      <div className="relative flex">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          aria-invalid={marked ? true : undefined}
          aria-describedby={FieldStyle.describedBy(id, { label, hint, error })}
          className={Cx.join(FieldStyle.control(marked ? 'invalid' : null), 'min-h-11 pr-11', className)}
          {...input}
        />
        <button
          type="button"
          aria-label={intl.formatMessage({ id: shown ? 'common.password.hide' : 'common.password.show' })}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-input border-0 bg-transparent text-muted hover:text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
            {shown ? <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /> : null}
          </svg>
        </button>
      </div>
    </FieldShell>
  );
};
