import type { ReportColumn } from '@/components/ReportTable';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { AppLocale } from '@/core/locale';
import type { RetentionCohort, RetentionCohorts, RetentionWho } from '@/repositories/reports/schema';

/** 17.1 表格的一格。空格（还没到的周）`rate` 为空。 */
export interface CohortCell {
  /** 第几周（1–8），也是这一格在行里的身份。 */
  week: number;
  rate: number | null;
  text: string;
  title: string;
}

/** 17.1 表格的一行（第一行是 All cohorts）。 */
export interface CohortRowView {
  key: string;
  label: string;
  size: string;
  strong: boolean;
  cells: CohortCell[];
}

/**
 * 17 页面的数怎么摆、怎么说（与组件分开：组件只画，口径与文案在这里；文案在语言包 `retention.*`，
 * 2026-12-07 i18n 第 1 期起取当前界面语言 `AppLocale.intl()`，所以表头 / 列也是方法而不是模块加载时算好的常量）。
 * 「访客 / 登录用户」在各句里用 ICU select（`{who, select, users {…} other {…}}`），不拼一个名词进去：译文的语序与量词各不相同。
 *
 * 与设计稿 RetentionScreen 的出入（记在系统设计 §16）：
 * - 每行最后一格是**本周**（还在进行）：设计稿照画、不区分；这里照画，但悬停说「so far」，图例下面也写明，免得把还在长的数读成低谷。
 * - All cohorts 行只平均**已过完**那一周的同期群（设计稿「Average of the cohorts that reached week k」）：把还在进行的周算进去会把平均拉低。
 *   所以最右一两列常是空的（只有最老的同期群到了那一周，而且还没过完）。
 */
export class RetentionView {
  /** 表格固定 8 列（W1–W8，设计稿）。最老的同期群最多到 W7（本周），W8 留空，与设计稿一致。 */
  static readonly WEEKS = 8;

  /** 表头的 W1–W8。 */
  static weekHeads(): string[] {
    const intl = AppLocale.intl();
    return Array.from({ length: RetentionView.WEEKS }, (_, i) => intl.formatMessage({ id: 'retention.grid.week' }, { n: i + 1 }));
  }

  /** 17.3 的列（设计稿）：NEW 是同期群人数，小于 30 标 FEW VISITS（比例别当真）；RATE 的条按样本够的行归一。 */
  static sourceColumns(): ReportColumn[] {
    const intl = AppLocale.intl();
    return [
      { head: intl.formatMessage({ id: 'retention.sources.col.from' }), kind: 'label', width: 'minmax(0,1.2fr)' },
      { head: intl.formatMessage({ id: 'retention.sources.col.new' }), kind: 'n', width: '110px', fewVisits: true },
      { head: intl.formatMessage({ id: 'retention.sources.col.back' }), kind: 'n', width: '120px' },
      { head: intl.formatMessage({ id: 'retention.sources.col.rate' }), kind: 'rate', width: 'minmax(160px,1.6fr)' },
    ];
  }

  /** 表格：第一行 All cohorts（各周已过完的同期群加权平均），其后从旧到新。 */
  static rows(cohorts: RetentionCohorts, who: RetentionWho): CohortRowView[] {
    const intl = AppLocale.intl();
    const average: CohortRowView = {
      key: 'all',
      label: intl.formatMessage({ id: 'retention.grid.all' }),
      size: NumberFormat.int(cohorts.rows.reduce((sum, row) => sum + row.size, 0)),
      strong: true,
      cells: Array.from({ length: RetentionView.WEEKS }, (_, i) => RetentionView.averageCell(cohorts.rows, i + 1)),
    };
    const rows = cohorts.rows.map((row) => ({
      key: row.week,
      label: intl.formatMessage({ id: 'retention.grid.weekOf' }, { date: DateFormat.shortDay(row.week) }),
      size: NumberFormat.int(row.size),
      strong: false,
      cells: Array.from({ length: RetentionView.WEEKS }, (_, i) => RetentionView.cell(row, i + 1, who)),
    }));
    return [average, ...rows];
  }

  /**
   * 色阶的顶：All cohorts 行里最高的比例再放宽一成（设计稿：最好那周的 1.1 倍）。用平均行而不是单格：
   * 小站点某一格人少、比例跳得很高，拿它当顶会把其余格子都洗淡。平均行还没有数时退回各格的最高值。
   */
  static scaleTop(rows: CohortRowView[]): number {
    const rates = (cells: CohortCell[]) => cells.map((cell) => cell.rate ?? 0);
    const top = Math.max(0, ...rates(rows[0]?.cells ?? [])) || Math.max(0, ...rows.flatMap((row) => rates(row.cells)));
    return top > 0 ? top * 1.1 : 1;
  }

  /** 一个色相（主色混进卡片底色），越深 = 回来的越多（顺序色阶；格子里永远印着数，颜色只是辅助）。 */
  static shade(rate: number, top: number): { background: string; strong: boolean } {
    const t = Math.min(1, rate / top);
    return {
      background: `color-mix(in srgb, var(--uv-brand) ${Math.round(10 + t * 80)}%, var(--uv-surface))`,
      strong: t > 0.5,
    };
  }

  /** 图例的五档。 */
  static legend(): string[] {
    return [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => RetentionView.shade(t, 1).background);
  }

  /** 17 的琥珀条里那个比例；不到 1% 就不提（没人用 Safari 时这条提醒没有意义）。 */
  static safariShare(cohorts: RetentionCohorts): string | null {
    const share = cohorts.safari_share;
    if (share === null || share < 0.01) return null;
    return `${Math.round(share * 100)}%`;
  }

  /**
   * 17b 那句话。有没有访问 × 知不知道第一行哪天有数，各一整句（不拼半句）；「N days ago / today」是 ICU 复数。
   * @param today UTC 今天（`YYYY-MM-DD`）
   */
  static young(siteName: string, historyFrom: string | null, readyOn: string | null, today: string): string {
    const intl = AppLocale.intl();
    const date = readyOn ? DateFormat.shortDay(readyOn) : null;
    const suffix = date ? '.ready' : '';
    if (!historyFrom) return intl.formatMessage({ id: `retention.young.none${suffix}` }, { site: siteName, date });
    const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${historyFrom}T00:00:00Z`)) / 86_400_000);
    // 0 或负数（时钟差）都说 today
    return intl.formatMessage({ id: `retention.young.started${suffix}` }, { site: siteName, date, days: Math.max(0, days) });
  }

  /** 17.3 下面那句：这些同期群是哪几周来的。 */
  static sourcesCaption(who: RetentionWho, from: string, to: string): string {
    return AppLocale.intl().formatMessage(
      { id: 'retention.sources.caption' },
      { who, from: DateFormat.shortDay(from), to: DateFormat.shortDay(to) },
    );
  }

  private static cell(row: RetentionCohort, k: number, who: RetentionWho): CohortCell {
    const intl = AppLocale.intl();
    const back = row.returned[k - 1];
    const week = DateFormat.shortDay(row.week);
    if (back === undefined) return { week: k, rate: null, text: '', title: intl.formatMessage({ id: 'retention.cell.notYet' }, { week, k }) };
    if (row.size <= 0) return { week: k, rate: null, text: '–', title: intl.formatMessage({ id: 'retention.cell.nobody' }, { week, who }) };
    // 每行最后一格是本周，还在进行：数还在长
    const running = k === row.returned.length;
    const text = NumberFormat.percent(back, row.size);
    return {
      week: k,
      rate: back / row.size,
      text,
      title: intl.formatMessage(
        { id: running ? 'retention.cell.running' : 'retention.cell.done' },
        { week, k, back: NumberFormat.int(back), size: NumberFormat.int(row.size), rate: text },
      ),
    };
  }

  private static averageCell(rows: RetentionCohort[], k: number): CohortCell {
    const intl = AppLocale.intl();
    // 第 k 周已过完 = 后面还有更晚的周
    const finished = rows.filter((row) => row.returned.length > k && row.size > 0);
    if (finished.length === 0) return { week: k, rate: null, text: '', title: intl.formatMessage({ id: 'retention.cell.averageNone' }, { k }) };
    const back = finished.reduce((sum, row) => sum + row.returned[k - 1], 0);
    const size = finished.reduce((sum, row) => sum + row.size, 0);
    const text = NumberFormat.percent(back, size);
    return {
      week: k,
      rate: back / size,
      text,
      title: intl.formatMessage(
        { id: 'retention.cell.average' },
        { k, count: finished.length, back: NumberFormat.int(back), size: NumberFormat.int(size), rate: text },
      ),
    };
  }
}
