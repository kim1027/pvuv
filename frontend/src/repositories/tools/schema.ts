import { z } from 'zod';

/**
 * 工具页接口的响应形状（snake_case；契约 2026-12-07：`GET /api/tools/channel`，源站照 `uvmeter-core` 的 `ChannelClassifier` 判）。
 *
 * - `channel`：渠道的线上值（`Channel::as_str`：Paid / Email / Social / AI / Search / Referral / Direct）。写成 `z.string()` 不枚举：
 *   与报表一样，渠道取值由后端给、前端不列表（系统设计 §18 第 3 条），后端多一个渠道时旧前端照常显示；
 * - `medium_known`：utm_medium 空着、或在 core 认识的 medium 表里；
 * - `medium_suggestion`：不认识时最接近的一个已知 medium（编辑距离 ≤ 2，`emial` → `email`），没有就是 null。
 */
export const ChannelCheckSchema = z.object({
  channel: z.string(),
  medium_known: z.boolean(),
  medium_suggestion: z.string().nullable(),
});
export type ChannelCheck = z.infer<typeof ChannelCheckSchema>;
