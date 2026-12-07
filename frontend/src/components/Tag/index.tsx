import type React from 'react';
import { Cx } from '@/core/ui/cx';

export type TagTone = 'brand' | 'soft' | 'info' | 'amber' | 'neutral' | 'danger' | 'outline';

/** 各色调的类。 */
class TagTones {
  static readonly CLASSES: Readonly<Record<TagTone, string>> = {
    brand: 'bg-brand text-on-brand uppercase',
    soft: 'bg-brand-bg text-brand-text uppercase',
    info: 'bg-blue-bg text-blue uppercase',
    amber: 'bg-amber-bg text-amber uppercase',
    neutral: 'bg-ground text-muted text-[11px] tracking-normal',
    danger: 'border border-red-line text-red uppercase',
    outline: 'border border-field text-body uppercase',
  };
}

/**
 * 等宽小胶囊（设计稿 Kit 04 · Tag）：`brand` 是紫底白字的强调标记（设计稿 07 的 CURRENT PLAN、07d 的 FREE BETA），
 * `soft`（主色浅底 + 链接色字）是不抢主按钮的提示标记（设计稿 10j 的 FITS THIS MONTH），
 * `info` 给 SOON / SAMPLE DATA 这类说明（2026-12-07 起也给计算器的 SAMPLE NUMBERS / ESTIMATE，KitV2 10），`neutral` 给站点 ID；
 * `amber` 是状态、不是判定（KitV2 10 漏斗计算器的 BIGGEST DROP-OFF：琥珀色，与 HintNote 的「算了、但值得留意」同色）；
 * `danger`（ALWAYS BOT）与 `outline`（DATA CENTER）是看板明细行里的描边标记（设计稿 04，2026-12-03），
 * 描边而不填底，免得在数据行里抢过数字。
 */
export const Tag: React.FC<{ tone?: TagTone; children: React.ReactNode }> = ({ tone = 'info', children }) => (
  <span
    className={Cx.join(
      'inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] tracking-[0.08em]',
      TagTones.CLASSES[tone],
    )}
  >
    {children}
  </span>
);
