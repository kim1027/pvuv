import type React from 'react';
import { useIntl } from 'react-intl';
import { SelectableTile, TileDelta } from '@/components/SelectableTile';
import type { FunnelTileView } from '@/pages/SiteFunnels/funnel-view';

/**
 * 16.1 一个漏斗一格：名字 · 几步、在什么范围里 · 完成率 · 与上一周期比（比的是完成率）· 「x of y human visitors made it」· Edit。
 * 外框与 15.1 共用 `SelectableTile`；还在算的格子数字是「…」（下面 16c 说在算什么）。
 */
export const FunnelTiles: React.FC<{
  tiles: FunnelTileView[];
  selectedId: string | null;
  previousSpan: string;
  onSelect: (funnelId: string) => void;
  onEdit: (funnelId: string) => void;
}> = ({ tiles, selectedId, previousSpan, onSelect, onEdit }) => {
  const intl = useIntl();
  return (
    <section aria-label={intl.formatMessage({ id: 'funnels.tiles.label' })} className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
      {tiles.map((tile) => (
        <SelectableTile
          key={tile.funnel.funnel_id}
          selectLabel={intl.formatMessage({ id: 'funnels.tile.select' }, { funnel: tile.funnel.name })}
          editLabel={intl.formatMessage({ id: 'funnels.tile.edit' }, { funnel: tile.funnel.name })}
          active={tile.funnel.funnel_id === selectedId}
          onSelect={() => onSelect(tile.funnel.funnel_id)}
          onEdit={() => onEdit(tile.funnel.funnel_id)}
        >
          <span className="truncate text-[13px] font-semibold text-ink">{tile.funnel.name}</span>
          <span className="font-mono text-[10.5px] text-muted">{tile.shape}</span>
          <span className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{tile.rate}</span>
          <TileDelta delta={tile.delta} previousSpan={previousSpan} />
          <span className="text-xs text-body">{tile.of}</span>
        </SelectableTile>
      ))}
    </section>
  );
};
