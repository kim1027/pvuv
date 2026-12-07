import type React from 'react';
import { Tag } from '@/components/Tag';
import { Cx } from '@/core/ui/cx';

/** 一步到下一步那一行（KitV2 10 DropLine）的字已由调用方格式化好；`tone` 定颜色。 */
export interface StepDrop {
  /** 「↓ 4,180 dropped · 87.1%」或「↑ 130 more at the next step」。 */
  readonly text: string;
  /** `plain` 正文色 · `heavy` 红（流失超过 90%）· `grew` 琥珀（后一步更多）。 */
  readonly tone: 'plain' | 'heavy' | 'grew';
  /** 「12.9% went on」/「nobody to go on」。 */
  readonly went: string;
  /** 流失最多的那一段：挂 BIGGEST DROP-OFF 标签（整条只有一处）。 */
  readonly biggest: boolean;
}

/** 一步：编号 · 名字 · 条（占第 1 步的宽度）· 人数 · 占第 1 步的百分比；到下一步那一行（最后一步没有）。 */
export interface StepBar {
  readonly n: number;
  readonly name: string;
  readonly count: string;
  readonly pct: string;
  /** 条宽，占第 1 步的百分比（0–100）。 */
  readonly width: number;
  readonly drop: StepDrop | null;
}

/** DropLine 文字的颜色。 */
class DropTone {
  static readonly CLASSES: Readonly<Record<StepDrop['tone'], string>> = {
    plain: 'text-body',
    heavy: 'text-red',
    grew: 'text-amber',
  };
}

/**
 * 漏斗的一步一步（KitV2 10 StepBars + DropLine，2026-12-07，工具页 T2 漏斗计算器起）：照 16 Funnels 的一行画，但数字是用户敲的，
 * 所以**条是 muted 灰、不用 clean 的青色**（敲进来的数不是判定，KitV2 10）。流失超过 90% 红字，后一步更多琥珀色「↑ N more」，
 * 流失最多的一段挂一个琥珀色 BIGGEST DROP-OFF（状态，不是判定）。
 *
 * 有序列表（步骤有先后）：条是装饰（`aria-hidden`），读屏读到的是每一行的名字、人数与百分比。
 *
 * @param bars 各步，已格式化
 * @param biggestLabel BIGGEST DROP-OFF 标签的字（语言包）
 */
export const StepBars: React.FC<{ bars: readonly StepBar[]; biggestLabel: string }> = ({ bars, biggestLabel }) => (
  <ol className="m-0 flex list-none flex-col p-0">
    {bars.map((bar) => (
      <li key={bar.n} className="flex flex-col">
        <div className="grid grid-cols-[24px_minmax(0,1.3fr)_minmax(0,2fr)_78px_58px] items-center gap-2.5 py-1.5 max-sm:grid-cols-[24px_minmax(0,1fr)_minmax(0,1fr)_64px_52px]">
          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-line2 font-mono text-[11px] text-ink">
            {bar.n}
          </span>
          <span title={bar.name} className="truncate text-[13px] text-ink">
            {bar.name}
          </span>
          <span aria-hidden="true" className="h-[22px] overflow-hidden rounded-md bg-line2">
            <span className="block h-[22px] rounded-md bg-muted" style={{ width: `${bar.width}%` }} />
          </span>
          <span className="text-right font-mono text-[13px] text-ink">{bar.count}</span>
          <span className="text-right font-mono text-xs">{bar.pct}</span>
        </div>
        {bar.drop ? (
          <div className="ml-[34px] flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-l-2 border-dashed border-field pt-0.5 pb-1.5 pl-3.5 text-xs">
            <span className={Cx.join('font-mono', DropTone.CLASSES[bar.drop.tone])}>{bar.drop.text}</span>
            <span className="text-muted">{bar.drop.went}</span>
            {bar.drop.biggest ? <Tag tone="amber">{biggestLabel}</Tag> : null}
          </div>
        ) : null}
      </li>
    ))}
  </ol>
);
