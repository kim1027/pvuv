import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import {
  type Goal,
  type GoalChanges,
  GoalDeletedSchema,
  type GoalInput,
  GoalSchema,
  type GoalsReport,
  GoalsReportSchema,
  type SeenEvent,
  SeenEventSchema,
  type SeenPage,
  SeenPageSchema,
} from '@/repositories/goals/schema';
import type { ReportParams } from '@/repositories/reports/reports.repository';

/** 15.3 按什么分、转化算给哪次访问（与后端 `GoalBy` / `GoalCredit` 同值）。 */
export type GoalBy = 'channel' | 'source' | 'campaign' | 'landing_page';
export type GoalCredit = 'visit' | 'first';

/** 15 整页的请求条件：报表的周期与筛选 + 选中的目标与 15.3 的两组页签。 */
export interface GoalsReportParams extends ReportParams {
  goalId?: string;
  by: GoalBy;
  credit: GoalCredit;
}

/** 目标接口的路径（都在站点下）。 */
class GoalsApi {
  static list(siteId: string): string {
    return `/sites/${siteId}/goals`;
  }

  static one(siteId: string, goalId: string): string {
    return `/sites/${siteId}/goals/${goalId}`;
  }

  static report(siteId: string): string {
    return `/sites/${siteId}/reports/goals`;
  }

  static seenEvents(siteId: string): string {
    return `/sites/${siteId}/events/seen`;
  }

  static seenPages(siteId: string): string {
    return `/sites/${siteId}/pages/seen`;
  }
}

/** 目标接口调用层（15 Goals、M4）。 */
@injectable()
export class GoalsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  create(siteId: string, input: GoalInput): Promise<HttpResponse<Goal>> {
    return this.http.post(GoalsApi.list(siteId), input, { schema: GoalSchema });
  }

  update(siteId: string, goalId: string, changes: GoalChanges): Promise<HttpResponse<Goal>> {
    return this.http.patch(GoalsApi.one(siteId, goalId), changes, { schema: GoalSchema });
  }

  remove(siteId: string, goalId: string) {
    return this.http.delete(GoalsApi.one(siteId, goalId), { schema: GoalDeletedSchema });
  }

  report(siteId: string, params: GoalsReportParams): Promise<HttpResponse<GoalsReport>> {
    return this.http.get(GoalsApi.report(siteId), {
      params: { period_days: params.days, filter: params.filters, goal_id: params.goalId, by: params.by, credit: params.credit },
      schema: GoalsReportSchema,
    });
  }

  /** M4 的事件列表：后端默认近 7 天。 */
  seenEvents(siteId: string): Promise<HttpResponse<SeenEvent[]>> {
    return this.http.get(GoalsApi.seenEvents(siteId), { schema: SeenEventSchema.array() });
  }

  /** M4a：近 7 天匹配这个通配的页面。 */
  seenPages(siteId: string, pattern: string): Promise<HttpResponse<SeenPage[]>> {
    return this.http.get(GoalsApi.seenPages(siteId), { params: { pattern }, schema: SeenPageSchema.array() });
  }
}
