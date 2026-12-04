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

/**
 * Plan & usage 的文案（设计稿 MainV2 `billingVals()` / `betaBillingVals()`，2026-12-04 产品负责人「先做 2，出稿」→
 * 「1. 保留 2 提前一个月告诉用户，结束后回落到 Free」→「1 不发邮件 2 不给缓冲，确认，开始写代码」）。
 *
 * 内测时整页只报数、不卖东西：没有进度条（没有上限可比）、没有状态色（什么都没超）、没有主按钮（无事可做）。
 */
export class BillingContent {
  static readonly SUBTITLE = 'Only human pageviews count. Suspect visits, bots and crawlers are never billed.';

  /**
   * 顶部说明条：哪一条由内测阶段决定。用量相关的 10a / 10b 提醒条（80% / 超额）随付费界面与 Phase 4 一起加：那时才有邮件与暂停这些事实可说。
   * @param beta 内测状态
   * @param plan 账号真实的套餐
   * @param used 本月真人 pageview
   */
  static banner(beta: FreeBeta, plan: Plan, used: number): BillingBanner | null {
    switch (beta.phase) {
      case 'open':
        // 与定价页横幅同一份文案（FreeBeta），两处不会各说各的
        return { tone: 'brand', title: beta.title, body: beta.body };
      case 'ending':
        return {
          tone: 'info',
          title: `The free beta ends on ${beta.endsText}`,
          body: `From then ${FreeBeta.afterText(plan)}. Sites you already have keep collecting.${BillingContent.atThisRate(plan, used)} Paid plans can be chosen from ${beta.endsText}.`,
        };
      case 'ended':
        // 设计稿 10l 只对回到 Free 的账号说；内测前就付过费的账号照常是它的套餐，没有可说的
        if (plan.id !== 'free') return null;
        return {
          tone: 'info',
          title: `The free beta ended on ${beta.endsText} — you’re on Free now`,
          body: `Free is ${NumberFormat.int(plan.pageviews)} human pageviews a month and up to ${plan.sites} sites. Your sites and data are all still here, and sites you already have keep collecting. Choose a plan whenever you like.`,
          cta: 'Choose a plan',
        };
      default:
        return null;
    }
  }

  /**
   * 10k：按本月用量，回到 Free 后会怎样（产品负责人「不给缓冲」，所以提前说清楚）。用量在 Free 以内、或账号本来就是付费档时不说。
   * @param plan 账号真实的套餐
   * @param used 本月真人 pageview
   */
  static atThisRate(plan: Plan, used: number): string {
    if (plan.id !== 'free') return '';
    const cap = plan.pageviews * PlanCatalog.CAP_MULTIPLE;
    const usedText = NumberFormat.int(used);
    if (used > cap) {
      const fit = PlanCatalog.fitting(used);
      return ` At this month’s ${usedText} human pageviews, Free would pause collection partway through a month (at ${NumberFormat.int(cap)}); ${fit.name} ($${fit.monthUsd} a month) covers it.`;
    }
    if (used > plan.pageviews) {
      return ` At this month’s ${usedText} human pageviews you’d be over Free; recording continues up to ${NumberFormat.int(cap)}.`;
    }
    return '';
  }

  /** 套餐卡：名字、价签、状态一行、量。内测时是「Free beta · $0 · 不限量」。 */
  static planCard(
    beta: FreeBeta,
    plan: Plan,
    subscription: SubscriptionView | null,
  ): { name: string; price: string; status: string; limits: string } {
    if (beta.on) {
      return {
        name: 'Free beta',
        price: '$0',
        status: beta.phase === 'ending' ? `Ends ${beta.endsText}, then Free. No card on file.` : 'No card on file. Nothing to pay during the beta.',
        limits: 'No pageview limit · no site limit',
      };
    }
    const paid = plan.id !== 'free' && subscription !== null;
    const yearly = subscription?.interval === 'year';
    return {
      name: plan.name,
      price: paid ? (yearly ? `$${plan.yearUsd} a year` : `$${plan.monthUsd} a month`) : '$0',
      status: paid ? BillingContent.subscriptionStatus(subscription) : 'Free forever. No card on file.',
      limits: `${NumberFormat.int(plan.pageviews)} human pageviews a month · up to ${plan.sites} sites`,
    };
  }

  /**
   * 付费订阅的状态一行（设计稿 10d–10g）。
   * @param subscription 当前订阅
   */
  private static subscriptionStatus(subscription: SubscriptionView): string {
    const end = DateFormat.calendarDay(subscription.current_period_end.slice(0, 10));
    if (subscription.status === 'canceling') return `Cancelled · active until ${end}, then Free`;
    if (subscription.status === 'past_due') return 'Payment failed · Waffo is retrying';
    if (subscription.pending_change) {
      return `Moves to ${PlanCatalog.fromPriceCode(subscription.pending_change.price_code).name} on ${end}`;
    }
    return `Renews ${end}`;
  }
}
