import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { type Plan, PlanCatalog } from '@/core/billing/plan-catalog';
import { BillingRepository } from '@/repositories/billing/billing.repository';
import type { BillingOverview, Usage } from '@/repositories/billing/schema';
import { UsageMeter } from '@/stores/billing/domain';

/** 加载状态：Plan & usage 页按它画加载 / 失败 + 重试。 */
export type BillingStatus = 'loading' | 'ready' | 'error';

/**
 * 套餐与用量（设计稿 10 / 10j–10l 与侧栏套餐块 W0）。会话级（侧栏常驻），刻意没有 `dispose`。
 *
 * 两个接口一起到齐才算 ready：套餐卡与用量卡互相引用（「of 10,000」），一半到了一半没到时宁可不画。
 * 侧栏第一次出现时 `ensureLoaded`；进 Plan & usage 页时 `load` 刷新一遍（用量一直在涨）。
 *
 * 内测与否不在这里判断，统一读 `AuthStore.beta`（后端的开关与结束日只经 `/auth/me` 下发一处）。
 */
@injectable()
export class BillingStore {
  /** 记住「已关掉的内测通知条」的 localStorage 键；值是关掉时的结束时刻 —— 结束日改了要重新显示。 */
  private static readonly NOTICE_KEY = 'uvmeter-beta-notice-hidden';

  status: BillingStatus = 'loading';
  overview: BillingOverview | null = null;
  usage: Usage | null = null;
  /** 关掉通知条时的结束时刻（见 `NOTICE_KEY`）。 */
  private noticeHiddenFor: string | null = BillingStore.readNoticeHidden();
  private ticket = 0;
  private started = false;

  constructor(
    @inject(BillingRepository) private readonly repo: BillingRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<BillingStore, 'repo' | 'http' | 'ticket' | 'started'>(
      this,
      { repo: false, http: false, ticket: false, started: false },
      { autoBind: true },
    );
  }

  get ready(): boolean {
    return this.status === 'ready';
  }

  /** 此刻生效的套餐（价格、量、站点数取前端的目录：概览里没有价格）。没加载到时为 null。 */
  get plan(): Plan | null {
    return this.overview ? PlanCatalog.byId(this.overview.plan.plan_code) : null;
  }

  /** 本月用量相对套餐量的进度；没加载到时为 null。内测期间界面不用它（没有上限）。 */
  get meter(): UsageMeter | null {
    if (!this.plan || !this.usage) return null;
    return new UsageMeter(this.usage.pageviews, this.plan.pageviews);
  }

  /** 侧栏第一次出现时加载一次；已经在载或载好了就不重复发。 */
  ensureLoaded(): void {
    if (this.started) return;
    void this.load();
  }

  async load(): Promise<void> {
    const ticket = ++this.ticket;
    this.started = true;
    // 已经有数时刷新不回到 loading：页面不闪成骨架，侧栏也不消失
    if (!this.ready) this.status = 'loading';
    const [overview, usage] = await Promise.all([this.repo.overview(), this.repo.usage()]);
    if (ticket !== this.ticket) return;
    runInAction(() => {
      if (!this.http.isOk(overview) || !this.http.isOk(usage)) {
        // 刷新失败时保留上一次的数（侧栏与页面继续可用）；第一次就失败才进 error
        if (!this.ready) this.status = 'error';
        return;
      }
      this.overview = overview.data;
      this.usage = usage.data;
      this.status = 'ready';
    });
  }

  /**
   * 通知期的通知条有没有被关掉（10k）。
   * @param endsAt 当前的结束时刻
   */
  isNoticeHidden(endsAt: string): boolean {
    return this.noticeHiddenFor === endsAt;
  }

  /**
   * 关掉通知条（✕），记在这个浏览器上（设计稿：「remembered on this browser」）。侧栏与 Plan & usage 的日期照常显示。
   * @param endsAt 当前的结束时刻
   */
  hideNotice(endsAt: string): void {
    this.noticeHiddenFor = endsAt;
    try {
      window.localStorage.setItem(BillingStore.NOTICE_KEY, endsAt);
    } catch {
      // 存储不可用（隐私模式等）：本次会话里仍然关掉，下次打开再出现
    }
  }

  /** 预渲染时（没有 window）与存储不可用时都当没关过。 */
  private static readNoticeHidden(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(BillingStore.NOTICE_KEY);
    } catch {
      return null;
    }
  }
}
