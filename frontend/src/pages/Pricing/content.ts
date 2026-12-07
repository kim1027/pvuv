import type { IntlShape } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { SiteConfig } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';

/**
 * 定价页的文案数据（设计稿 07 Pricing）。计费问答**只在这里**（首页 FAQ 一条都没有），同时画在页面上、写进 FAQPage。
 * 每条规则都是 2026-12-03 产品负责人定的：只算 clean · 80% / 100% 发邮件 · 200% 暂停到下月 1 日、升级 1 分钟内恢复 ·
 * 连续两个月超额请升级 · 扣款失败邮件 + Waffo 重试、仍失败回免费档 · 取消与降级当期结束生效。
 * 字在语言包 `pricing.*`（2026-12-07 i18n 第 1 期）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage('/pricing')`，两处同一份。
 */
export class PricingContent {
  /**
   * 「Every plan includes」：所有档位功能一样，只差量与站点数（按功能分档就得藏起机器人数据，那是产品的核心）。
   * 2026-12-07 去掉了「Ad guard for AdSense · Soon」一行（用户「AdSense 先不提，等我们把功能上了」，设计稿 07 同日）：
   * 功能上线时再加回来、不带 SOON。这里只剩已上线的，所以不再有 `soon` 标记。
   */
  private static readonly INCLUDE_KEYS: readonly string[] = ['verdict', 'crawlers', 'reports', 'events', 'privacy'];

  /** 「How usage is counted」的五条。 */
  private static readonly COUNTING_KEYS: readonly string[] = ['clean', 'emails', 'cap', 'overTwice', 'changes'];

  /** 计费问答的各条（语言包 `pricing.faq.<key>.question / .answer`）。 */
  private static readonly FAQ_KEYS: readonly string[] = ['pageview', 'bots', 'over', 'failed', 'cancel', 'payment', 'refunds'];

  /** 句中会用到的数：暂停线（`CAP_MULTIPLE` 倍，写成百分数）与支持邮箱。 */
  private static values() {
    return { cap: PlanCatalog.CAP_MULTIPLE * 100, email: SiteConfig.SUPPORT_EMAIL };
  }

  static includes(intl: IntlShape): string[] {
    return PricingContent.INCLUDE_KEYS.map((key) => intl.formatMessage({ id: `pricing.includes.${key}` }));
  }

  static counting(intl: IntlShape): string[] {
    return PricingContent.COUNTING_KEYS.map((key) => intl.formatMessage({ id: `pricing.counting.${key}` }, PricingContent.values()));
  }

  /**
   * @param intl 这一页的 react-intl 实例
   * @returns 计费问答（页面与 FAQPage 结构化数据共用）
   */
  static faq(intl: IntlShape): FaqItem[] {
    const values = PricingContent.values();
    return PricingContent.FAQ_KEYS.map((key) => ({
      question: intl.formatMessage({ id: `pricing.faq.${key}.question` }),
      answer: intl.formatMessage({ id: `pricing.faq.${key}.answer` }, values),
    }));
  }
}
