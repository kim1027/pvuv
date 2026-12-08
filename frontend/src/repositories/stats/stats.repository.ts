import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { z } from 'zod';
import { BaseRepository } from '@/repositories/base.repository';
import {
  type DailyPoint,
  DailyPointSchema,
  type Overview,
  OverviewSchema,
  type QualityRow,
  QualityRowSchema,
} from '@/repositories/stats/schema';

/**
 * 看板接口的路径：`/sites/{site_id}/stats/{kind}`。
 * 2026-12-08 起 04 不再取 `pages` / `sources`（Top pages / Sources 换成了 Search landing pages / Channels，走 `reports/dashboard`），
 * 后端这两个接口同日删除。
 */
class StatsApi {
  static of(siteId: string, kind: 'overview' | 'daily' | 'quality'): string {
    return `/sites/${siteId}/stats/${kind}`;
  }
}

/** 看板接口调用层。查询参数统一 `period_days`（后端夹在 1–366）。 */
@injectable()
export class StatsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  overview(siteId: string, days: number): Promise<HttpResponse<Overview>> {
    return this.http.get(StatsApi.of(siteId, 'overview'), { params: { period_days: days }, schema: OverviewSchema });
  }

  daily(siteId: string, days: number): Promise<HttpResponse<DailyPoint[]>> {
    return this.http.get(StatsApi.of(siteId, 'daily'), { params: { period_days: days }, schema: z.array(DailyPointSchema) });
  }

  quality(siteId: string, days: number): Promise<HttpResponse<QualityRow[]>> {
    return this.http.get(StatsApi.of(siteId, 'quality'), { params: { period_days: days }, schema: z.array(QualityRowSchema) });
  }
}
