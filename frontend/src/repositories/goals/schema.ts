import { z } from 'zod';

/** 目标接口的形状（snake_case，与 `crates/uvmeter-server/src/modules/goal/domain.rs` 一一对应）。 */

export const GoalKindSchema = z.enum(['event', 'page']);
export type GoalKind = z.infer<typeof GoalKindSchema>;

export const GoalSchema = z.object({
  goal_id: z.string(),
  name: z.string(),
  kind: GoalKindSchema,
  /** 事件名，或路径通配（`*`）。 */
  pattern: z.string(),
  revenue: z.boolean(),
  currency: z.string().nullable(),
  created_at: z.string(),
});
export type Goal = z.infer<typeof GoalSchema>;

/** 新建（M4）。 */
export interface GoalInput {
  name: string;
  kind: GoalKind;
  pattern: string;
  revenue: boolean;
  currency: string | null;
}

/** 修改（M4 编辑）：没有 `kind`，类型建好就不能改。 */
export type GoalChanges = Omit<GoalInput, 'kind'>;

export const GoalDeletedSchema = z.object({ goal_id: z.string() });

export const GoalTileSchema = z.object({
  goal_id: z.string(),
  conversions: z.number(),
  converters: z.number(),
  previous_conversions: z.number(),
  revenue: z.number().nullable(),
  previous_revenue: z.number().nullable(),
});
export type GoalTile = z.infer<typeof GoalTileSchema>;

export const GoalDaySchema = z.object({
  date: z.string(),
  conversions: z.number(),
  converters: z.number(),
  visitors: z.number(),
  previous_date: z.string(),
  previous_conversions: z.number(),
});
export type GoalDay = z.infer<typeof GoalDaySchema>;

/** 15.3 一行；`value` 为 null = 没有（直接访问、没有活动名），不能点。 */
export const GoalBreakdownRowSchema = z.object({
  value: z.string().nullable(),
  visitors: z.number(),
  conversions: z.number(),
  converters: z.number(),
  revenue: z.number().nullable(),
});
export type GoalBreakdownRow = z.infer<typeof GoalBreakdownRowSchema>;

export const GoalDetailSchema = z.object({
  goal_id: z.string(),
  daily: z.array(GoalDaySchema),
  /** 15.3 这次按的维度（筛选的 key）。 */
  dimension: z.string(),
  breakdown: z.array(GoalBreakdownRowSchema),
  last_converted_at: z.string().nullable(),
  similar_pages: z.array(z.string()),
});
export type GoalDetail = z.infer<typeof GoalDetailSchema>;

export const NotCountedRowSchema = z.object({
  goal_id: z.string(),
  not_counted: z.number(),
  all_events: z.number(),
  top_reason: z.string().nullable(),
  top_network: z.object({ asn: z.number().nullable(), as_organization: z.string().nullable() }).nullable(),
});
export type NotCountedRow = z.infer<typeof NotCountedRowSchema>;

export const SeenEventSchema = z.object({ name: z.string(), count: z.number() });
export type SeenEvent = z.infer<typeof SeenEventSchema>;

export const SeenPageSchema = z.object({ path: z.string(), count: z.number() });
export type SeenPage = z.infer<typeof SeenPageSchema>;

export const GoalsReportSchema = z.object({
  goals: z.array(GoalSchema),
  visitors: z.number(),
  tiles: z.array(GoalTileSchema),
  selected: GoalDetailSchema.nullable(),
  not_counted: z.array(NotCountedRowSchema),
  seen_events: z.array(SeenEventSchema),
});
export type GoalsReport = z.infer<typeof GoalsReportSchema>;

/** 目标接口的业务码（后端 `GoalError`）。 */
export class GoalErrorCode {
  static readonly INVALID = 400;
  /** M4c：站内已有同名目标。 */
  static readonly NAME_TAKEN = 40041;
  static readonly NOT_FOUND = 40441;
}
