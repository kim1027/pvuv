import type React from 'react';
import { Cx } from '@/core/ui/cx';

/** 渠道胶囊的两档：`l` 是生成器里的结果（设计稿 T1 那颗 22px 的），`s` 是表格、示例与规则链里的。 */
export type ChannelChipSize = 'l' | 's';

/**
 * 胶囊的三种样子：`on` 有渠道（主色浅底 + 主色描边）· `empty` 还没有渠道的「—」（field 描边）· `off` 规则链里没命中的那几颗（line 描边）。
 * 描边色写成三套整类、不靠后拼一个类去覆盖：`Cx.join` 不合并 Tailwind 类，谁赢看 CSS 顺序。
 */
type ChannelChipLook = 'on' | 'empty' | 'off';

/** 胶囊的类。 */
class ChannelChipStyle {
  private static readonly SIZE: Readonly<Record<ChannelChipSize, string>> = {
    l: 'px-4 py-[9px] font-display text-[22px] leading-none font-bold',
    s: 'px-2.5 py-[3px] text-xs font-semibold',
  };

  private static readonly LOOK: Readonly<Record<ChannelChipLook, string>> = {
    on: 'border-brand bg-brand-bg text-brand-soft',
    empty: 'border-field bg-transparent text-muted',
    off: 'border-line bg-transparent text-muted',
  };

  static of(look: ChannelChipLook, size: ChannelChipSize): string {
    return Cx.join('inline-flex items-center whitespace-nowrap rounded-full border', ChannelChipStyle.SIZE[size], ChannelChipStyle.LOOK[look]);
  }
}

/**
 * 一个渠道的胶囊（KitV2 09 ChannelChip，2026-12-07）：所有渠道同一种颜色。
 * **不用判定色**（clean / suspect / bot / crawler 的四色只给数据），也不给渠道另配一套颜色：渠道是类别，不是状态（KitV2 09「Not done」）。
 *
 * @param name 渠道名（后端的线上值，原样显示）；null 画成「—」
 */
export const ChannelChip: React.FC<{ name: string | null; size?: ChannelChipSize }> = ({ name, size = 's' }) => (
  <span className={ChannelChipStyle.of(name ? 'on' : 'empty', size)}>{name ?? '—'}</span>
);

/**
 * 渠道规则链（KitV2 09 ChannelRail）：按判定顺序排的一串小胶囊，命中的那一颗亮起并标 `aria-current="step"`。
 * 是 `<ol>`：顺序本身就是信息（从上到下，先命中的算）。
 *
 * @param order 渠道名，按判定顺序
 * @param current 命中的渠道；null = 还没有
 * @param label 给读屏的列表名（如「Channel rules, first match wins」）
 */
export const ChannelRail: React.FC<{ order: readonly string[]; current: string | null; label: string }> = ({ order, current, label }) => (
  <ol aria-label={label} className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
    {order.map((name, i) => (
      <li key={name} aria-current={name === current ? 'step' : undefined} className="inline-flex items-center gap-1.5">
        <span className={ChannelChipStyle.of(name === current ? 'on' : 'off', 's')}>{name}</span>
        {i < order.length - 1 ? (
          <span aria-hidden="true" className="text-xs text-muted">
            →
          </span>
        ) : null}
      </li>
    ))}
  </ol>
);
