import type React from 'react';
import { Card } from '@/components/Card';
import { TileDelta } from '@/components/SelectableTile';
import type { PeriodDelta } from '@/core/report/period-change';

/**
 * 指标卡（设计稿 04 · tiles）：标签 · 大数字 ·（与上一周期比的涨跌）· 一句口径说明 ·（一个去处）。
 *
 * 2026-12-08 起 04 的磁贴带涨跌（与 15 / 16 的磁贴同一个 `TileDelta`）；站点比上一周期新（04f）或这一格不比（04h 没有目标）时不给 `delta`。
 * @param action 说明下面的一个链接（04 Conversions 的「In Goals →」/「Set up a goal →」），由页面给好
 */
export const StatTile: React.FC<{
  label: string;
  value: string;
  note: string;
  delta?: { change: PeriodDelta; previousSpan: string } | null;
  action?: React.ReactNode;
}> = ({ label, value, note, delta, action }) => (
  <Card className="flex flex-col gap-1.5 p-[18px]">
    <span className="text-[13px] text-muted">{label}</span>
    <span className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{value}</span>
    {delta ? <TileDelta delta={delta.change} previousSpan={delta.previousSpan} /> : null}
    <span className="text-xs text-muted">{note}</span>
    {action}
  </Card>
);
