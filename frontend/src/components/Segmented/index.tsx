import { Cx } from '@/core/ui/cx';

export interface SegmentedProps<T extends string | number> {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onPick: (value: T) => void;
  /** 整组不能切（M4 编辑目标时的类型）：`<fieldset disabled>` 让里面的按钮都禁用，再淡一点。 */
  disabled?: boolean;
}

/**
 * 分段切换（设计稿 Kit 04 · Seg）：同屏本地切换，如看板的 7 / 30 / 90 天。选中项是 raised 底。
 * 用 `fieldset` + 隐藏的 `legend` 给这一组一个名字（读屏读「Period, 7 days, pressed」）。
 */
export const Segmented = <T extends string | number>({ label, options, value, onPick, disabled }: SegmentedProps<T>) => (
  <fieldset
    disabled={disabled}
    className={Cx.join('m-0 inline-flex min-w-0 gap-1 rounded-btn border-0 bg-line2 p-1', disabled && 'opacity-60')}
  >
    <legend className="sr-only">{label}</legend>
    {options.map((option) => (
      <button
        key={String(option.value)}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onPick(option.value)}
        className={Cx.join(
          'min-h-9 cursor-pointer rounded-[9px] px-3.5 text-[13px] font-semibold',
          // 只在禁用时才多一个类：公开页（07 月 / 年、06 站点）上的这个组件产物保持不变
          disabled && 'disabled:cursor-default',
          // 未选中项用 muted（Flow v2 的分段切换：07 月 / 年、06 站点），选中项 raised 底 + ink 字
          option.value === value ? 'bg-raised text-ink' : 'bg-transparent text-muted hover:text-ink',
        )}
      >
        {option.label}
      </button>
    ))}
  </fieldset>
);
