import { AppLocale } from '@/core/locale';

/** 一个信号在界面上的说法。 */
export interface SignalLook {
  name: string;
  help: string;
}

/**
 * 信号的展示文案（设计稿 04 · Traffic quality · Why flagged，2026-12-03）。文案在语言包 `report.signal.<键>` / `.help`（2026-12-07 i18n 第 1 期）。
 *
 * 键是后端 `SignalRow.signal`，即 `uvmeter-core` 的 `BotFlags` 位名的小写；位值与参考实现一致、只增不改，所以键也稳定。
 * 语言包收了全部已定义的位，包括实时初审还没采集的（UA / Client Hints 不一致、时区不一致、复审信号）——
 * 它们现在不会出现在数据里，但等边缘或复审开始写这些位时，看板不用跟着发版就有文案。
 * 不认识的键（更新的边缘写入的新位）原样显示键名，不丢行。
 */
export class SignalMeta {
  /** 语言包里有文案的信号键（与 `src/locales/en/report.ts` 的 `report.signal.*` 一一对应）。 */
  private static readonly KNOWN: ReadonlySet<string> = new Set([
    'webdriver',
    'automation_globals',
    'honeypot',
    'sec_fetch_missing',
    'datacenter_asn',
    'device_mismatch',
    'ua_client_hints_mismatch',
    'timezone_mismatch',
    'no_interaction_no_leave',
    'software_webgl',
    'mechanical_timing',
    'blocklist_cluster',
    'android_no_motion',
    'motion_static',
  ]);

  /** 控制台专用（只在报表里出现），所以用当前界面语言（`AppLocale.intl()`），调用方不必传 intl。 */
  static of(signal: string): SignalLook {
    if (!SignalMeta.KNOWN.has(signal)) return { name: signal, help: '' };
    const intl = AppLocale.intl();
    return {
      name: intl.formatMessage({ id: `report.signal.${signal}` }),
      help: intl.formatMessage({ id: `report.signal.${signal}.help` }),
    };
  }
}
