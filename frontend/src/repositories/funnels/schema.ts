import { z } from 'zod';
import { GoalKindSchema } from '@/repositories/goals/schema';

/** 漏斗接口的形状（snake_case，与 `crates/uvmeter-server/src/modules/funnel/domain.rs` 一一对应）。 */

/** 每一步都在同一次访问里 · 第 1 步之后 7 天内（同一浏览器，任何访问）。 */
export const FunnelWithinSchema = z.enum(['visit', '7d']);
export type FunnelWithin = z.infer<typeof FunnelWithinSchema>;

/** 一步：与目标同两种（页面路径通配 / 事件名），所以目标的规则可以直接当步骤。 */
export const FunnelStepSchema = z.object({ kind: GoalKindSchema, pattern: z.string() });
export type FunnelStep = z.infer<typeof FunnelStepSchema>;

export const FunnelSchema = z.object({
  funnel_id: z.string(),
  name: z.string(),
  within: FunnelWithinSchema,
  steps: z.array(FunnelStepSchema),
  created_at: z.string(),
});
export type Funnel = z.infer<typeof FunnelSchema>;

/** 新建 / 修改（M5）都是整份：步骤是一串，部分修改没有意义。 */
export interface FunnelInput {
  name: string;
  within: FunnelWithin;
  steps: FunnelStep[];
}

export const FunnelDeletedSchema = z.object({ funnel_id: z.string() });

/** M5 预览：近 7 天每一步的真人访客。 */
export const FunnelPreviewSchema = z.object({ steps: z.array(z.number()) });
export type FunnelPreview = z.infer<typeof FunnelPreviewSchema>;

/** 16.1 一格；还在算（16c）时数字为 null。 */
export const FunnelTileSchema = z.object({
  funnel_id: z.string(),
  computing: z.boolean(),
  entered: z.number().nullable(),
  finished: z.number().nullable(),
  previous_entered: z.number().nullable(),
  previous_finished: z.number().nullable(),
});
export type FunnelTile = z.infer<typeof FunnelTileSchema>;

/** 16.2 一步：真人访客 + 从上一步过来的中位秒数（第 1 步、没人到的步为 null）。 */
export const FunnelStepStatSchema = z.object({ visitors: z.number(), median_seconds: z.number().nullable() });
export type FunnelStepStat = z.infer<typeof FunnelStepStatSchema>;

/** 16.3 一行：第 1 步所在访问上的一个值、每一步的真人访客；`value` 为 null = 访问上没有这个值，不能点。 */
export const FunnelGroupRowSchema = z.object({ value: z.string().nullable(), steps: z.array(z.number()) });
export type FunnelGroupRow = z.infer<typeof FunnelGroupRowSchema>;

export const FunnelDetailSchema = z.object({
  funnel_id: z.string(),
  computing: z.boolean(),
  steps: z.array(FunnelStepStatSchema),
  not_counted: z.object({ started: z.number(), finished: z.number() }).nullable(),
  /** 16.3 这次按的维度（筛选的 key）。 */
  dimension: z.string(),
  breakdown_computing: z.boolean(),
  breakdown: z.array(FunnelGroupRowSchema),
  similar_pages: z.array(z.string()),
});
export type FunnelDetail = z.infer<typeof FunnelDetailSchema>;

/** 16a 起步漏斗：原样拿去新建。 */
export const FunnelStarterSchema = z.object({
  name: z.string(),
  goal_name: z.string().nullable(),
  within: FunnelWithinSchema,
  steps: z.array(FunnelStepSchema),
});
export type FunnelStarter = z.infer<typeof FunnelStarterSchema>;

export const FunnelsReportSchema = z.object({
  funnels: z.array(FunnelSchema),
  /** 磁贴「vs …」比的那一段（`YYYY-MM-DD`，含两端）。 */
  previous_from: z.string(),
  previous_to: z.string(),
  tiles: z.array(FunnelTileSchema),
  selected: FunnelDetailSchema.nullable(),
  starter: FunnelStarterSchema.nullable(),
});
export type FunnelsReport = z.infer<typeof FunnelsReportSchema>;

/** 漏斗接口的业务码（后端 `FunnelError`）。 */
export class FunnelErrorCode {
  static readonly INVALID = 400;
  /** M5：站内已有同名漏斗。 */
  static readonly NAME_TAKEN = 40042;
  static readonly NOT_FOUND = 40442;
}
