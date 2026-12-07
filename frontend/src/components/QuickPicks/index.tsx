import type React from 'react';
import { Cx } from '@/core/ui/cx';

interface QuickPicksProps {
  /** 前面那个短标签（设计稿 T1：「Medium:」）。 */
  label: string;
  /** 给读屏的组名（「Common mediums」）。 */
  groupLabel: string;
  options: readonly string[];
  /** 当前值；与某一项相同时那一项标 `aria-pressed` 并亮起。 */
  value: string;
  onPick: (option: string) => void;
}

/**
 * 输入框下面的一排一键填值的小胶囊（KitV2 09 field states 的 quick-pick pills，2026-12-07，UTM 生成器的 utm_medium 起）：
 * 常见值点一下就填上，比自由输入少打错字。值是等宽字（它们是要原样进链接的代码值）。
 */
export const QuickPicks: React.FC<QuickPicksProps> = ({ label, groupLabel, options, value, onPick }) => (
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
            'min-h-8 cursor-pointer rounded-full border px-2.5 font-mono text-xs hover:border-brand hover:text-ink',
            on ? 'border-brand bg-brand-bg text-brand-soft' : 'border-line bg-transparent text-body',
          )}
        >
          {option}
        </button>
      );
    })}
  </fieldset>
);
