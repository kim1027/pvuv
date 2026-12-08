import type React from 'react';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import { DeltaText, DeltaTone } from '@/components/DeltaText';
import { VerdictSplitBar } from '@/components/VerdictSplitBar';
import { NumberFormat } from '@/core/format/number-format';
import { type PeriodDelta, PeriodChange } from '@/core/report/period-change';
import { Cx } from '@/core/ui/cx';

/**
 * 列的种类（设计稿 AnalyticsReport 的 column kinds）：
 * `label` 第一列 · `n` 计数 · `p` 0–1 → % · `dur` 毫秒 · `delta` 与上一周期比 · `share` 占总数的比例（画条，条按本列最大值归一）·
 * `human` 真人占比（< 50% 琥珀色 + MOSTLY NOT HUMAN）· `txt` 文字 ·
 * `rate` 转化率 0–1（一位小数；条按「样本够的行」里的最大值归一，FEW VISITS 的行条与字都变灰，设计稿 15.3）· `money` 金额（列的 `currency`）·
 * `step` 一步的通过率 0–1（一位小数、不画条；低于列的 `baseline` 的 ¾ 标红 = 这一组在这步卡住，FEW VISITS 的行变灰；
 * 没有 `baseline` 的是汇总列，用 ink 字，设计稿 16.3）·
 * `split` bot | crawler 两色条 + 「bot / crawler」两个数（`SplitValue`；条按本列最大的合计归一，不可排序，KitV2 11 VerdictSplitBar）·
 * `gain` 带符号的人数变化（+260 绿 / −290 红，2026-12-08 设计稿 11.1 GAINED / LOST）。
 *
 * `delta` 2026-12-08 起与磁贴同一种写法（`PeriodChange.delta`：▲ 绿 / ▼ 红、一位小数、New / No change）：设计稿 11 的 CHANGE 列上了色，
 * 12.1 用的是同一个列种类，一起变（原来不上色、取整，说「涨跌本身不是好坏」；用户 2026-12-04 已要求磁贴的涨跌上色，表格跟上）。
 */
export type ColumnKind =
  | 'label'
  | 'n'
  | 'p'
  | 'dur'
  | 'delta'
  | 'gain'
  | 'share'
  | 'human'
  | 'txt'
  | 'rate'
  | 'money'
  | 'step'
  | 'split';

export interface ReportColumn {
  head: string;
  kind: ColumnKind;
  /** CSS grid 列宽，如 `minmax(0,1.6fr)`、`90px`。 */
  width: string;
  /** 这一列是真人访客数：小于 30 的行标 FEW VISITS（设计稿：样本太小，比例别当真）。 */
  fewVisits?: boolean;
  /** `money` 列的币种（ISO 4217）。 */
  currency?: string;
  /** `step` 列的对照值（整体在这一步的通过率，0–1）。 */
  baseline?: number;
  /**
   * `share` 列的条用 crawler 判定色（14.4 的爬虫占比，2026-12-08 设计稿）：判定色是数据，爬虫的占比画成真人的青色会被读成「真人」。
   * 不给 = 默认的 clean 青色。
   */
  crawlerTone?: boolean;
}

/** `delta` 列的值：本周期与上一周期。 */
export interface DeltaValue {
  cur: number;
  prev: number;
}

/** `split` 列的值：bot 与 crawler 浏览量。 */
export interface SplitValue {
  bot: number;
  crawler: number;
}

export type CellValue = string | number | null | DeltaValue | SplitValue;

export interface ReportTableRow {
  key: string;
  cells: CellValue[];
  /** 点这一行加的筛选（`维度:值`）；没有 = 这一行不能点（Unknown、Direct、外链等）。 */
  filter?: string;
  /**
   * 点这一行选中的卡片内的值（14.4 Crawlers 的一行 → 爬虫名，交给表格的 `onPick`）：不是 W3 筛选，所以与 `filter` 分开，
   * 悬停提示直接用 `title`（说清「只作用于这张卡片」），不用「点一下筛选每个报表」那句。
   */
  pick?: string;
  /**
   * 点这一行把这个字填进页面的查找框（11.5 Sections 的目录行 → 11.1 All，2026-12-08 设计稿 rowAction 'section'）：
   * W3 的 page 筛选只认一个完整路径，筛不出「一个目录下的页面」，所以不走 `filter`。悬停提示用 `title`。
   */
  find?: string;
  /** Unknown / Other：灰色、永远排最后。 */
  muted?: boolean;
  /** 悬停提示（长路径看全）。 */
  title?: string;
  /** 直接指定标签格后面的小标（15.4 的 MOSTLY NOT HUMAN 由「被排除的占比」判断，不是本表的真人占比列）。 */
  tag?: RowTag;
}

export type RowTag = 'MOSTLY NOT HUMAN' | 'FEW VISITS';

/**
 * 报表表格（设计稿 11–14 的每一张表）：表头可点排序（数值列）、行点一下加筛选（W3）、Unknown 行灰色排最后、
 * 真人访客 < 30 → FEW VISITS、真人占比 < 50% → 琥珀色 MOSTLY NOT HUMAN（与 04 同一规则）。
 *
 * 只管画与排序，不认识任何报表：列与行由页面的区块定义（`pages/SiteReport/report-sections`）给，
 * 所以 11–14 的十几张表是同一个组件（设计稿刻意的：它们因同一个原因变化）。
 */
export const ReportTable: React.FC<{
  label: string;
  columns: ReportColumn[];
  rows: ReportTableRow[];
  onFilter: (term: string) => void;
  /** 带 `pick` 的行被点时（14.4 Crawlers → Pages 的爬虫胶囊）；不给则这些行不能点。 */
  onPick?: (value: string) => void;
  /** 带 `find` 的行被点时（11.5 → 11.1 的查找框）；不给则这些行不能点。 */
  onFind?: (query: string) => void;
}> = ({ label, columns, rows, onFilter, onPick, onFind }) => {
  const [sort, setSort] = useState<{ index: number; desc: boolean } | null>(null);
  const grid = columns.map((column) => column.width).join(' ');
  const sorted = ReportTableSort.apply(rows, sort);
  const maxShare = columns.map((column, i) => {
    if (column.kind === 'share' || column.kind === 'split') {
      return Math.max(0, ...rows.map((row) => ReportTableSort.number(row.cells[i])));
    }
    // 转化率的条只拿样本够的行来归一：9 个访客里 1 单 = 11%，不该把别的行都压成一截
    if (column.kind === 'rate') {
      const steady = rows.filter((row) => ReportTableSort.tag(row, columns) !== 'FEW VISITS');
      return Math.max(0, ...steady.map((row) => ReportTableSort.number(row.cells[i])));
    }
    return 0;
  });

  // 真 <table>（读屏能按行列读）；每个 <tr> 自己是 CSS grid，列宽来自 `columns[].width`，表头与各行对齐
  return (
    <table aria-label={label} className="flex min-w-0 flex-col border-collapse">
      <thead className="block">
        <tr className="grid gap-3 border-b border-line2 px-2 pb-2" style={{ gridTemplateColumns: grid }}>
          {columns.map((column, i) => {
            const sortable = column.kind !== 'label' && column.kind !== 'txt' && column.kind !== 'split';
            const active = sort?.index === i;
            const align = column.kind === 'label' || column.kind === 'txt' ? 'text-left' : 'text-right';
            const head = 'font-mono text-[10px] font-normal tracking-[0.08em] text-muted';
            if (!sortable) {
              return (
                <th key={column.head} scope="col" className={Cx.join(head, align)}>
                  {column.head}
                </th>
              );
            }
            return (
              // th 也带同一套字号：否则 th 的行盒按默认字号算，可排序列的表头比不可排序的低一截
              <th
                key={column.head}
                scope="col"
                aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'}
                className={Cx.join(head, align)}
              >
                <button
                  type="button"
                  onClick={() => setSort(active ? { index: i, desc: !sort.desc } : { index: i, desc: true })}
                  className={Cx.join(head, 'cursor-pointer appearance-none border-0 bg-transparent p-0 hover:text-ink', active && 'text-ink')}
                >
                  {column.head}
                  {active ? (sort.desc ? ' ↓' : ' ↑') : ''}
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className="block">
        {sorted.map((row) => (
          <tr
            key={row.key}
            title={row.title}
            className={Cx.join(
              'relative grid min-h-11 items-center gap-3 border-b border-line2 px-2 text-left text-[13px] last:border-b-0',
              row.muted ? 'text-muted' : 'text-body',
              (row.filter || (row.pick && onPick) || (row.find && onFind)) && 'hover:bg-raised',
            )}
            style={{ gridTemplateColumns: grid }}
          >
            {columns.map((column, i) => (
              <ReportCell
                key={column.head}
                column={column}
                value={row.cells[i]}
                row={row}
                columns={columns}
                maxShare={maxShare[i]}
                onFilter={i === 0 ? onFilter : undefined}
                onPick={i === 0 ? onPick : undefined}
                onFind={i === 0 ? onFind : undefined}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

/**
 * 一格。标签格后面挂 FEW VISITS / MOSTLY NOT HUMAN（看同一行的其他列）。
 * 能筛选的行：标签做成按钮，用 `after:inset-0` 盖满整行（`<tr>` 是 relative）—— 整行可点、键盘可达，
 * 而不是把 `<tr>` 本身做成按钮（那样表格语义就没了，读屏也不认）。
 */
const ReportCell: React.FC<{
  column: ReportColumn;
  value: CellValue;
  row: ReportTableRow;
  columns: ReportColumn[];
  maxShare: number;
  /** 只给第一列：这一行能筛选时，标签变成按钮。 */
  onFilter?: (term: string) => void;
  /** 只给第一列：这一行带 `pick` 时，标签变成按钮。 */
  onPick?: (value: string) => void;
  /** 只给第一列：这一行带 `find` 时，标签变成按钮。 */
  onFind?: (query: string) => void;
}> = ({ column, value, row, columns, maxShare, onFilter, onPick, onFind }) => {
  const intl = useIntl();
  const right = 'flex min-w-0 items-center justify-end gap-2 font-mono';
  switch (column.kind) {
    case 'label': {
      const tag = row.muted ? null : ReportTableSort.tag(row, columns);
      const text = String(value ?? '');
      const term = row.filter;
      const pick = row.pick;
      const find = row.find;
      const rowButton =
        "min-w-0 cursor-pointer truncate appearance-none border-0 bg-transparent p-0 text-left font-[inherit] text-[13px] text-ink after:absolute after:inset-0 after:content-['']";
      return (
        <td className="flex min-w-0 items-center gap-2">
          {term && onFilter ? (
            <button
              type="button"
              title={
                row.title
                  ? intl.formatMessage({ id: 'report.table.filterRow' }, { title: row.title })
                  : intl.formatMessage({ id: 'report.table.filterThis' })
              }
              onClick={() => onFilter(term)}
              className={rowButton}
            >
              {text}
            </button>
          ) : pick && onPick ? (
            <button type="button" title={row.title} onClick={() => onPick(pick)} className={rowButton}>
              {text}
            </button>
          ) : find && onFind ? (
            <button type="button" title={row.title} onClick={() => onFind(find)} className={rowButton}>
              {text}
            </button>
          ) : (
            <span className={Cx.join('truncate', !row.muted && 'text-ink')}>{text}</span>
          )}
          {tag ? (
            <span
              className={Cx.join(
                'whitespace-nowrap rounded-full border px-1.5 py-px font-mono text-[9.5px] tracking-[0.08em]',
                tag === 'MOSTLY NOT HUMAN' ? 'border-amber/40 bg-amber-bg text-amber' : 'border-line bg-ground text-muted',
              )}
            >
              {intl.formatMessage({ id: ReportTableSort.TAG_MESSAGES[tag] })}
            </span>
          ) : null}
        </td>
      );
    }
    case 'txt':
      return (
        <td className="truncate" title={typeof value === 'string' ? value : undefined}>
          {value === null ? '—' : String(value)}
        </td>
      );
    case 'n':
      return <td className={right}>{typeof value === 'number' ? NumberFormat.int(value) : '—'}</td>;
    case 'p':
      return <td className={right}>{typeof value === 'number' ? `${Math.round(value * 100)}%` : '—'}</td>;
    case 'dur':
      return <td className={right}>{NumberFormat.duration(typeof value === 'number' ? value : null)}</td>;
    case 'delta': {
      const delta = ReportTableSort.delta(value);
      if (!delta) return <td className={Cx.join(right, 'text-muted')}>—</td>;
      return (
        <td className={right}>
          <DeltaText delta={delta} />
        </td>
      );
    }
    case 'gain': {
      if (typeof value !== 'number') return <td className={Cx.join(right, 'text-muted')}>—</td>;
      const sign = value > 0 ? '+' : value < 0 ? '−' : '';
      const tone = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
      return <td className={Cx.join(right, DeltaTone.of(tone))}>{`${sign}${NumberFormat.int(Math.abs(value))}`}</td>;
    }
    case 'money':
      return <td className={right}>{typeof value === 'number' ? NumberFormat.money(value, column.currency ?? 'USD') : '—'}</td>;
    case 'rate': {
      const rate = typeof value === 'number' ? value : 0;
      const few = ReportTableSort.tag(row, columns) === 'FEW VISITS';
      const width = maxShare > 0 ? Math.min(100, (rate / maxShare) * 100) : 0;
      return (
        <td className={Cx.join(right, few ? 'text-muted' : 'text-ink')}>
          <span className="h-1.5 min-w-10 flex-auto rounded-full bg-line2">
            <span
              className={Cx.join('block h-1.5 rounded-full', few ? 'bg-field' : 'bg-verdict-clean')}
              style={{ width: `${Math.round(width)}%` }}
            />
          </span>
          <span className="min-w-12 text-right">{typeof value === 'number' ? `${(rate * 100).toFixed(1)}%` : '—'}</span>
        </td>
      );
    }
    case 'step': {
      if (typeof value !== 'number') return <td className={Cx.join(right, 'text-muted')}>—</td>;
      const few = ReportTableSort.tag(row, columns) === 'FEW VISITS';
      const stalls = column.baseline !== undefined && value < column.baseline * ReportTableSort.STALL;
      const tone = few ? 'text-muted' : stalls ? 'text-red' : column.baseline === undefined ? 'text-ink' : 'text-body';
      return <td className={Cx.join(right, tone)}>{`${(value * 100).toFixed(1)}%`}</td>;
    }
    case 'split': {
      const split = ReportTableSort.split(value);
      return (
        <td className={right}>
          {split ? <VerdictSplitBar bot={split.bot} crawler={split.crawler} max={maxShare} /> : '—'}
        </td>
      );
    }
    case 'share':
    case 'human': {
      const share = typeof value === 'number' ? value : 0;
      const low = column.kind === 'human' && share < 0.5;
      const width = column.kind === 'share' ? (maxShare > 0 ? Math.max(2, (share / maxShare) * 100) : 0) : share * 100;
      const bar = low ? 'bg-amber' : column.crawlerTone ? 'bg-verdict-crawler' : 'bg-verdict-clean';
      return (
        <td className={Cx.join(right, low && 'text-amber')}>
          <span className="h-1.5 min-w-[30px] flex-auto rounded-full bg-line2">
            <span
              className={Cx.join('block h-1.5 rounded-full', bar)}
              style={{ width: `${Math.round(width)}%` }}
            />
          </span>
          <span className="min-w-10 text-right">
            {typeof value === 'number' ? `${(share * 100).toFixed(share > 0 && share < 0.01 ? 1 : 0)}%` : '—'}
          </span>
        </td>
      );
    }
  }
};

/** 表格的排序与行标记规则（纯计算，与画法分开）。 */
class ReportTableSort {
  /** FEW VISITS 的门槛（设计稿：少于 30 个真人访客）。 */
  private static readonly FEW = 30;
  /** `step` 列标红的门槛：低于整体这一步通过率的 ¾（设计稿 16.3 的脚注）。 */
  static readonly STALL = 0.75;

  /** 按列排序；Unknown 行（muted）不管怎么排都在最后。不排时保持服务端的顺序。 */
  static apply(rows: ReportTableRow[], sort: { index: number; desc: boolean } | null): ReportTableRow[] {
    const known = rows.filter((row) => !row.muted);
    const unknown = rows.filter((row) => row.muted);
    if (!sort) return [...known, ...unknown];
    const sign = sort.desc ? -1 : 1;
    const ordered = [...known].sort(
      (a, b) => sign * (ReportTableSort.number(a.cells[sort.index]) - ReportTableSort.number(b.cells[sort.index])),
    );
    return [...ordered, ...unknown];
  }

  static number(value: CellValue): number {
    if (typeof value === 'number') return value;
    const split = ReportTableSort.split(value);
    if (split) return split.bot + split.crawler;
    // `delta` 列按变化的比例排，不按现在的数（设计稿 2026-12-08「A delta column sorts by the change, not by the count」）；
    // 上一期是 0（New）排在所有涨幅前面
    if (value && typeof value === 'object' && 'cur' in value) {
      if (value.prev === 0) return value.cur > 0 ? Number.MAX_SAFE_INTEGER : 0;
      return (value.cur - value.prev) / value.prev;
    }
    return -1;
  }

  /** `split` 列的值（别的形状给 null）。 */
  static split(value: CellValue): SplitValue | null {
    return value && typeof value === 'object' && 'bot' in value ? value : null;
  }

  /** 真人占比 < 50% 优先于样本太小（前者是这一行有问题，后者只是数太少）。 */
  static tag(row: ReportTableRow, columns: ReportColumn[]): RowTag | null {
    if (row.tag) return row.tag;
    const human = columns.findIndex((column) => column.kind === 'human');
    if (human >= 0 && typeof row.cells[human] === 'number' && (row.cells[human] as number) < 0.5) return 'MOSTLY NOT HUMAN';
    const few = columns.findIndex((column) => column.fewVisits);
    if (few >= 0 && typeof row.cells[few] === 'number' && (row.cells[few] as number) < ReportTableSort.FEW) return 'FEW VISITS';
    return null;
  }

  /**
   * 小标的文案（语言包 `report.table.tag.*`）。`RowTag` 本身是判别值不是给人看的字：别的页面的 view model（15.4）直接给 `row.tag`，
   * 所以取值保持原来的大写英文，只在画的时候换成当前语言。
   */
  static readonly TAG_MESSAGES: Readonly<Record<RowTag, string>> = {
    'MOSTLY NOT HUMAN': 'report.table.tag.mostlyNotHuman',
    'FEW VISITS': 'report.table.tag.fewVisits',
  };

  /** `delta` 列的写法（`PeriodChange.delta`）；值不是 `DeltaValue` 或两期都是 0 时为 null（画 `—`）。 */
  static delta(value: CellValue): PeriodDelta | null {
    if (!value || typeof value !== 'object' || !('cur' in value)) return null;
    if (value.cur === 0 && value.prev === 0) return null;
    return PeriodChange.delta(value.cur, value.prev);
  }
}
