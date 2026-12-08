import type { IntlShape } from 'react-intl';
import { FreeBeta } from '@/core/billing/free-beta';
import { type Plan, PlanCatalog } from '@/core/billing/plan-catalog';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import type { SubscriptionView } from '@/repositories/billing/schema';

/** Plan & usage 顶部说明条的内容：`brand` 紫（10j 内测中）/ `info` 蓝（10k 通知期、10l 内测已结束）。 */
export interface BillingBanner {
  tone: 'brand' | 'info';
  title: string;
  body: string;
  /** 有就是本屏唯一的主按钮（10l「Choose a plan」去定价页）。 */
  cta?: string;
}

/** CURRENT PLAN 卡的四行字。 */
export interface BillingPlanCard {
  name: string;
  price: string;
  status: string;
  limits: string;
}

/**
 * Plan & usage 的文案（设计稿 MainV2 `billingVals()` / `betaBillingVals()`，2026-12-04 产品负责人「先做 2，出稿」→
 * 「1. 保留 2 提前一个月告诉用户，结束后回落到 Free」→「1 不发邮件 2 不给缓冲，确认，开始写代码」）。
 * 字在语言包 `billing.*`（2026-12-07 i18n 第 1 期）；控制台的语言跟界面走，`intl` 由组件的 `useIntl()` 传进来。
 *
 * 内测时整页只报数、不卖东西：没有进度条（没有上限可比）、没有状态色（什么都没超）、没有主按钮（无事可做）。
 */
export class BillingContent {
  /**
   * 顶部说明条：哪一条由内测阶段决定。用量相关的 10a / 10b 提醒条（80% / 超额）随付费界面与 Phase 4 一起加：那时才有邮件与暂停这些事实可说。
   * @param intl 当前界面语言
   * @param beta 内测状态
   * @param plan 账号真实的套餐
   * @param used 本月真人 pageview
   */
  static banner(intl: IntlShape, beta: FreeBeta, plan: Plan, used: number): BillingBanner | null {
    switch (beta.phase) {
      case 'open':
        // 与定价页横幅同一份文案（FreeBeta），两处不会各说各的
        return { tone: 'brand', title: beta.title(intl), body: beta.body(intl) };
      case 'ending':
        return {
          tone: 'info',
          title: intl.formatMessage({ id: 'billing.banner.ending.title' }, { date: beta.endsText }),
          body: BillingContent.endingBody(intl, beta, plan, used),
        };
      case 'ended':
        // 设计稿 10l 只对回到 Free 的账号说；内测前就付过费的账号照常是它的套餐，没有可说的
        if (plan.id !== 'free') return null;
        return {
          tone: 'info',
          title: intl.formatMessage({ id: 'billing.banner.ended.title' }, { date: beta.endsText }),
          body: intl.formatMessage({ id: 'billing.banner.ended.body' }, { pageviews: PlanCatalog.pageviewsText(intl, plan), sites: plan.sites }),
          cta: intl.formatMessage({ id: 'billing.banner.ended.cta' }),
        };
      default:
        return null;
    }
  }

  /**
   * 10k 说明条的正文：按本月用量有没有话要说（{@link atThisRate}），分成两条消息，不靠拼空格接句子（中文句间没有空格）。
   * @param intl 当前界面语言
   * @param beta 内测状态
   * @param plan 账号真实的套餐
   * @param used 本月真人 pageview
   */
  private static endingBody(intl: IntlShape, beta: FreeBeta, plan: Plan, used: number): string {
    const values = { after: FreeBeta.afterText(intl, plan), date: beta.endsText };
    const rate = BillingContent.atThisRate(intl, plan, used);
    if (!rate) return intl.formatMessage({ id: 'billing.banner.ending.body' }, values);
    return intl.formatMessage({ id: 'billing.banner.ending.bodyWithRate' }, { ...values, rate });
  }

  /**
   * 10k：按本月用量，回到 Free 后会怎样（产品负责人「不给缓冲」，所以提前说清楚）。用量在 Free 以内、或账号本来就是付费档时不说（空串）。
   * @param intl 当前界面语言
   * @param plan 账号真实的套餐
   * @param used 本月真人 pageview
   */
  static atThisRate(intl: IntlShape, plan: Plan, used: number): string {
    if (plan.id !== 'free') return '';
    const cap = plan.pageviews * PlanCatalog.CAP_MULTIPLE;
    const values = { used: NumberFormat.int(used), cap: NumberFormat.int(cap) };
    if (used > cap) {
      const fit = PlanCatalog.fitting(used);
      return intl.formatMessage({ id: 'billing.rate.overCap' }, { ...values, plan: fit.name, price: PlanCatalog.usd(intl, fit.monthUsd) });
    }
    if (used > plan.pageviews) return intl.formatMessage({ id: 'billing.rate.overFree' }, values);
    return '';
  }

  /**
   * 套餐卡：名字、价签、状态一行、量。内测时是「Free beta · $0 · 不限量」。
   * @param intl 当前界面语言
   * @param beta 内测状态
   * @param plan 账号真实的套餐
   * @param subscription 当前订阅（没有付费订阅时为 null）
   */
  static planCard(intl: IntlShape, beta: FreeBeta, plan: Plan, subscription: SubscriptionView | null): BillingPlanCard {
    const zero = PlanCatalog.usd(intl, 0);
    if (beta.on) {
      return {
        name: intl.formatMessage({ id: 'billing.plan.betaName' }),
        price: zero,
        status:
          beta.phase === 'ending'
            ? intl.formatMessage({ id: 'billing.plan.betaEnding' }, { date: beta.endsText })
            : intl.formatMessage({ id: 'billing.plan.betaOpen' }),
        limits: intl.formatMessage({ id: 'billing.plan.betaLimits' }),
      };
    }
    const limits = BillingContent.limits(intl, plan);
    if (plan.id === 'free' || subscription === null) {
      return { name: plan.name, price: zero, status: intl.formatMessage({ id: 'billing.plan.freeStatus' }), limits };
    }
    const yearly = subscription.interval === 'year';
    return {
      name: plan.name,
      price: yearly
        ? intl.formatMessage({ id: 'billing.plan.perYear' }, { price: PlanCatalog.usd(intl, plan.yearUsd) })
        : intl.formatMessage({ id: 'billing.plan.perMonth' }, { price: PlanCatalog.usd(intl, plan.monthUsd) }),
      status: BillingContent.subscriptionStatus(intl, subscription),
      limits,
    };
  }

  /**
   * 「10,000 human pageviews a month · up to 2 sites」：套餐卡与 After the beta 的每一档共用。
   * 额度用 `PlanCatalog.pageviewsText`（2026-12-07 i18n 第 3 期，原来是 `NumberFormat.int`）：英文同样是 `10,000`，中文写「1万」，
   * 与定价页和这一页说明条里的 `plans.beta.after.free` 同一种写法（译名表「数字与价格的写法」）。
   * @param intl 当前界面语言
   * @param plan 套餐
   */
  static limits(intl: IntlShape, plan: Plan): string {
    return intl.formatMessage({ id: 'billing.plan.limits' }, { pageviews: PlanCatalog.pageviewsText(intl, plan), sites: plan.sites });
  }

  /**
   * 付费订阅的状态一行（设计稿 10d–10g）。
   * @param intl 当前界面语言
   * @param subscription 当前订阅
   */
  private static subscriptionStatus(intl: IntlShape, subscription: SubscriptionView): string {
    const end = DateFormat.calendarDay(subscription.current_period_end.slice(0, 10));
    if (subscription.status === 'canceling') return intl.formatMessage({ id: 'billing.subscription.canceling' }, { date: end });
    if (subscription.status === 'past_due') return intl.formatMessage({ id: 'billing.subscription.pastDue' });
    if (subscription.pending_change) {
      const next = PlanCatalog.fromPriceCode(subscription.pending_change.price_code).name;
      return intl.formatMessage({ id: 'billing.subscription.moves' }, { plan: next, date: end });
    }
    return intl.formatMessage({ id: 'billing.subscription.renews' }, { date: end });
  }
}
