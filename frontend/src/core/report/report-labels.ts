import { AppLocale } from '@/core/locale';
import { LocaleTags } from '@/core/locale/locale-tags';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';

/**
 * 报表里的「值」怎么显示：后端给原始值（国家代码、语言子标签、屏宽档的键、点击 id 类型），名字在这里取，
 * 表格行与筛选胶囊用同一套，点哪一行、胶囊上就写哪一行的字。
 *
 * 控制台专用：文案取当前界面语言（`AppLocale.intl()`，语言包 `report.chip.*` / `report.screen.*` / `report.device.*`，2026-12-07 i18n 第 1 期）；
 * 国家名与语言名用 `Intl.DisplayNames` 按当前语言给（原来写死英文）。
 */
export class ReportLabels {
  /** 筛选胶囊有专门说法的维度（设计稿各表的 `filter` 文案，语言包 `report.chip.<维度>`）；其余按 `report.chip.other`。 */
  private static readonly CHIPS: ReadonlySet<FilterDimension> = new Set<FilterDimension>([
    'channel',
    'source',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'ad_network',
    'landing_page',
    'exit_page',
    'country',
    'region',
    'city',
    'device',
    'browser',
    'os',
    'lang',
    'screen',
    'page',
  ]);

  /** 屏宽档的键（后端 `ScreenBucket::ALL`），顺序即从窄到宽；显示名在语言包 `report.screen.<键>`。 */
  static readonly SCREENS: readonly string[] = ['lt400', '400-767', '768-1023', '1024-1439', '1440-1919', 'ge1920'];

  /** 广告点击 id → 广告网络（12.4）。品牌名不译。 */
  private static readonly AD_NETWORKS: Readonly<Record<string, string>> = {
    gclid: 'Google Ads',
    msclkid: 'Microsoft Ads',
    ttclid: 'TikTok Ads',
    fbclid: 'Meta',
  };

  /** 后端来源归类里「直接访问」的字面值（`crates/uvmeter-server/src/modules/stats/stats_repository.rs`）。 */
  private static readonly DIRECT = '(direct)';

  /** 设备档的键；显示名在语言包 `report.device.<键>`。 */
  private static readonly DEVICES: ReadonlySet<string> = new Set(['phone', 'tablet', 'desktop']);

  /** `Intl.DisplayNames` 按语言缓存（国家名、语言名随界面语言）。 */
  private static readonly displayNames = new Map<string, Intl.DisplayNames>();

  /** 筛选胶囊：`Country is Ireland`。 */
  static chip(term: string): string {
    const [dimension, raw] = ReportSearch.split(term);
    const value = ReportLabels.value(dimension, raw);
    const intl = AppLocale.intl();
    if (!ReportLabels.CHIPS.has(dimension)) return intl.formatMessage({ id: 'report.chip.other' }, { dimension, value });
    return intl.formatMessage({ id: `report.chip.${dimension}` }, { value });
  }

  /** 一个维度的值的显示名；不认识的值原样显示。 */
  static value(dimension: FilterDimension, value: string): string {
    switch (dimension) {
      case 'country':
        return ReportLabels.safe(() => ReportLabels.names('region').of(value.toUpperCase())) ?? value;
      case 'lang': {
        const name = ReportLabels.safe(() => ReportLabels.names('language').of(value));
        return name && name !== value ? `${name} · ${value}` : value;
      }
      case 'screen':
        return ReportLabels.SCREENS.includes(value) ? AppLocale.intl().formatMessage({ id: `report.screen.${value}` }) : value;
      case 'ad_network': {
        const network = ReportLabels.AD_NETWORKS[value];
        return network ? `${network} · ${value}` : value;
      }
      case 'device':
        return ReportLabels.DEVICES.has(value) ? AppLocale.intl().formatMessage({ id: `report.device.${value}` }) : value;
      // 看板的来源表（`/stats`）把直接访问写成字面的 `(direct)`（后端 `StatsRepository` 的来源归类）；按界面语言显示
      // （2026-12-07 i18n 第 3 期：中文看板的底注写「（直接访问）」，表里不能还是英文）。英文值与原文相同
      case 'source':
        return value === ReportLabels.DIRECT ? AppLocale.intl().formatMessage({ id: 'report.value.direct' }) : value;
      default:
        return value;
    }
  }

  /** 当前界面语言的国家名 / 语言名表。英文按 `en`（与抽语言包之前的 `new Intl.DisplayNames(['en'], …)` 一致）。 */
  private static names(type: 'region' | 'language'): Intl.DisplayNames {
    const language = AppLocale.current();
    const locale = language === LocaleTags.FALLBACK ? 'en' : LocaleTags.intl(language);
    const id = `${locale}|${type}`;
    const existing = ReportLabels.displayNames.get(id);
    if (existing) return existing;
    const names = new Intl.DisplayNames([locale], { type });
    ReportLabels.displayNames.set(id, names);
    return names;
  }

  /** `Intl.DisplayNames.of` 对不合法的代码会抛错（如 Cloudflare 的 `T1` = Tor）。 */
  private static safe(read: () => string | undefined): string | undefined {
    try {
      return read();
    } catch {
      return undefined;
    }
  }
}
