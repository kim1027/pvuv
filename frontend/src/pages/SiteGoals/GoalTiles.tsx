import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { SelectableTile, TileDelta } from '@/components/SelectableTile';
import { NumberFormat } from '@/core/format/number-format';
import type { GoalTileView } from '@/pages/SiteGoals/goal-view';
import type { SeenEvent } from '@/repositories/goals/schema';

/**
 * 15.1 一个目标一格：名字 · 类型 · 规则 · 转化数 · 与上一周期比 · 转化访客与转化率 ·（带收入的）收入 · Edit。
 * 外框（整格选中、Edit）是与 16.1 共用的 `SelectableTile`。
 */
export const GoalTiles: React.FC<{
  tiles: GoalTileView[];
  selectedId: string | null;
  previousSpan: string;
  onSelect: (goalId: string) => void;
  onEdit: (goalId: string) => void;
}> = ({ tiles, selectedId, previousSpan, onSelect, onEdit }) => {
  const intl = useIntl();
  return (
    <section aria-label={intl.formatMessage({ id: 'goals.tiles.label' })} className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3.5">
      {tiles.map((tile) => (
        <SelectableTile
          key={tile.goal.goal_id}
          selectLabel={intl.formatMessage({ id: 'goals.tile.select' }, { goal: tile.goal.name })}
          editLabel={intl.formatMessage({ id: 'goals.tile.edit' }, { goal: tile.goal.name })}
          active={tile.goal.goal_id === selectedId}
          onSelect={() => onSelect(tile.goal.goal_id)}
          onEdit={() => onEdit(tile.goal.goal_id)}
        >
          <span className="flex items-baseline justify-between gap-2 text-[13px]">
            <span className="truncate font-semibold text-ink">{tile.goal.name}</span>
            <span className="font-mono text-[9.5px] tracking-[0.08em] whitespace-nowrap text-muted">
              <FormattedMessage id={tile.goal.kind === 'page' ? 'goals.tile.kind.page' : 'goals.tile.kind.event'} />
            </span>
          </span>
          <span className="truncate font-mono text-[11px] text-muted">{tile.goal.pattern}</span>
          <span className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{tile.value}</span>
          <TileDelta delta={tile.delta} previousSpan={previousSpan} />
          <span className="text-xs text-body">{tile.rate}</span>
          {tile.revenue ? <span className="text-xs text-body">{tile.revenue}</span> : null}
        </SelectableTile>
      ))}
    </section>
  );
};

/** 15c：站点还发了哪些事件没做成目标，点一下打开 M4 并选好它。 */
export const SuggestedEvents: React.FC<{ events: SeenEvent[]; onMake: (name: string) => void }> = ({ events, onMake }) => (
  <div data-screen-label="15c Events not yet goals" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-blue-bg px-3.5 py-2.5 text-[13px]">
    <span className="text-body">
      <FormattedMessage id="goals.suggested.lead" values={{ blue: (chunks) => <strong className="text-blue">{chunks}</strong> }} />
    </span>
    {events.map((event) => (
      <button
        key={event.name}
        type="button"
        onClick={() => onMake(event.name)}
        className="cursor-pointer appearance-none rounded-full border border-field bg-transparent px-3 py-1 text-[12.5px] text-ink hover:bg-line2"
      >
        <FormattedMessage
          id="goals.suggested.chip"
          values={{ name: <span className="font-mono">{event.name}</span>, count: NumberFormat.int(event.count) }}
        />
      </button>
    ))}
  </div>
);
