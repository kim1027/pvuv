import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import {
  type Funnel,
  FunnelDeletedSchema,
  type FunnelInput,
  type FunnelPreview,
  FunnelPreviewSchema,
  FunnelSchema,
  type FunnelsReport,
  FunnelsReportSchema,
  type FunnelStep,
  type FunnelWithin,
} from '@/repositories/funnels/schema';
import type { ReportParams } from '@/repositories/reports/reports.repository';

/** 16.3 按什么分（与后端 `FunnelBy` 同值）。 */
export type FunnelBy = 'channel' | 'device' | 'country';

/** 16 整页的请求条件：报表的周期与筛选 + 选中的漏斗与 16.3 的页签。 */
export interface FunnelsReportParams extends ReportParams {
  funnelId?: string;
  by: FunnelBy;
}

/** 漏斗接口的路径（都在站点下）。 */
class FunnelsApi {
  static list(siteId: string): string {
    return `/sites/${siteId}/funnels`;
  }

  static one(siteId: string, funnelId: string): string {
    return `/sites/${siteId}/funnels/${funnelId}`;
  }

  static preview(siteId: string): string {
    return `/sites/${siteId}/funnels/preview`;
  }

  static report(siteId: string): string {
    return `/sites/${siteId}/reports/funnels`;
  }
}

/** 漏斗接口调用层（16 Funnels、M5）。 */
@injectable()
export class FunnelsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  create(siteId: string, input: FunnelInput): Promise<HttpResponse<Funnel>> {
    return this.http.post(FunnelsApi.list(siteId), input, { schema: FunnelSchema });
  }

  update(siteId: string, funnelId: string, input: FunnelInput): Promise<HttpResponse<Funnel>> {
    return this.http.patch(FunnelsApi.one(siteId, funnelId), input, { schema: FunnelSchema });
  }

  remove(siteId: string, funnelId: string) {
    return this.http.delete(FunnelsApi.one(siteId, funnelId), { schema: FunnelDeletedSchema });
  }

  /** M5 的预览：近 7 天（后端定）。步骤少于 2 个填了的回 400，调用方先挡掉。 */
  preview(siteId: string, within: FunnelWithin, steps: FunnelStep[]): Promise<HttpResponse<FunnelPreview>> {
    return this.http.post(FunnelsApi.preview(siteId), { within, steps }, { schema: FunnelPreviewSchema });
  }

  report(siteId: string, params: FunnelsReportParams): Promise<HttpResponse<FunnelsReport>> {
    return this.http.get(FunnelsApi.report(siteId), {
      params: { period_days: params.days, filter: params.filters, funnel_id: params.funnelId, by: params.by },
      schema: FunnelsReportSchema,
    });
  }
}
