import { AppLocale } from '@/core/locale';
import { LocaleTags } from '@/core/locale/locale-tags';

/**
 * 按当前界面语言建的 `Intl` 格式器的缓存（同一种语言、同一组选项只建一次）。
 *
 * 2026-12-07 i18n 第 1 期（系统设计 `docs/design/2026-12-07-i18n-zh.md` §2「数字 / 日期」）：原来写死 `'en-US'`，改成按
 * `AppLocale.current()` 取 locale；英文的 locale 仍是 `en-US`（`LocaleTags.intl`），所以英文界面的写法一个字不变。
 * 不改用 react-intl 的 `intl.formatNumber`：它遇到不认识的币种不抛错（交给 `onError` 后原样返回数字），`NumberFormat.money` 的退回写法就走不到了。
 */
class IntlFormats {
  private static readonly numbers = new Map<string, Intl.NumberFormat>();
  private static readonly dates = new Map<string, Intl.DateTimeFormat>();

  /** 当前界面语言的 `Intl` locale。 */
  static locale(): string {
    return LocaleTags.intl(AppLocale.current());
  }

  static number(key: string, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
    const locale = IntlFormats.locale();
    const id = `${locale}|${key}`;
    const existing = IntlFormats.numbers.get(id);
    if (existing) return existing;
    const format = new Intl.NumberFormat(locale, options);
    IntlFormats.numbers.set(id, format);
    return format;
  }

  /**
   * @param locale 指定 locale（公开页传这一页的 `intl.locale`）；不给就用当前界面语言
   */
  static date(key: string, options: Intl.DateTimeFormatOptions, locale: string = IntlFormats.locale()): Intl.DateTimeFormat {
    const id = `${locale}|${key}`;
    const existing = IntlFormats.dates.get(id);
    if (existing) return existing;
    const format = new Intl.DateTimeFormat(locale, options);
    IntlFormats.dates.set(id, format);
    return format;
  }
}

/**
 * 界面上的数字与时长格式（千分位、单位随界面语言；英文界面是逗号千分位与 `1m 48s`）。
 * 带名词的个数（「12 conversions」）不在这里拼：写成语言包里的 ICU 复数（`{count, plural, one {# conversion} other {# conversions}}`），
 * 各语言的复数规则由 `Intl` 管（抽语言包之前这里有过一个只会加 s 的 `count`，2026-12-07 删了）。
 */
export class NumberFormat {
  static int(value: number): string {
    return IntlFormats.number('int').format(value);
  }

  /**
   * 占比，一位小数；分母为 0 时给 0%。不走 `Intl` 的百分比：`toFixed` 与 `Intl` 的舍入在 .x5 上偶有不同，
   * 抽语言包时要求英文逐字不变；中文的写法（`12.3%`）与英文相同。
   */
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
      return new Intl.NumberFormat(IntlFormats.locale(), { style: 'currency', currency, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(value);
    } catch {
      return `${NumberFormat.int(Math.round(value))} ${currency}`;
    }
  }

  /**
   * 金额，两位小数，前面是 3 字母币种代码（设计稿 T3 转化率计算器：`USD 0.25`、`USD 30.05`，2026-12-07）。
   * 与 {@link money} 不同：每访客收入、客单价是除出来的小数，取整就没意义（0.25 会变成 0）；币种是用户敲的任意 3 个字母，
   * 写代码不写符号，不认识的币种也不必退回。
   */
  static amount(value: number, currency: string): string {
    return `${currency} ${IntlFormats.number('cents', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
  }

  /** 毫秒 → `1m 48s` / `42s`；没有数据时给 em dash。 */
  static duration(ms: number | null): string {
    if (ms === null) return '—';
    const total = Math.round(ms / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    const intl = AppLocale.intl();
    return minutes > 0
      ? intl.formatMessage({ id: 'common.duration.minutesSeconds' }, { minutes, seconds })
      : intl.formatMessage({ id: 'common.duration.seconds' }, { seconds });
  }

  /**
   * 秒 → 可以长到几天的间隔（设计稿 16.2「median 1d 3h to the next step」）：一小时内同 `duration`（`3m 20s`），
   * 再往上只留两个单位、零的那个不写（`2h`、`5h 10m`、`1d 3h`）。不改 `duration`：访问时长那几处的写法不动。
   */
  static elapsed(seconds: number): string {
    const total = Math.round(seconds);
    if (total < 3600) return NumberFormat.duration(total * 1000);
    const intl = AppLocale.intl();
    if (total < 86400) {
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      return minutes > 0
        ? intl.formatMessage({ id: 'common.duration.hoursMinutes' }, { hours, minutes })
        : intl.formatMessage({ id: 'common.duration.hours' }, { hours });
    }
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    return hours > 0
      ? intl.formatMessage({ id: 'common.duration.daysHours' }, { days, hours })
      : intl.formatMessage({ id: 'common.duration.days' }, { days });
  }
}

/** 日期格式（统计按 UTC 天聚合，展示也按 UTC，否则跨时区的人会看到错一天的标签）。月名、星期随界面语言。 */
export class DateFormat {
  private static readonly SHORT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', timeZone: 'UTC' };
  private static readonly LONG: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' };
  private static readonly ADDED: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  private static readonly CALENDAR: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
  private static readonly CALENDAR_LONG: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
  private static readonly MONTH: Intl.DateTimeFormatOptions = { month: 'short', timeZone: 'UTC' };
  private static readonly CLOCK: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' };

  /** `2026-12-02` → `Dec 2`。 */
  static shortDay(isoDate: string): string {
    return IntlFormats.date('short', DateFormat.SHORT).format(new Date(`${isoDate}T00:00:00Z`));
  }

  /** `2026-12-02` → `Wed, Dec 2`。 */
  static longDay(isoDate: string): string {
    return IntlFormats.date('long', DateFormat.LONG).format(new Date(`${isoDate}T00:00:00Z`));
  }

  /**
   * 多久以前（W4a「The last human visit was 2 hours ago (7:41 pm UTC)」）：分钟 / 小时 / 天，取整。
   * @param timestamp ISO 时刻
   * @param now 现在（传进来，便于和同一次渲染的其他时间对齐）
   */
  static ago(timestamp: string, now: Date): string {
    const intl = AppLocale.intl();
    const minutes = Math.max(0, Math.round((now.getTime() - new Date(timestamp).getTime()) / 60_000));
    if (minutes < 1) return intl.formatMessage({ id: 'common.ago.justNow' });
    if (minutes < 60) return intl.formatMessage({ id: 'common.ago.minutes' }, { count: minutes });
    const hours = Math.round(minutes / 60);
    if (hours < 48) return intl.formatMessage({ id: 'common.ago.hours' }, { count: hours });
    return intl.formatMessage({ id: 'common.ago.days' }, { count: Math.round(hours / 24) });
  }

  /** 时刻 → `7:41 pm UTC`（控制台统计一律按 UTC 说时间）。 */
  static clockUtc(timestamp: string | Date): string {
    const time = IntlFormats.date('clock', DateFormat.CLOCK).format(new Date(timestamp)).toLowerCase();
    return AppLocale.intl().formatMessage({ id: 'common.time.utc' }, { time });
  }

  /** 时间戳 → `Nov 18, 2026`。 */
  static added(timestamp: string): string {
    return IntlFormats.date('added', DateFormat.ADDED).format(new Date(timestamp));
  }

  /**
   * 日历日 → `Dec 3, 2026`（公开页的「Updated」）。按 UTC 格式化：预渲染机器与读者的时区不同，按本地时区会差一天、水合时还会对不上。
   *
   * **公开页一定传 `locale`**（这一页的 `useIntl().locale`）：公开页的语言跟着地址走，界面语言（`AppLocale`）在公开页上
   * 永远是英文（2026-12-07 第 2 期：不传时中文页上会写成 `Dec 3, 2026`）。控制台不传，跟界面语言。
   * @param isoDate `YYYY-MM-DD`
   * @param locale 这一页的 react-intl locale（`en-US` / `zh-CN`）；不给按界面语言
   */
  static calendarDay(isoDate: string, locale?: string): string {
    return IntlFormats.date('calendar', DateFormat.CALENDAR, locale).format(new Date(`${isoDate}T00:00:00Z`));
  }

  /** 同上，月份写全：`December 3, 2026`（条款与隐私的「Last updated」；中文 `2026年12月3日`）。公开页同样传 `locale`。 */
  static calendarDayLong(isoDate: string, locale?: string): string {
    return IntlFormats.date('calendarLong', DateFormat.CALENDAR_LONG, locale).format(new Date(`${isoDate}T00:00:00Z`));
  }

  /**
   * 计费月（UTC 自然月，Plan & usage 设计稿 10）：`2026-12-01` → 月名 `Dec`、整月 `Dec 1–31`、下月 1 日 `Jan 1`（「Resets Jan 1」）。
   * @param isoMonth 该月任一天，通常是 1 日（`YYYY-MM-DD`）
   */
  static billingMonth(isoMonth: string): { name: string; span: string; resets: string } {
    const first = new Date(`${isoMonth.slice(0, 7)}-01T00:00:00Z`);
    const next = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 1));
    const lastDay = new Date(next.getTime() - 86_400_000).getUTCDate();
    const name = IntlFormats.date('month', DateFormat.MONTH).format(first);
    const span = AppLocale.intl().formatMessage({ id: 'common.month.span' }, { month: name, lastDay });
    return { name, span, resets: IntlFormats.date('short', DateFormat.SHORT).format(next) };
  }
}
