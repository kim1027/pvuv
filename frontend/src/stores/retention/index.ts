import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { ComputingPoller } from '@/core/report/computing-poller';
import { ReportsRepository, type RetentionParams } from '@/repositories/reports/reports.repository';
import type { RetentionReport } from '@/repositories/reports/schema';
import type { DashboardFailure } from '@/stores/dashboard';

export type RetentionStatus = 'loading' | 'ready' | 'error';

/**
 * 17 Retention 的整页数据（页面级，有 `dispose`）。一个接口回齐同期群（17.1、17.3）与按天（17.2）。
 *
 * 两块都走后端的慢报表缓存：算不完回 `computing`，这里只要还有一块在算就每 3 秒静默重拉（`ComputingPoller`，与 16 共用）；
 * 失败分类与 `ReportStore` 同一套（17d）。
 */
@injectable()
export class RetentionStore {
  status: RetentionStatus = 'loading';
  failure: DashboardFailure | null = null;
  data: RetentionReport | null = null;
  private last: { siteId: string; params: RetentionParams } | null = null;
  /** 防止旧请求晚到覆盖新结果（快速切 Who / 周期时）。 */
  private ticket = 0;
  private readonly poller = new ComputingPoller();

  constructor(
    @inject(ReportsRepository) private readonly repo: ReportsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<RetentionStore, 'repo' | 'http' | 'ticket' | 'last' | 'poller'>(
      this,
      { repo: false, http: false, ticket: false, last: false, poller: false },
      { autoBind: true },
    );
  }

  get computing(): boolean {
    return !!this.data && (this.data.cohorts_computing || this.data.daily_computing);
  }

  /**
   * 拉整页。
   * @param quiet 已有数据时不回到加载态（切 Who / 周期 / 筛选、计算中轮询）：两块里没变的那块会原样回来，整页闪成骨架没有必要
   */
  async load(siteId: string, params: RetentionParams, quiet = false): Promise<void> {
    const ticket = ++this.ticket;
    this.poller.stop();
    this.last = { siteId, params };
    if (!quiet || !this.data) {
      this.status = 'loading';
      this.data = null;
    }
    this.failure = null;
    const res = await this.repo.retention(siteId, params);
    if (ticket !== this.ticket) return;
    runInAction(() => {
      if (!this.http.isOk(res)) {
        this.status = 'error';
        this.failure = res.code < 0 ? 'unreachable' : 'server';
        this.data = null;
        return;
      }
      this.data = res.data;
      this.status = 'ready';
      if (this.computing) this.poller.schedule(this.refresh);
    });
  }

  /** 同样的条件静默重拉。 */
  refresh(): void {
    if (this.last) void this.load(this.last.siteId, this.last.params, true);
  }

  retry(): void {
    if (this.last) void this.load(this.last.siteId, this.last.params);
  }

  dispose(): void {
    this.ticket++;
    this.poller.stop();
    this.last = null;
    this.status = 'loading';
    this.failure = null;
    this.data = null;
  }
}
