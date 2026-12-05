import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { type FunnelsReportParams, FunnelsRepository } from '@/repositories/funnels/funnels.repository';
import type { Funnel, FunnelInput, FunnelsReport } from '@/repositories/funnels/schema';
import type { DashboardFailure } from '@/stores/dashboard';
import { UIStore } from '@/stores/ui';

export type FunnelsStatus = 'loading' | 'ready' | 'error';

/** 一次 16 页请求的条件（选中的漏斗不在这里，见 `FunnelsStore.selectedFunnelId`）。 */
export type FunnelsLoadParams = Omit<FunnelsReportParams, 'funnelId'>;

/**
 * 16 Funnels 的整页数据（页面级，有 `dispose`）。一个接口回齐磁贴、选中漏斗的步骤与分组、起步漏斗。
 *
 * 选中、静默重拉、失败分类与 `GoalsStore` 同一套（选中不放地址的理由见 `GoalsSearch`）。多出来的是「计算中」（16c）：
 * 后端每块结果最多等 3 秒，算不完就回 `computing`，后台接着算、算完写进缓存。这里只要还有一块在算，就每 3 秒静默重拉一次，
 * 直到都有数；离开页面（`dispose`）就停。用户也可以走开，回来时缓存里已经有了（设计稿 16c 的说法）。
 */
@injectable()
export class FunnelsStore {
  /** 计算中时多久再问一次：后端单次最多等 3 秒，再密只是多压一份数据库。 */
  private static readonly POLL_MS = 3000;

  status: FunnelsStatus = 'loading';
  failure: DashboardFailure | null = null;
  data: FunnelsReport | null = null;
  /** 用户点了哪个磁贴；`null` = 让后端取第一个。 */
  selectedFunnelId: string | null = null;
  /** 16a「Add this funnel」进行中。 */
  addingStarter = false;
  /** 16a 建起步漏斗失败的原因。 */
  starterError: string | null = null;
  private last: { siteId: string; params: FunnelsLoadParams } | null = null;
  /** 防止旧请求晚到覆盖新结果。 */
  private ticket = 0;
  private pollTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    @inject(FunnelsRepository) private readonly repo: FunnelsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
    @inject(UIStore) private readonly ui: UIStore,
  ) {
    makeAutoObservable<FunnelsStore, 'repo' | 'http' | 'ui' | 'ticket' | 'last' | 'pollTimer'>(
      this,
      { repo: false, http: false, ui: false, ticket: false, last: false, pollTimer: false },
      { autoBind: true },
    );
  }

  /** 选中的漏斗（后端实际用的那个；选中的被删了时后端回落到第一个）。 */
  get selected(): Funnel | null {
    const id = this.data?.selected?.funnel_id;
    return this.data?.funnels.find((funnel) => funnel.funnel_id === id) ?? null;
  }

  /** 还有哪一块在算（磁贴、步骤或 16.3）。 */
  get computing(): boolean {
    const data = this.data;
    if (!data) return false;
    return data.tiles.some((tile) => tile.computing) || !!data.selected?.computing || !!data.selected?.breakdown_computing;
  }

  /**
   * 拉整页。
   * @param quiet 已有数据时不回到加载态（换漏斗、改完漏斗、计算中轮询）
   */
  async load(siteId: string, params: FunnelsLoadParams, quiet = false): Promise<void> {
    const ticket = ++this.ticket;
    this.stopPolling();
    if (this.last?.siteId !== siteId) this.selectedFunnelId = null;
    this.last = { siteId, params };
    if (!quiet || !this.data) {
      this.status = 'loading';
      this.data = null;
    }
    this.failure = null;
    const res = await this.repo.report(siteId, { ...params, funnelId: this.selectedFunnelId ?? undefined });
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
      if (this.computing) this.pollTimer = setTimeout(this.refresh, FunnelsStore.POLL_MS);
    });
  }

  select(funnelId: string): void {
    if (funnelId === this.data?.selected?.funnel_id) return;
    this.selectedFunnelId = funnelId;
    this.refresh();
  }

  /** 新建或改完一个漏斗：选中它（刚建的正是用户想看的），静默重拉。 */
  showSaved(funnelId: string): void {
    this.selectedFunnelId = funnelId;
    this.refresh();
  }

  /** 删掉一个漏斗：删的是选中的那个就回到「第一个」，静默重拉。 */
  showDeleted(funnelId: string): void {
    if (this.selectedFunnelId === funnelId || this.data?.selected?.funnel_id === funnelId) this.selectedFunnelId = null;
    this.refresh();
  }

  /**
   * 16a「Add this funnel」：起步漏斗原样建出来。失败时把后端那句话挂在 16a 的按钮下面（错误就地说，toast 只报成功），
   * 用户可以改走「Build your own」。
   */
  async addStarter(): Promise<void> {
    const starter = this.data?.starter;
    const siteId = this.last?.siteId;
    if (!starter || !siteId || this.addingStarter) return;
    this.addingStarter = true;
    this.starterError = null;
    const input: FunnelInput = { name: starter.name, within: starter.within, steps: starter.steps };
    const res = await this.repo.create(siteId, input);
    runInAction(() => {
      this.addingStarter = false;
      if (!this.http.isOk(res)) this.starterError = res.message || 'Couldn’t add the funnel. Try building your own.';
    });
    if (!this.http.isOk(res)) return;
    this.showSaved(res.data.funnel_id);
    this.ui.toast('Funnel added. It covers your history too');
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
    this.stopPolling();
    this.last = null;
    this.status = 'loading';
    this.failure = null;
    this.data = null;
    this.selectedFunnelId = null;
    this.addingStarter = false;
    this.starterError = null;
  }

  private stopPolling(): void {
    if (this.pollTimer) clearTimeout(this.pollTimer);
    this.pollTimer = null;
  }
}
