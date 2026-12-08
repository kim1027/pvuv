import type React from 'react';
import type { PeriodDelta } from '@/core/report/period-change';
import { Cx } from '@/core/ui/cx';

/**
 * 涨跌的颜色（用户 2026-12-04「▲ 上个红色和绿色显眼一点」：▲ 绿 `up` · ▼ 红 · New / No change muted）。
 * 磁贴（`TileDelta`）、报表表格的 `delta` / `gain` 列、04 的几张卡片共用这一份，不各写一份映射。
 */
export class DeltaTone {
  static readonly CLASSES: Readonly<Record<PeriodDelta['tone'], string>> = { up: 'text-up', down: 'text-red', flat: 'text-muted' };

  static of(tone: PeriodDelta['tone']): string {
    return DeltaTone.CLASSES[tone];
  }
}

/** 一个涨跌（`▲ 12.0%`），等宽、加粗、按方向上色。 */
export const DeltaText: React.FC<{ delta: PeriodDelta; className?: string }> = ({ delta, className }) => (
  <span className={Cx.join('font-mono font-semibold whitespace-nowrap', DeltaTone.of(delta.tone), className)}>{delta.text}</span>
);
