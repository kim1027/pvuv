import { z } from 'zod';
import { BotPagesSchema, DailyPointSchema, ExclusionBreakdownSchema, QualityRowSchema } from '@/repositories/stats/schema';

/** 报表接口的响应形状（snake_case，与 `crates/uvmeter-server/src/modules/report/domain.rs` 一一对应）。 */

export const ReportTotalsSchema = z.object({
  visitors: z.number(),
  all_visitors: z.number(),
});
export type ReportTotals = z.infer<typeof ReportTotalsSchema>;

/** 按一个维度分组的一行；`value` 为 null = 不知道（Unknown，灰色、最后、不能点）。 */
export const DimensionRowSchema = z.object({
  value: z.string().nullable(),
  visitors: z.number(),
  all_visitors: z.number(),
});
export type DimensionRow = z.infer<typeof DimensionRowSchema>;

export const ChannelRowSchema = z.object({
  value: z.string(),
  visitors: z.number(),
  all_visitors: z.number(),
  previous_visitors: z.number(),
});
export type ChannelRow = z.infer<typeof ChannelRowSchema>;

export const PageStatRowSchema = z.object({
  path: z.string(),
  visitors: z.number(),
  pageviews: z.number(),
  avg_visible_ms: z.number().nullable(),
  entries: z.number(),
  bounces: z.number(),
  exits: z.number(),
});
export type PageStatRow = z.infer<typeof PageStatRowSchema>;

export const EntryPageRowSchema = z.object({ path: z.string(), entries: z.number(), bounces: z.number() });
export const ExitPageRowSchema = z.object({ path: z.string(), exits: z.number(), pageviews: z.number() });
export const OutboundRowSchema = z.object({
  url: z.string(),
  clicks: z.number(),
  visitors: z.number(),
  top_path: z.string().nullable(),
});

/** 11.1 All 的一行：页面的数 + 上一周期的真人访客（CHANGE；为 0 显示 New）。 */
export const AllPageRowSchema = PageStatRowSchema.extend({ previous_visitors: z.number() });
export type AllPageRow = z.infer<typeof AllPageRowSchema>;

/** 11.1 Growing / Declining 的一行；FROM SEARCH = search_visits ÷ visits。 */
export const PageChangeRowSchema = z.object({
  path: z.string(),
  visitors: z.number(),
  previous_visitors: z.number(),
  visits: z.number(),
  search_visits: z.number(),
});
export type PageChangeRow = z.infer<typeof PageChangeRowSchema>;

/** 11.1 New 的一行；`channel` / `referrer_host` = 这一页的访问里最多的来路（MOSTLY FROM）。 */
export const NewPageRowSchema = z.object({
  path: z.string(),
  visitors: z.number(),
  first_seen_at: z.string(),
  channel: z.string().nullable(),
  referrer_host: z.string().nullable(),
});
export type NewPageRow = z.infer<typeof NewPageRowSchema>;

/** 11.1 To improve 的一行；`high_bounce` / `short_visible` = 为什么上榜（后端 `PageInsights` 判好）。 */
export const ImprovePageRowSchema = z.object({
  path: z.string(),
  search_visits: z.number(),
  bounces: z.number(),
  avg_visible_ms: z.number().nullable(),
  high_bounce: z.boolean(),
  short_visible: z.boolean(),
});
export type ImprovePageRow = z.infer<typeof ImprovePageRowSchema>;

/** 全站的跳出与可见时长（To improve 的对照）。 */
export const SiteEngagementSchema = z.object({
  entries: z.number(),
  bounces: z.number(),
  avg_visible_ms: z.number().nullable(),
});
export type SiteEngagement = z.infer<typeof SiteEngagementSchema>;

/** 11.5 Sections 的一行：`section` 是 `/` + 路径第一段；`folder` = 下面有更深的页面（显示成 `/recipes/…`）。 */
export const SectionRowSchema = z.object({
  section: z.string(),
  visitors: z.number(),
  previous_visitors: z.number(),
  pages: z.number(),
  folder: z.boolean(),
});
export type SectionRow = z.infer<typeof SectionRowSchema>;

export const PagesReportSchema = z.object({
  totals: ReportTotalsSchema,
  pages_total: z.number(),
  all_pages: z.array(AllPageRowSchema),
  growing: z.array(PageChangeRowSchema),
  declining: z.array(PageChangeRowSchema),
  new_pages: z.array(NewPageRowSchema),
  to_improve: z.array(ImprovePageRowSchema),
  site: SiteEngagementSchema,
  /** false = 没有页面在本期或上期达到 20 个真人访客：Growing / Declining 画 11e。 */
  comparable: z.boolean(),
  /** false = 没有页面达到 30 次搜索访问：To improve 画 11e。 */
  search_comparable: z.boolean(),
  sections: z.array(SectionRowSchema),
  entry_pages: z.array(EntryPageRowSchema),
  exit_pages: z.array(ExitPageRowSchema),
  outbound_links: z.array(OutboundRowSchema),
});
export type PagesReport = z.infer<typeof PagesReportSchema>;

/** 本周期与上一周期的一对数（04 的磁贴）。 */
export const ComparedSchema = z.object({ current: z.number(), previous: z.number() });
export type Compared = z.infer<typeof ComparedSchema>;

export const MoverRowSchema = z.object({
  kind: z.enum(['page', 'source']),
  value: z.string(),
  visitors: z.number(),
  previous_visitors: z.number(),
});
export type MoverRow = z.infer<typeof MoverRowSchema>;

/**
 * 04 的对比数据（`GET reports/dashboard`，后端 `report::domain::DashboardReport`，2026-12-08 设计稿 04）。
 * `has_previous` = false 时不比（04f）；`conversions` 为 null = 还没有目标（04h）；`movers.comparable` = false 画 04i。
 */
export const DashboardReportSchema = z.object({
  has_previous: z.boolean(),
  visitors: ComparedSchema,
  from_search: ComparedSchema,
  from_ai: ComparedSchema,
  conversions: z.object({ goals: z.number(), converters: ComparedSchema }).nullable(),
  channels: z.array(ChannelRowSchema),
  search_pages: z.array(z.object({ path: z.string(), visits: z.number(), previous_visits: z.number() })),
  movers: z.object({
    comparable: z.boolean(),
    gaining: z.array(MoverRowSchema),
    losing: z.array(MoverRowSchema),
  }),
});
export type DashboardReport = z.infer<typeof DashboardReportSchema>;

export const PaidClickRowSchema = z.object({ value: z.string(), clicks: z.number(), human: z.number() });

export const SourcesReportSchema = z.object({
  totals: ReportTotalsSchema,
  channels: z.array(ChannelRowSchema),
  referrers: z.array(DimensionRowSchema),
  utm_campaigns: z.array(DimensionRowSchema),
  utm_sources: z.array(DimensionRowSchema),
  utm_mediums: z.array(DimensionRowSchema),
  paid_clicks: z.array(PaidClickRowSchema),
});
export type SourcesReport = z.infer<typeof SourcesReportSchema>;

export const AudienceReportSchema = z.object({
  totals: ReportTotalsSchema,
  countries: z.array(DimensionRowSchema),
  regions: z.array(DimensionRowSchema),
  cities: z.array(DimensionRowSchema),
  devices: z.array(DimensionRowSchema),
  browsers: z.array(DimensionRowSchema),
  systems: z.array(DimensionRowSchema),
  languages: z.array(DimensionRowSchema),
  screens: z.array(DimensionRowSchema),
});
export type AudienceReport = z.infer<typeof AudienceReportSchema>;

export const UnusualDayRowSchema = z.object({
  date: z.string(),
  not_human_share: z.number(),
  usual_share: z.number(),
  top_signal: z.string().nullable(),
  top_asn: z.number().nullable(),
  top_as_organization: z.string().nullable(),
});

export const HumanShareRowSchema = z.object({ value: z.string().nullable(), human: z.number(), not_human: z.number() });
export type HumanShareRow = z.infer<typeof HumanShareRowSchema>;

export const QualityReportSchema = z.object({
  verdicts: z.array(QualityRowSchema),
  /** 14.1 按天：与 04 的趋势同一形状（`DailyPointSchema`，含 `unusual`），只是带筛选。 */
  daily: z.array(DailyPointSchema),
  unusual_days: z.array(UnusualDayRowSchema),
  by_source: z.array(HumanShareRowSchema),
  by_page: z.array(HumanShareRowSchema),
  by_country: z.array(HumanShareRowSchema),
  breakdown: ExclusionBreakdownSchema,
  /** 14.4 Pages（2026-12-08）；请求带了 `crawler` 时只有这个爬虫的页面。 */
  bot_pages: BotPagesSchema,
});
export type QualityReport = z.infer<typeof QualityReportSchema>;

export const LiveRowSchema = z.object({ value: z.string(), visitors: z.number() });
export type LiveRow = z.infer<typeof LiveRowSchema>;

/** W4 Country 的一行（2026-12-08）：`value` 是国家代码，不知道国家时为 null（前端写 Unknown，照样列出）。 */
export const LiveCountryRowSchema = z.object({ value: z.string().nullable(), visitors: z.number() });
export type LiveCountryRow = z.infer<typeof LiveCountryRowSchema>;

/** W4 最近 30 分钟。`per_minute` 30 个数，最后一个是还没走完的这一分钟。 */
export const LiveReportSchema = z.object({
  human_visitors: z.number(),
  excluded_visitors: z.number(),
  per_minute: z.array(z.number()),
  pages: z.array(LiveRowSchema),
  channels: z.array(LiveRowSchema),
  countries: z.array(LiveCountryRowSchema),
  last_seen_at: z.string().nullable(),
});
export type LiveReport = z.infer<typeof LiveReportSchema>;

/** 17 的「Who counts」：一个浏览器（访客 cookie）· 一个登录用户（`identify()`）。 */
export const RetentionWhoSchema = z.enum(['visitors', 'users']);
export type RetentionWho = z.infer<typeof RetentionWhoSchema>;

/** 17.1 一行：那周（周一，UTC）首次来的人，之后第 1、2… 周回来的人（只到已经开始的周，越新的行越短）。 */
export const RetentionCohortSchema = z.object({ week: z.string(), size: z.number(), returned: z.array(z.number()) });
export type RetentionCohort = z.infer<typeof RetentionCohortSchema>;

export const RetentionSourceRowSchema = z.object({ channel: z.string(), size: z.number(), back: z.number() });
export type RetentionSourceRow = z.infer<typeof RetentionSourceRowSchema>;

export const RetentionCohortsSchema = z.object({
  rows: z.array(RetentionCohortSchema),
  /** 首访用 Safari / iOS 的人占多少（0–1）。 */
  safari_share: z.number().nullable(),
  /** 17.3：已过完第 4 周的同期群（`from`–`to` 是它们首访的日期）；还没有时为空。 */
  sources: z.object({ from: z.string(), to: z.string(), rows: z.array(RetentionSourceRowSchema) }).nullable(),
});
export type RetentionCohorts = z.infer<typeof RetentionCohortsSchema>;

export const RetentionDaySchema = z.object({ date: z.string(), new: z.number(), returning: z.number() });
export type RetentionDay = z.infer<typeof RetentionDaySchema>;

/** 17 整页。同期群固定最近 8 周、不受周期影响；按天跟周期。两块各自可能「计算中」。 */
export const RetentionReportSchema = z.object({
  who: RetentionWhoSchema,
  has_identify: z.boolean(),
  history_from: z.string().nullable(),
  /** 表格能填上第一行的那天（17b）。 */
  ready_on: z.string().nullable(),
  enough_history: z.boolean(),
  this_week: z.string(),
  cohorts_computing: z.boolean(),
  cohorts: RetentionCohortsSchema.nullable(),
  daily_computing: z.boolean(),
  daily: z.array(RetentionDaySchema),
});
export type RetentionReport = z.infer<typeof RetentionReportSchema>;
