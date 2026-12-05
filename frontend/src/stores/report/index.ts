import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { type ReportParams, ReportsRepository } from '@/repositories/reports/reports.repository';
import type { AudienceReport, PagesReport, QualityReport, SourcesReport } from '@/repositories/reports/schema';
import type { DashboardFailure } from '@/stores/dashboard';

/** 走 W3 页头的四个报表（11–14）。 */
export type ReportKind = 'pages' | 'sources' | 'audience' | 'quality';

/** 一次报表数据，带着它是哪个报表的（页面按 `kind` 取对应的区块）。 */
export type ReportData =
  | { kind: 'pages'; report: PagesReport }
  | { kind: 'sources'; report: SourcesReport }
  | { kind: 'audience'; report: AudienceReport }
  | { kind: 'quality'; report: QualityReport };

export type ReportStatus = 'loading' | 'ready' | 'error';

/**
 * 站点报表 11–14 的数据（页面级，有 `dispose`）。每个报表一个接口、一次回全部区块（系统设计 §6.2），
 * 所以这里只有一个请求、一个状态；「没有数据」与「筛选没匹配」由页面按 totals 与有没有筛选来分（11a / 11d）。
 * 与 `DashboardStore` 同一套失败分类（04c 的文案对报表同样适用）。
 */
@injectable()
export class ReportStore {
  status: ReportStatus = 'loading';
  failure: DashboardFailure | null = null;
  data: ReportData | null = null;
  /** 最近一次请求的条件，重试用。 */
  private last: { kind: ReportKind; siteId: string; params: ReportParams } | null = null;
  /** 防止旧请求晚到覆盖新结果（快速切报表 / 切筛选时）。 */
  private ticket = 0;

  constructor(
    @inject(ReportsRepository) private readonly repo: ReportsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<ReportStore, 'repo' | 'http' | 'ticket' | 'last' | 'fetch' | 'unwrap'>(
      this,
      { repo: false, http: false, ticket: false, last: false, fetch: false, unwrap: false },
      { autoBind: true },
    );
  }

  async load(kind: ReportKind, siteId: string, params: ReportParams): Promise<void> {
    const ticket = ++this.ticket;
    this.last = { kind, siteId, params };
    this.status = 'loading';
    this.failure = null;
    const result = await this.fetch(kind, siteId, params);
    if (ticket !== this.ticket) return;
    runInAction(() => {
      if (typeof result === 'number') {
        this.status = 'error';
        this.failure = result < 0 ? 'unreachable' : 'server';
        this.data = null;
        return;
      }
      this.data = result;
      this.status = 'ready';
    });
  }

  retry(): void {
    if (this.last) void this.load(this.last.kind, this.last.siteId, this.last.params);
  }

  dispose(): void {
    this.ticket++;
    this.last = null;
    this.status = 'loading';
    this.failure = null;
    this.data = null;
  }

  /** 按报表种类发请求：成功给 `ReportData`，失败给响应码（负数 = 传输层失败）。 */
  private async fetch(kind: ReportKind, siteId: string, params: ReportParams): Promise<ReportData | number> {
    switch (kind) {
      case 'pages':
        return this.unwrap(await this.repo.pages(siteId, params), (report) => ({ kind, report }));
      case 'sources':
        return this.unwrap(await this.repo.sources(siteId, params), (report) => ({ kind, report }));
      case 'audience':
        return this.unwrap(await this.repo.audience(siteId, params), (report) => ({ kind, report }));
      case 'quality':
        return this.unwrap(await this.repo.quality(siteId, params), (report) => ({ kind, report }));
    }
  }

  private unwrap<T>(response: HttpResponse<T>, wrap: (report: T) => ReportData): ReportData | number {
    return this.http.isOk(response) ? wrap(response.data) : response.code;
  }
}
