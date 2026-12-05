import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import {
  type AudienceReport,
  AudienceReportSchema,
  type LiveReport,
  LiveReportSchema,
  type PagesReport,
  PagesReportSchema,
  type QualityReport,
  QualityReportSchema,
  type SourcesReport,
  SourcesReportSchema,
} from '@/repositories/reports/schema';

/** 一次报表请求的条件：周期（天）与筛选（`维度:值`，线上按同名键重复：`filter=a:1&filter=b:2`）。 */
export interface ReportParams {
  days: number;
  filters: readonly string[];
}

/** 报表接口的路径：`/sites/{site_id}/reports/{kind}`。 */
class ReportsApi {
  static of(siteId: string, kind: 'pages' | 'sources' | 'audience' | 'quality' | 'live'): string {
    return `/sites/${siteId}/reports/${kind}`;
  }

  static params(params: ReportParams) {
    return { period_days: params.days, filter: params.filters };
  }
}

/** 站点报表接口调用层（11–14、W4）。 */
@injectable()
export class ReportsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  pages(siteId: string, params: ReportParams): Promise<HttpResponse<PagesReport>> {
    return this.http.get(ReportsApi.of(siteId, 'pages'), { params: ReportsApi.params(params), schema: PagesReportSchema });
  }

  sources(siteId: string, params: ReportParams): Promise<HttpResponse<SourcesReport>> {
    return this.http.get(ReportsApi.of(siteId, 'sources'), { params: ReportsApi.params(params), schema: SourcesReportSchema });
  }

  audience(siteId: string, params: ReportParams): Promise<HttpResponse<AudienceReport>> {
    return this.http.get(ReportsApi.of(siteId, 'audience'), { params: ReportsApi.params(params), schema: AudienceReportSchema });
  }

  quality(siteId: string, params: ReportParams): Promise<HttpResponse<QualityReport>> {
    return this.http.get(ReportsApi.of(siteId, 'quality'), { params: ReportsApi.params(params), schema: QualityReportSchema });
  }

  /** W4：不受周期与筛选影响，不带参数。 */
  live(siteId: string): Promise<HttpResponse<LiveReport>> {
    return this.http.get(ReportsApi.of(siteId, 'live'), { schema: LiveReportSchema });
  }
}
