import type React from 'react';
import { NumberFormat } from '@/core/format/number-format';

/**
 * 一行一根的 bot | crawler 两色条（KitV2 11 · VerdictSplitBar，2026-12-08，14.4 Pages 的 BOT / CRAWLER 列）：
 * 条长 = 这一行的合计 ÷ 表里最大的一行；条里先 bot 后 crawler，各用判定色（数据色，这里确实是判定），中间 1px 缝；
 * 右边等宽字「bot / crawler」两个数。不可排序（要排按 PAGEVIEWS 列），所以只管画。
 *
 * @param bot bot 浏览量
 * @param crawler crawler 浏览量
 * @param max 表里最大一行的合计（条长的分母）；0 时画空轨道
 */
export const VerdictSplitBar: React.FC<{ bot: number; crawler: number; max: number }> = ({ bot, crawler, max }) => {
  const total = bot + crawler;
  // 与 `share` 列同一个最短 2%：很小的一行也看得见有条
  const width = max > 0 && total > 0 ? Math.max(2, (total / max) * 100) : 0;
  return (
    <>
      <span className="h-1.5 min-w-[30px] flex-auto overflow-hidden rounded-full bg-line2">
        <span className="flex h-1.5 gap-px overflow-hidden rounded-full" style={{ width: `${Math.round(width)}%` }}>
          {bot > 0 ? <span className="bg-verdict-bot" style={{ flex: `${bot} 1 0` }} /> : null}
          {crawler > 0 ? <span className="bg-verdict-crawler" style={{ flex: `${crawler} 1 0` }} /> : null}
        </span>
      </span>
      <span className="min-w-16 whitespace-nowrap text-right">
        {NumberFormat.int(bot)} / {NumberFormat.int(crawler)}
      </span>
    </>
  );
};
