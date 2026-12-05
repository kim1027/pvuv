import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { type GoalsReportParams, GoalsRepository } from '@/repositories/goals/goals.repository';
import type { Goal, GoalsReport } from '@/repositories/goals/schema';
import type { DashboardFailure } from '@/stores/dashboard';

export type GoalsStatus = 'loading' | 'ready' | 'error';

/** 一次 15 页请求的条件（选中的目标不在这里，见 `GoalsStore.selectedGoalId`）。 */
export type GoalsLoadParams = Omit<GoalsReportParams, 'goalId'>;

/**
 * 15 Goals 的整页数据（页面级，有 `dispose`）。一个接口回齐磁贴、选中目标的曲线与来源、Not counted、站点发过的事件。
 *
 * 选中哪个目标在这里（不在地址里，理由见 `GoalsSearch`）。换目标、增删改目标后**静默**重拉：已有的数据留着，
 * 不闪回骨架（磁贴不变，只是下面两块换内容）。与 `ReportStore` 同一套失败分类。
 */
@injectable()
export class GoalsStore {
  status: GoalsStatus = 'loading';
  failure: DashboardFailure | null = null;
  data: GoalsReport | null = null;
  /** 用户点了哪个磁贴；`null` = 让后端取第一个。 */
  selectedGoalId: string | null = null;
  private last: { siteId: string; params: GoalsLoadParams } | null = null;
  /** 防止旧请求晚到覆盖新结果。 */
  private ticket = 0;

  constructor(
    @inject(GoalsRepository) private readonly repo: GoalsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<GoalsStore, 'repo' | 'http' | 'ticket' | 'last'>(
      this,
      { repo: false, http: false, ticket: false, last: false },
      { autoBind: true },
    );
  }

  /** 选中的目标（后端实际用的那个；选中的被删了时后端回落到第一个）。 */
  get selected(): Goal | null {
    const id = this.data?.selected?.goal_id;
    return this.data?.goals.find((goal) => goal.goal_id === id) ?? null;
  }

  /**
   * 拉整页。
   * @param quiet 已有数据时不回到加载态（换目标、改完目标后的重拉）
   */
  async load(siteId: string, params: GoalsLoadParams, quiet = false): Promise<void> {
    const ticket = ++this.ticket;
    if (this.last?.siteId !== siteId) this.selectedGoalId = null;
    this.last = { siteId, params };
    if (!quiet || !this.data) {
      this.status = 'loading';
      this.data = null;
    }
    this.failure = null;
    const res = await this.repo.report(siteId, { ...params, goalId: this.selectedGoalId ?? undefined });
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
    });
  }

  select(goalId: string): void {
    if (goalId === this.data?.selected?.goal_id) return;
    this.selectedGoalId = goalId;
    this.refresh();
  }

  /** 新建或改完一个目标：选中它（刚加的目标正是用户想看的），静默重拉。 */
  showSaved(goalId: string): void {
    this.selectedGoalId = goalId;
    this.refresh();
  }

  /** 删掉一个目标：删的是选中的那个就回到「第一个」，静默重拉。 */
  showDeleted(goalId: string): void {
    if (this.selectedGoalId === goalId || this.data?.selected?.goal_id === goalId) this.selectedGoalId = null;
    this.refresh();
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
    this.last = null;
    this.status = 'loading';
    this.failure = null;
    this.data = null;
    this.selectedGoalId = null;
  }
}
