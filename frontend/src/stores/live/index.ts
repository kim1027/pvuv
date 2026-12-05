import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { ReportsRepository } from '@/repositories/reports/reports.repository';
import type { LiveReport } from '@/repositories/reports/schema';

export type LiveStatus = 'loading' | 'ready' | 'error';

/**
 * W4「最近 30 分钟」（设计稿 LiveCard，系统设计 §6.6）。页面级：04 挂载时 `start`、卸载时 `stop`。
 *
 * 只在标签页可见时每 15 秒拉一次（`document.visibilityState`）：后台标签页不该替没人看的卡片打接口；
 * 切回来时立刻拉一次，不让人看 15 秒前的数。服务端对同一站点缓存 10 秒，多开几个标签页也不加压。
 * 拉失败时保留上一次的数（卡片照常显示，只是「updated」时间不再前进）；从没成功过才算 error。
 */
@injectable()
export class LiveStore {
  /** 设计稿：每 15 秒。 */
  static readonly INTERVAL_MS = 15_000;

  status: LiveStatus = 'loading';
  data: LiveReport | null = null;
  /** 上次成功拿到数的时刻（卡片底部「updated …」）。 */
  updatedAt: Date | null = null;
  private siteId: string | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private ticket = 0;

  constructor(
    @inject(ReportsRepository) private readonly repo: ReportsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<LiveStore, 'repo' | 'http' | 'siteId' | 'timer' | 'ticket'>(
      this,
      { repo: false, http: false, siteId: false, timer: false, ticket: false },
      { autoBind: true },
    );
  }

  start(siteId: string): void {
    this.stop();
    this.siteId = siteId;
    void this.refresh();
    this.timer = setInterval(this.tick, LiveStore.INTERVAL_MS);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  stop(): void {
    this.ticket++;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.siteId = null;
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.status = 'loading';
    this.data = null;
    this.updatedAt = null;
  }

  private tick(): void {
    if (document.visibilityState === 'visible') void this.refresh();
  }

  private onVisibility(): void {
    if (document.visibilityState === 'visible') void this.refresh();
  }

  private async refresh(): Promise<void> {
    const siteId = this.siteId;
    if (!siteId) return;
    const ticket = ++this.ticket;
    const res = await this.repo.live(siteId);
    if (ticket !== this.ticket) return;
    runInAction(() => {
      if (!this.http.isOk(res)) {
        if (!this.data) this.status = 'error';
        return;
      }
      this.data = res.data;
      this.updatedAt = new Date();
      this.status = 'ready';
    });
  }
}
