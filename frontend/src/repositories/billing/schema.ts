import { z } from 'zod';

/**
 * 计费接口的响应形状（snake_case，与 `crates/uvmeter-server/src/modules/billing/domain.rs` 一一对应）。
 * 只声明前端用到的字段（zod 会丢掉其余的）；内测开关与结束日不从这里读，统一走 `/auth/me`（`AuthStore.beta`）。
 */

/** 账号此刻生效的套餐（没有生效订阅就是免费档）。 */
export const PlanViewSchema = z.object({
  plan_code: z.enum(['free', 'starter', 'growth', 'business']),
  name: z.string(),
  pageviews: z.number(),
  sites: z.number(),
});

/** 当前订阅（含欠费、取消中）。Plan & usage 的套餐卡写「Renews …」「Cancelled · active until …」用。 */
export const SubscriptionViewSchema = z.object({
  interval: z.enum(['month', 'year']),
  status: z.enum(['active', 'past_due', 'canceling', 'ended']),
  current_period_end: z.string(),
  pending_change: z.object({ price_code: z.string(), effective_at: z.string().nullable() }).nullable(),
});
export type SubscriptionView = z.infer<typeof SubscriptionViewSchema>;

/** `GET /billing/subscription`。 */
export const BillingOverviewSchema = z.object({
  plan: PlanViewSchema,
  subscription: SubscriptionViewSchema.nullable(),
});
export type BillingOverview = z.infer<typeof BillingOverviewSchema>;

/** 某站点本月的真人 pageview。 */
export const SiteUsageSchema = z.object({
  site_id: z.string(),
  name: z.string(),
  pageviews: z.number(),
});
export type SiteUsage = z.infer<typeof SiteUsageSchema>;

/** 某月（`month` 是该月 1 日，UTC）的真人 pageview。 */
export const MonthUsageSchema = z.object({
  month: z.string(),
  pageviews: z.number(),
});
export type MonthUsage = z.infer<typeof MonthUsageSchema>;

/** `GET /billing/usage`：本月与最近 6 个月（旧的在前）。 */
export const UsageSchema = z.object({
  month: z.string(),
  pageviews: z.number(),
  excluded_pageviews: z.number(),
  sites: z.array(SiteUsageSchema),
  history: z.array(MonthUsageSchema),
});
export type Usage = z.infer<typeof UsageSchema>;
