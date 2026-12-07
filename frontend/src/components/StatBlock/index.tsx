import type React from 'react';

/** 两种排法：`inline` 大数字旁边跟一句（T2 整体转化，44px）· `stacked` 大数字下面一句（T3 转化率，52px，这一张卡只有这一个主角）。 */
export type StatBlockLayout = 'inline' | 'stacked';

/**
 * 计算器的主结果（KitV2 10 StatBlock，2026-12-07）：一个大数字 + 一句它是怎么来的（「212 conversions from 6,666 visitors.」）。
 * 比例一位小数、金额两位并带 3 字母币种，由调用方格式化好再传进来（与报表同一种写法）。算式的小字在卡片底部，不在这里。
 * `aria-live="polite"`：边填边变，读屏能听到新的结果。
 */
export const StatBlock: React.FC<{ value: string; line: string; layout: StatBlockLayout }> = ({ value, line, layout }) =>
  layout === 'inline' ? (
    <div aria-live="polite" className="flex flex-wrap items-baseline gap-3.5">
      <span className="font-display text-[44px] leading-none font-bold tracking-[-0.02em] text-ink">{value}</span>
      <span className="min-w-0 flex-[1_1_200px] text-sm leading-normal">{line}</span>
    </div>
  ) : (
    <div aria-live="polite" className="flex flex-col gap-1.5">
      <span className="font-display text-[52px] leading-none font-bold tracking-[-0.02em] text-ink">{value}</span>
      <span className="text-sm leading-normal">{line}</span>
    </div>
  );
