import { type FilterDimension, ReportSearch } from '@/core/report/report-search';

/**
 * 报表里的「值」怎么显示：后端给原始值（国家代码、语言子标签、屏宽档的键、点击 id 类型），名字在这里取，
 * 表格行与筛选胶囊用同一套，点哪一行、胶囊上就写哪一行的字。
 */
export class ReportLabels {
  /** 筛选胶囊的前半句（设计稿各表的 `filter` 文案）。 */
  private static readonly PREFIX: Readonly<Record<FilterDimension, string>> = {
    channel: 'Channel is',
    source: 'Source is',
    utm_source: 'UTM source is',
    utm_medium: 'UTM medium is',
    utm_campaign: 'Campaign is',
    ad_network: 'Ad network is',
    landing_page: 'Entry page is',
    exit_page: 'Exit page is',
    country: 'Country is',
    region: 'Region is',
    city: 'City is',
    device: 'Device is',
    browser: 'Browser is',
    os: 'System is',
    lang: 'Language is',
    screen: 'Screen width is',
    page: 'Page is',
  };

  /** 屏宽档（后端 `ScreenBucket::ALL`），顺序即从窄到宽。 */
  static readonly SCREENS: ReadonlyArray<{ key: string; label: string }> = [
    { key: 'lt400', label: 'under 400 px' },
    { key: '400-767', label: '400–767 px' },
    { key: '768-1023', label: '768–1023 px' },
    { key: '1024-1439', label: '1024–1439 px' },
    { key: '1440-1919', label: '1440–1919 px' },
    { key: 'ge1920', label: '1920 px and up' },
  ];

  /** 广告点击 id → 广告网络（12.4）。 */
  private static readonly AD_NETWORKS: Readonly<Record<string, string>> = {
    gclid: 'Google Ads',
    msclkid: 'Microsoft Ads',
    ttclid: 'TikTok Ads',
    fbclid: 'Meta',
  };

  private static readonly DEVICES: Readonly<Record<string, string>> = { phone: 'Phone', tablet: 'Tablet', desktop: 'Desktop' };

  private static readonly REGIONS = new Intl.DisplayNames(['en'], { type: 'region' });
  private static readonly LANGUAGES = new Intl.DisplayNames(['en'], { type: 'language' });

  /** 筛选胶囊：`Country is Ireland`。 */
  static chip(term: string): string {
    const [dimension, value] = ReportSearch.split(term);
    const prefix = ReportLabels.PREFIX[dimension] ?? `${dimension} is`;
    return `${prefix} ${ReportLabels.value(dimension, value)}`;
  }

  /** 一个维度的值的显示名；不认识的值原样显示。 */
  static value(dimension: FilterDimension, value: string): string {
    switch (dimension) {
      case 'country':
        return ReportLabels.safe(() => ReportLabels.REGIONS.of(value.toUpperCase())) ?? value;
      case 'lang': {
        const name = ReportLabels.safe(() => ReportLabels.LANGUAGES.of(value));
        return name && name !== value ? `${name} · ${value}` : value;
      }
      case 'screen':
        return ReportLabels.SCREENS.find((bucket) => bucket.key === value)?.label ?? value;
      case 'ad_network': {
        const network = ReportLabels.AD_NETWORKS[value];
        return network ? `${network} · ${value}` : value;
      }
      case 'device':
        return ReportLabels.DEVICES[value] ?? value;
      default:
        return value;
    }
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
