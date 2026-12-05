import type React from 'react';
import { useId } from 'react';
import { Cx } from '@/core/ui/cx';

interface FieldMeta {
  label: string;
  hint?: string;
  /** 就地错误（后端 400 的那句话），挂在输入框下面，并把边框变红。 */
  error?: string | null;
}

/** 输入框的共用样式与无障碍关联（设计稿 Kit 04 · Field）。 */
export class FieldStyle {
  /** 边框、底色、焦点环：两种尺寸共用。尺寸类不能靠后面再拼一个去覆盖（`Cx.join` 不合并 Tailwind 类，谁赢看 CSS 顺序）。 */
  private static readonly BASE =
    'rounded-input border bg-ground text-ink placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-brand/40';

  static control(error?: string | null): string {
    return Cx.join(FieldStyle.BASE, 'w-full px-3 py-[11px] text-sm', error ? 'border-red' : 'border-field');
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

/** 标签 + 输入 + 错误 + 提示。标签用 `htmlFor` 指向输入框。 */
const FieldShell: React.FC<FieldMeta & { id: string; children: React.ReactNode }> = ({ id, label, hint, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-[13px] font-semibold text-ink">
      {label}
    </label>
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

export const TextField: React.FC<FieldMeta & React.InputHTMLAttributes<HTMLInputElement>> = ({ label, hint, error, className, ...input }) => {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        type="text"
        aria-invalid={error ? true : undefined}
        aria-describedby={FieldStyle.describedBy(id, { label, hint, error })}
        className={Cx.join(FieldStyle.control(error), 'min-h-11', className)}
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
