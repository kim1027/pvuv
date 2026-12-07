import type { IntlShape } from 'react-intl';
import { type Plan, PlanCatalog } from '@/core/billing/plan-catalog';
import { DateFormat } from '@/core/format/number-format';
import { SiteConfig } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';

/**
 * 免费内测处在哪一段（由后端的开关 + 结束日决定，见 backend `FreeBeta`）：
 * - `open`：不限期内测（07d / 07e / 10j）；
 * - `ending`：已定结束日的通知期（07f / 10k，控制台各页顶部有通知条）；
 * - `ended`：已按日期结束，账号按真实套餐算（10l：Free 账号的 Plan & usage 有一条说明）；
 * - `off`：正常收费，或开关被直接关掉（没有日期可说）。
 */
export type FreeBetaPhase = 'open' | 'ending' | 'ended' | 'off';

/**
 * 免费内测的状态与文案。**内测的话只在这里写一遍**：定价页横幅与问答（07d–07f）、Plan & usage（10j / 10k）、侧栏、
 * 控制台通知条都从这里取，改一处全改（设计稿 MainV2 的 `betaCopy()`，同样的理由）。
 * 文案在语言包 `plans.beta.*`（2026-12-07 i18n 第 1 期）；定价页是公开页、语言跟着地址走，所以各方法的 `intl` 由调用方给。
 *
 * 承诺的边界（2026-12-04 产品负责人「提前一个月告诉用户，结束后回落到 Free」「1 不发邮件 2 不给缓冲」）：
 * 说「至少提前一个月、在本页和账号里告诉你」，不说邮件；说结束后回到 Free，不说缓冲期；不写还没定的结束日期。
 */
export class FreeBeta {
  /**
   * @param on 此刻是否内测（`/auth/me` 的 `free_beta`）
   * @param endsAt 按日期结束的时刻（ISO），不限期或正常收费时为 null
   */
  constructor(
    readonly on: boolean,
    readonly endsAt: string | null,
  ) {}

  get phase(): FreeBetaPhase {
    if (this.on) return this.endsAt ? 'ending' : 'open';
    return this.endsAt ? 'ended' : 'off';
  }

  /** 结束日，如 `Feb 1, 2027`（按 UTC：结束时刻是 UTC 零点，按本地时区西半球的人会看到前一天）。没有日期时为空串。 */
  get endsText(): string {
    return this.endsOn();
  }

  /**
   * 结束日按某种语言写（定价页是公开页、语言跟着地址走，传这一页的 `intl.locale`；控制台经 {@link endsText} 跟界面语言）。
   * @param locale react-intl 的 locale；不给按界面语言
   */
  private endsOn(locale?: string): string {
    return this.endsAt ? DateFormat.calendarDay(this.endsAt.slice(0, 10), locale) : '';
  }

  /** 横幅标题（定价页 07d–07f；Plan & usage 10j 也用它）。 */
  title(intl: IntlShape): string {
    if (this.phase === 'ending') return intl.formatMessage({ id: 'plans.beta.title.ending' }, { brand: SiteConfig.NAME, date: this.endsOn(intl.locale) });
    return intl.formatMessage({ id: 'plans.beta.title.open' }, { brand: SiteConfig.NAME });
  }

  /** 横幅正文。 */
  body(intl: IntlShape): string {
    if (this.phase === 'ending') return intl.formatMessage({ id: 'plans.beta.body.ending' }, { free: FreeBeta.freeTerms(intl) });
    return intl.formatMessage({ id: 'plans.beta.body.open' });
  }

  /**
   * 定价页问答的第一条。**不进 FAQPage 结构化数据**：内测状态是浏览器里从 `/auth/me` 拿到后才知道的，
   * 预渲染与实时 SSR 的 HTML 里没有它，结构化数据只能与预渲染出来的问答一致。
   */
  faq(intl: IntlShape): FaqItem {
    const question = intl.formatMessage({ id: 'plans.beta.faq.question' }, { brand: SiteConfig.NAME });
    if (this.phase === 'ending') {
      return {
        question,
        answer: intl.formatMessage({ id: 'plans.beta.faq.answer.ending' }, { date: this.endsOn(intl.locale), free: FreeBeta.freeTerms(intl) }),
      };
    }
    return {
      question,
      answer: intl.formatMessage({ id: 'plans.beta.faq.answer.open' }, { brand: SiteConfig.NAME, free: FreeBeta.freeTerms(intl) }),
    };
  }

  /**
   * 通知期里「之后你在哪一档」的那半句（控制台通知条与 10k 横幅共用）。多数账号回到 Free；内测前就付过费的账号
   * 照它自己的套餐 —— 设计稿只画了 Free，对付费账号也说「回到 Free」是错话。
   * @param plan 账号真实的套餐（`/billing/subscription` 的 `plan`）；还没加载到时按 Free 说
   */
  static afterText(intl: IntlShape, plan: Plan | null): string {
    if (plan && plan.id !== 'free') return intl.formatMessage({ id: 'plans.beta.after.paid' }, { plan: plan.name });
    const free = PlanCatalog.free();
    return intl.formatMessage({ id: 'plans.beta.after.free' }, { pageviews: PlanCatalog.pageviewsText(intl, free), sites: free.sites });
  }

  /** 「Free (10,000 human pageviews a month, up to 2 sites)」：数字取套餐目录。 */
  static freeTerms(intl: IntlShape): string {
    const free = PlanCatalog.free();
    return intl.formatMessage({ id: 'plans.beta.freeTerms' }, { pageviews: PlanCatalog.pageviewsText(intl, free), sites: free.sites });
  }
}
