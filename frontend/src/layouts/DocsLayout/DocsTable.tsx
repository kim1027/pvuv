import type React from 'react';
import { Cx } from '@/core/ui/cx';

/**
 * 第一列的样子：`name` 等宽 ink（选项名、参数名，原来唯一的一种）· `strong` 加粗 ink（工具页 T2 / T3 算式表的「RESULT」列）·
 * `muted` 次要字（T3 目标配方表的「GOAL SETTING」列）· `index` 等宽次要字（T2 漏斗配方表的步号「#」）。2026-12-07 随工具页加。
 */
export type DocsTableFirst = 'name' | 'strong' | 'muted' | 'index';

/** 第一列各样子的类（都不折行）。 */
class FirstCell {
  static readonly CLASSES: Readonly<Record<DocsTableFirst, string>> = {
    name: 'font-mono whitespace-nowrap text-ink',
    strong: 'font-semibold whitespace-nowrap text-ink',
    muted: 'whitespace-nowrap text-muted',
    index: 'font-mono whitespace-nowrap text-muted',
  };
}

/**
 * 文档里的表格（安装指南的选项表起，2026-12-07 各篇文档的定义表共用；同日工具页的算式表与配方表也用它）：等宽表头、行间细线，窄屏横向滚动。
 * 第一列是名字（不折行，样子见 {@link DocsTableFirst}），其余列是说明。
 *
 * @param head 表头（大写短词，如 OPTION / WHAT IT DOES）
 * @param rows 每行各列的内容；第一列作行的 key，须在表内唯一
 * @param first 第一列的样子，缺省 `name`
 */
const DocsTable = ({
  head,
  rows,
  first = 'name',
}: {
  head: readonly string[];
  rows: ReadonlyArray<readonly [string, ...React.ReactNode[]]>;
  first?: DocsTableFirst;
}) => (
  <div className="overflow-x-auto rounded-[14px] border border-line">
    <table className="w-full min-w-[520px] border-collapse text-[13px]">
      <thead>
        <tr className="bg-surface text-left">
          {head.map((label) => (
            <th key={label} className="px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name} className="border-t border-line">
            <td className={Cx.join('px-3.5 py-2.5 align-top', FirstCell.CLASSES[first])}>{name}</td>
            {cells.map((cell, i) => (
              // 列的位置就是它的身份：同一行的列不会增删重排
              // biome-ignore lint/suspicious/noArrayIndexKey: 见上
              <td key={i} className="px-3.5 py-2.5 align-top leading-normal">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default DocsTable;
