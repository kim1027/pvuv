import type React from 'react';
import { Cx } from '@/core/ui/cx';

interface QuickPicksProps {
  /** 前面那个短标签（设计稿 T1：「Medium:」；T2 / T3：「Try an example:」）。 */
  label: string;
  /** 给读屏的组名（「Common mediums」「Load an example」）。 */
  groupLabel: string;
  options: readonly string[];
  /** 当前值；与某一项相同时那一项标 `aria-pressed` 并亮起。没有一项是当前值时给 null。 */
  value: string | null;
  onPick: (option: string) => void;
  /**
   * 胶囊上显示的字；不给就显示选项本身（T1 的 medium 是要原样进链接的代码值，等宽字）。
   * 给了就按普通字排（T2 / T3 的示例名「Checkout」「Online store」是给人看的名字，设计稿 `font:inherit`）。
   */
  textOf?: (option: string) => string;
}

/**
 * 输入框下面的一排一键填值的小胶囊（KitV2 09 field states 的 quick-pick pills，2026-12-07，UTM 生成器的 utm_medium 起；
 * 同日 T2 / T3 计算器的「Try an example:」也用它，设计稿同一种胶囊）：常见值点一下就填上，比自由输入少打错字。
 */
export const QuickPicks: React.FC<QuickPicksProps> = ({ label, groupLabel, options, value, onPick, textOf }) => (
  <fieldset aria-label={groupLabel} className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0">
    <span className="mr-0.5 text-xs text-muted">{label}</span>
    {options.map((option) => {
      const on = option === value;
      return (
        <button
          key={option}
          type="button"
          aria-pressed={on}
          onClick={() => onPick(option)}
          className={Cx.join(
            // 类的顺序与原来一字不差（T1 的公开产物要零差异），所以 font-mono 插在中间而不是追加在后面
            'min-h-8 cursor-pointer rounded-full border px-2.5',
            !textOf && 'font-mono',
            'text-xs hover:border-brand hover:text-ink',
            on ? 'border-brand bg-brand-bg text-brand-soft' : 'border-line bg-transparent text-body',
          )}
        >
          {textOf ? textOf(option) : option}
        </button>
      );
    })}
  </fieldset>
);
