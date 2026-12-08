import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import {
  type AudienceReport,
  AudienceReportSchema,
  type DashboardReport,
  DashboardReportSchema,
  type LiveReport,
  LiveReportSchema,
  type PagesReport,
  PagesReportSchema,
  type QualityReport,
  QualityReportSchema,
  type RetentionReport,
  RetentionReportSchema,
  type RetentionWho,
  type SourcesReport,
  SourcesReportSchema,
} from '@/repositories/reports/schema';

/** 一次报表请求的条件：周期（天）与筛选（`维度:值`，线上按同名键重复：`filter=a:1&filter=b:2`）。 */
export interface ReportParams {
  days: number;
  filters: readonly string[];
}

/** 17 的请求条件：报表的周期与筛选 + 按访客还是按登录用户算。 */
export interface RetentionParams extends ReportParams {
  who: RetentionWho;
}

/** 报表接口的路径：`/sites/{site_id}/reports/{kind}`。 */
class ReportsApi {
  static of(siteId: string, kind: 'dashboard' | 'pages' | 'sources' | 'audience' | 'quality' | 'live' | 'retention'): string {
    return `/sites/${siteId}/reports/${kind}`;
  }

  static params(params: ReportParams) {
    return { period_days: params.days, filter: params.filters };
  }
}

/** 站点报表接口调用层（11–14、W4、17）。 */
@injectable()
export class ReportsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  /** 04 的对比数据（磁贴、渠道、搜索落地页、What changed）。04 不带筛选，只传周期。 */
  dashboard(siteId: string, days: number): Promise<HttpResponse<DashboardReport>> {
    return this.http.get(ReportsApi.of(siteId, 'dashboard'), { params: { period_days: days }, schema: DashboardReportSchema });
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

  /**
   * 14 Traffic quality。
   * @param crawler 14.4 Pages 的卡片内爬虫筛选（名录里的名字）；null = 不筛。只作用于 `bot_pages`，不是 W3 筛选
   */
  quality(siteId: string, params: ReportParams, crawler: string | null): Promise<HttpResponse<QualityReport>> {
    return this.http.get(ReportsApi.of(siteId, 'quality'), {
      params: { ...ReportsApi.params(params), crawler: crawler ?? undefined },
      schema: QualityReportSchema,
    });
  }

  /** W4：不受周期与筛选影响，不带参数。 */
  live(siteId: string): Promise<HttpResponse<LiveReport>> {
    return this.http.get(ReportsApi.of(siteId, 'live'), { schema: LiveReportSchema });
  }

  /** 17 Retention。 */
  retention(siteId: string, params: RetentionParams): Promise<HttpResponse<RetentionReport>> {
    return this.http.get(ReportsApi.of(siteId, 'retention'), {
      params: { ...ReportsApi.params(params), who: params.who },
      schema: RetentionReportSchema,
    });
  }
}
