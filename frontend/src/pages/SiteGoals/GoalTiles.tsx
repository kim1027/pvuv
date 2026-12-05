import type React from 'react';
import { NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import type { GoalTileView } from '@/pages/SiteGoals/goal-view';
import type { SeenEvent } from '@/repositories/goals/schema';

/**
 * 15.1 一个目标一格：名字 · 类型 · 规则 · 转化数 · 与上一周期比 · 转化访客与转化率 ·（带收入的）收入 · Edit。
 * 整格可点选中（下面 15.2 / 15.3 跟着换），用一个铺满的按钮做（键盘可达）；Edit 是压在它上面的另一个按钮。
 */
export const GoalTiles: React.FC<{
  tiles: GoalTileView[];
  selectedId: string | null;
  previousSpan: string;
  onSelect: (goalId: string) => void;
  onEdit: (goalId: string) => void;
}> = ({ tiles, selectedId, previousSpan, onSelect, onEdit }) => (
  <section aria-label="Goals" className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3.5">
    {tiles.map((tile) => {
      const active = tile.goal.goal_id === selectedId;
      return (
        <div
          key={tile.goal.goal_id}
          className={Cx.join(
            'relative flex min-w-0 flex-col gap-1.5 rounded-card px-[18px] py-4',
            active ? 'border-[1.5px] border-brand bg-raised' : 'border border-line bg-surface hover:border-field',
          )}
        >
          <button
            type="button"
            aria-pressed={active}
            aria-label={`Show ${tile.goal.name} below`}
            onClick={() => onSelect(tile.goal.goal_id)}
            className="absolute inset-0 cursor-pointer appearance-none rounded-card border-0 bg-transparent"
          />
          <span className="flex items-baseline justify-between gap-2 text-[13px]">
            <span className="truncate font-semibold text-ink">{tile.goal.name}</span>
            <span className="font-mono text-[9.5px] tracking-[0.08em] whitespace-nowrap text-muted">
              {tile.goal.kind === 'page' ? 'PAGE' : 'EVENT'}
            </span>
          </span>
          <span className="truncate font-mono text-[11px] text-muted">{tile.goal.pattern}</span>
          <span className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{tile.value}</span>
          <span className="flex flex-wrap items-baseline gap-1.5 text-xs">
            <span
              className={Cx.join(
                'font-mono font-semibold whitespace-nowrap',
                tile.delta.tone === 'up' ? 'text-up' : tile.delta.tone === 'down' ? 'text-red' : 'text-muted',
              )}
            >
              {tile.delta.text}
            </span>
            <span className="text-muted">vs {previousSpan}</span>
          </span>
          <span className="text-xs text-body">{tile.rate}</span>
          {tile.revenue ? <span className="text-xs text-body">{tile.revenue}</span> : null}
          <button
            type="button"
            onClick={() => onEdit(tile.goal.goal_id)}
            aria-label={`Edit ${tile.goal.name}`}
            className="relative cursor-pointer self-start appearance-none border-0 bg-transparent p-0 pt-1 text-xs font-semibold text-muted hover:text-brand-text-h"
          >
            Edit
          </button>
        </div>
      );
    })}
  </section>
);

/** 15c：站点还发了哪些事件没做成目标，点一下打开 M4 并选好它。 */
export const SuggestedEvents: React.FC<{ events: SeenEvent[]; onMake: (name: string) => void }> = ({ events, onMake }) => (
  <div data-screen-label="15c Events not yet goals" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-blue-bg px-3.5 py-2.5 text-[13px]">
    <span className="text-body">
      <strong className="text-blue">Your site also sends</strong> events that aren’t goals yet:
    </span>
    {events.map((event) => (
      <button
        key={event.name}
        type="button"
        onClick={() => onMake(event.name)}
        className="cursor-pointer appearance-none rounded-full border border-field bg-transparent px-3 py-1 text-[12.5px] text-ink hover:bg-line2"
      >
        <span className="font-mono">{event.name}</span> · {NumberFormat.int(event.count)} · Make it a goal
      </button>
    ))}
  </div>
);
