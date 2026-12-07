import type React from 'react';
import { FormattedMessage } from 'react-intl';
import type { PeriodDelta } from '@/core/report/period-change';
import { Cx } from '@/core/ui/cx';

/** 磁贴里「▲ 12.0% vs Nov 22–28」那一行（▲ 绿 · ▼ 红 · 其余 muted）。 */
export const TileDelta: React.FC<{ delta: PeriodDelta; previousSpan: string }> = ({ delta, previousSpan }) => (
  <span className="flex flex-wrap items-baseline gap-1.5 text-xs">
    <span
      className={Cx.join(
        'font-mono font-semibold whitespace-nowrap',
        delta.tone === 'up' ? 'text-up' : delta.tone === 'down' ? 'text-red' : 'text-muted',
      )}
    >
      {delta.text}
    </span>
    <span className="text-muted">
      <FormattedMessage id="common.tile.versus" values={{ span: previousSpan }} />
    </span>
  </span>
);

/**
 * 可选中的磁贴外框（设计稿 15.1 GoalTiles · 16.1 FunnelsScreen 的 tile）：整格可点选中（下面的卡片跟着换），
 * 用一个铺满的按钮做（键盘可达、`aria-pressed`），底部的 Edit 是压在它上面的另一个按钮（`relative` 抬到上层）。
 * 选中 = raised 底 + 1.5px 主色边。内容由页面给，这里不认识目标或漏斗。
 */
export const SelectableTile: React.FC<{
  /** 选中按钮的无障碍名（设计稿：「Show {name} below」）。 */
  selectLabel: string;
  /** Edit 按钮的无障碍名。 */
  editLabel: string;
  active: boolean;
  onSelect: () => void;
  onEdit: () => void;
  children: React.ReactNode;
}> = ({ selectLabel, editLabel, active, onSelect, onEdit, children }) => (
  <div
    className={Cx.join(
      'relative flex min-w-0 flex-col gap-1.5 rounded-card px-[18px] py-4',
      active ? 'border-[1.5px] border-brand bg-raised' : 'border border-line bg-surface hover:border-field',
    )}
  >
    <button
      type="button"
      aria-pressed={active}
      aria-label={selectLabel}
      onClick={onSelect}
      className="absolute inset-0 cursor-pointer appearance-none rounded-card border-0 bg-transparent"
    />
    {children}
    <button
      type="button"
      onClick={onEdit}
      aria-label={editLabel}
      className="relative cursor-pointer self-start appearance-none border-0 bg-transparent p-0 pt-1 text-xs font-semibold text-muted hover:text-brand-text-h"
    >
      <FormattedMessage id="common.edit" />
    </button>
  </div>
);
