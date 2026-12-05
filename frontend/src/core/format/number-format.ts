/** 界面上的数字与时长格式（英文界面，千分位逗号）。 */
export class NumberFormat {
  private static readonly INT = new Intl.NumberFormat('en-US');

  static int(value: number): string {
    return NumberFormat.INT.format(value);
  }

  /**
   * 带单位的个数，单复数跟着数走：`1 conversion` / `12 conversions`（英文界面只有加 s 这一种规则用得到）。
   * @param noun 单数形式
   */
  static count(value: number, noun: string): string {
    return `${NumberFormat.int(value)} ${noun}${value === 1 ? '' : 's'}`;
  }

  /** 占比，一位小数；分母为 0 时给 0%。 */
  static percent(part: number, whole: number): string {
    if (whole <= 0) return '0%';
    return `${((part / whole) * 100).toFixed(1)}%`;
  }

  /**
   * 金额，整数（设计稿 15：`$1,653`）：目标的收入是汇总，分位没有意义。币种代码不认识时退回 `1,653 XYZ`。
   * @param currency ISO 4217，目标上设的那一种
   */
  static money(value: number, currency: string): string {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(value);
    } catch {
      return `${NumberFormat.int(Math.round(value))} ${currency}`;
    }
  }

  /** 毫秒 → `1m 48s` / `42s`；没有数据时给 em dash。 */
  static duration(ms: number | null): string {
    if (ms === null) return '—';
    const total = Math.round(ms / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  /**
   * 秒 → 可以长到几天的间隔（设计稿 16.2「median 1d 3h to the next step」）：一小时内同 `duration`（`3m 20s`），
   * 再往上只留两个单位、零的那个不写（`2h`、`5h 10m`、`1d 3h`）。不改 `duration`：访问时长那几处的写法不动。
   */
  static elapsed(seconds: number): string {
    const total = Math.round(seconds);
    if (total < 3600) return NumberFormat.duration(total * 1000);
    const [big, small, bigUnit, smallUnit] =
      total < 86400 ? [Math.floor(total / 3600), Math.floor((total % 3600) / 60), 'h', 'm'] : [Math.floor(total / 86400), Math.floor((total % 86400) / 3600), 'd', 'h'];
    return small > 0 ? `${big}${bigUnit} ${small}${smallUnit}` : `${big}${bigUnit}`;
  }
}

/** 日期格式（统计按 UTC 天聚合，展示也按 UTC，否则跨时区的人会看到错一天的标签）。 */
export class DateFormat {
  private static readonly SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  private static readonly LONG = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  private static readonly ADDED = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  private static readonly CALENDAR = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  private static readonly CALENDAR_LONG = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  private static readonly MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
  private static readonly CLOCK = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

  /** `2026-12-02` → `Dec 2`。 */
  static shortDay(isoDate: string): string {
    return DateFormat.SHORT.format(new Date(`${isoDate}T00:00:00Z`));
  }

  /** `2026-12-02` → `Wed, Dec 2`。 */
  static longDay(isoDate: string): string {
    return DateFormat.LONG.format(new Date(`${isoDate}T00:00:00Z`));
  }

  /**
   * 多久以前（W4a「The last human visit was 2 hours ago (7:41 pm UTC)」）：分钟 / 小时 / 天，取整。
   * @param timestamp ISO 时刻
   * @param now 现在（传进来，便于和同一次渲染的其他时间对齐）
   */
  static ago(timestamp: string, now: Date): string {
    const minutes = Math.max(0, Math.round((now.getTime() - new Date(timestamp).getTime()) / 60_000));
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${NumberFormat.count(minutes, 'minute')} ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 48) return `${NumberFormat.count(hours, 'hour')} ago`;
    return `${Math.round(hours / 24)} days ago`;
  }

  /** 时刻 → `7:41 pm UTC`（控制台统计一律按 UTC 说时间）。 */
  static clockUtc(timestamp: string | Date): string {
    return `${DateFormat.CLOCK.format(new Date(timestamp)).toLowerCase()} UTC`;
  }

  /** 时间戳 → `Nov 18, 2026`。 */
  static added(timestamp: string): string {
    return DateFormat.ADDED.format(new Date(timestamp));
  }

  /**
   * 日历日 → `Dec 3, 2026`（公开页的「Updated」）。按 UTC 格式化：预渲染机器与读者的时区不同，按本地时区会差一天、水合时还会对不上。
   * @param isoDate `YYYY-MM-DD`
   */
  static calendarDay(isoDate: string): string {
    return DateFormat.CALENDAR.format(new Date(`${isoDate}T00:00:00Z`));
  }

  /** 同上，月份写全：`December 3, 2026`（条款与隐私的「Last updated」）。 */
  static calendarDayLong(isoDate: string): string {
    return DateFormat.CALENDAR_LONG.format(new Date(`${isoDate}T00:00:00Z`));
  }

  /**
   * 计费月（UTC 自然月，Plan & usage 设计稿 10）：`2026-12-01` → 月名 `Dec`、整月 `Dec 1–31`、下月 1 日 `Jan 1`（「Resets Jan 1」）。
   * @param isoMonth 该月任一天，通常是 1 日（`YYYY-MM-DD`）
   */
  static billingMonth(isoMonth: string): { name: string; span: string; resets: string } {
    const first = new Date(`${isoMonth.slice(0, 7)}-01T00:00:00Z`);
    const next = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 1));
    const lastDay = new Date(next.getTime() - 86_400_000).getUTCDate();
    const name = DateFormat.MONTH.format(first);
    return { name, span: `${name} 1–${lastDay}`, resets: DateFormat.SHORT.format(next) };
  }
}
