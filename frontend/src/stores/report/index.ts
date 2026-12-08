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

/** 一次请求的全部条件（`crawler` 只对 14 有意义，别的报表恒 null）。 */
interface ReportRequest {
  kind: ReportKind;
  siteId: string;
  params: ReportParams;
  crawler: string | null;
}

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
  /** 最近一次请求的条件，重试用；也用来判断这次是不是「只换了 14.4 的爬虫」（静默重拉）。 */
  private last: ReportRequest | null = null;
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

  /**
   * 拉一个报表。
   * @param crawler 只有 14 用：14.4 Pages 的卡片内爬虫筛选（地址里的 `?crawler=`）。只换了它时**静默**重拉——别的卡片不变，
   *   不该闪回骨架（同 15 换页签：`GoalsStore.load` 的 `quiet`）；周期、筛选、报表一变照常回到加载态
   */
  async load(kind: ReportKind, siteId: string, params: ReportParams, crawler: string | null = null): Promise<void> {
    const ticket = ++this.ticket;
    const request: ReportRequest = { kind, siteId, params, crawler };
    const quiet = this.data !== null && this.status === 'ready' && ReportStore.onlyCrawlerChanged(this.last, request);
    this.last = request;
    if (!quiet) this.status = 'loading';
    this.failure = null;
    const result = await this.fetch(request);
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
    if (this.last) void this.load(this.last.kind, this.last.siteId, this.last.params, this.last.crawler);
  }

  dispose(): void {
    this.ticket++;
    this.last = null;
    this.status = 'loading';
    this.failure = null;
    this.data = null;
  }

  /** 两次请求只差 14.4 的爬虫（同一报表、站点、周期、筛选）。 */
  private static onlyCrawlerChanged(previous: ReportRequest | null, next: ReportRequest): boolean {
    if (!previous || previous.crawler === next.crawler) return false;
    return (
      previous.kind === next.kind &&
      previous.siteId === next.siteId &&
      previous.params.days === next.params.days &&
      previous.params.filters.join('\n') === next.params.filters.join('\n')
    );
  }

  /** 按报表种类发请求：成功给 `ReportData`，失败给响应码（负数 = 传输层失败）。 */
  private async fetch({ kind, siteId, params, crawler }: ReportRequest): Promise<ReportData | number> {
    switch (kind) {
      case 'pages':
        return this.unwrap(await this.repo.pages(siteId, params), (report) => ({ kind, report }));
      case 'sources':
        return this.unwrap(await this.repo.sources(siteId, params), (report) => ({ kind, report }));
      case 'audience':
        return this.unwrap(await this.repo.audience(siteId, params), (report) => ({ kind, report }));
      case 'quality':
        return this.unwrap(await this.repo.quality(siteId, params, crawler), (report) => ({ kind, report }));
    }
  }

  private unwrap<T>(response: HttpResponse<T>, wrap: (report: T) => ReportData): ReportData | number {
    return this.http.isOk(response) ? wrap(response.data) : response.code;
  }
}
