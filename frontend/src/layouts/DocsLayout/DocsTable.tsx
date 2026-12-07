import type React from 'react';

/**
 * 文档里的表格（安装指南的选项表起，2026-12-07 各篇文档的定义表共用）：等宽表头、行间细线，窄屏横向滚动。
 * 第一列是名字（等宽、不折行），其余列是说明。
 *
 * @param head 表头（大写短词，如 OPTION / WHAT IT DOES）
 * @param rows 每行各列的内容；第一列作行的 key，须在表内唯一
 */
const DocsTable = ({ head, rows }: { head: readonly string[]; rows: ReadonlyArray<readonly [string, ...React.ReactNode[]]> }) => (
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
            <td className="px-3.5 py-2.5 align-top font-mono whitespace-nowrap text-ink">{name}</td>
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
