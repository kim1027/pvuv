import { HttpClient, type HttpResponse, RequestState } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { AppLocale } from '@/core/locale';
import { GoalsRepository } from '@/repositories/goals/goals.repository';
import { type Goal, GoalErrorCode, type GoalKind, type SeenEvent, type SeenPage } from '@/repositories/goals/schema';
import { GoalsStore } from '@/stores/goals';
import { UIStore } from '@/stores/ui';

/** M4 里正在编辑的目标。 */
export interface GoalDraft {
  /** 编辑时是原目标的 id；新建时没有。 */
  goalId?: string;
  name: string;
  kind: GoalKind;
  /** 事件名或路径通配。 */
  pattern: string;
  revenue: boolean;
  currency: string;
  /** 事件名是手填的（「+ Another name」），而不是从站点发过的事件里点的。 */
  customName: boolean;
}

/** 保存失败挂在哪：名字下面（M4c 重名）· 事件名 / 路径下面（参数不对）· 弹窗底部（其他）。 */
export type GoalEditorError = { field: 'name' | 'pattern' | 'form'; message: string };

/**
 * 目标弹窗 M4–M4c 的状态（页面级，有 `dispose`）：草稿、候选（站点近 7 天发过的事件、匹配的页面）、保存与删除。
 *
 * 规则的校验与归一化在后端（`GoalRule::normalized`：去域名与查询串、事件名长度…），前端不重复一份；
 * 参数不对时把后端那句话挂在事件名 / 路径下面（名字的长度用输入框的 `maxLength` 挡住，所以 400 只会是规则的错）。
 * 存好 / 删掉后通知 `GoalsStore` 静默重拉，并用 toast 说一句（只报「已完成」，错误就地显示）。
 */
@injectable()
export class GoalEditorStore {
  /** 名字上限，与后端 `GoalDraft::MAX_NAME_LEN` 同值，只用作 `maxLength`。 */
  static readonly NAME_MAX = 64;
  /** 事件名上限，与 SDK 截断长度、后端 `GoalRule::MAX_EVENT_LEN` 同值。 */
  static readonly EVENT_MAX = 64;
  /** 收入的币种（设计稿 M4 的 ▾）：常见的几种，默认 USD。别的币种的事件照样算转化，只是金额不加。 */
  static readonly CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL'] as const;
  /** 输路径时等多久再去查匹配的页面：边打字边查只会白发请求。 */
  private static readonly PREVIEW_DELAY_MS = 300;

  readonly state = new RequestState<'save' | 'remove'>();
  open: 'new' | 'edit' | null = null;
  draft: GoalDraft = GoalEditorStore.blank('event');
  error: GoalEditorError | null = null;
  confirmDelete = false;
  /** 站点近 7 天发过的事件（M4 的单选列表）；没拉到之前是 `null`。 */
  seen: SeenEvent[] | null = null;
  /** M4a：当前路径匹配的页面；`null` = 还没查、或路径本身不合法（不显示「没有匹配」，那会误导）。 */
  pages: SeenPage[] | null = null;
  private siteId = '';
  private previewTimer: ReturnType<typeof setTimeout> | null = null;
  private previewTicket = 0;

  constructor(
    @inject(GoalsRepository) private readonly repo: GoalsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
    @inject(GoalsStore) private readonly goals: GoalsStore,
    @inject(UIStore) private readonly ui: UIStore,
  ) {
    makeAutoObservable<GoalEditorStore, 'repo' | 'http' | 'goals' | 'ui' | 'siteId' | 'previewTimer' | 'previewTicket'>(
      this,
      { repo: false, http: false, goals: false, ui: false, state: false, siteId: false, previewTimer: false, previewTicket: false },
      { autoBind: true },
    );
  }

  /**
   * 新建。从「Make it a goal」进来时带着事件名：名字先填成可读的样子（`newsletter_subscribe` → `Newsletter subscribe`），可以改。
   */
  openNew(siteId: string, kind: GoalKind, pattern = ''): void {
    this.reset(siteId);
    this.open = 'new';
    this.draft = { ...GoalEditorStore.blank(kind), pattern, name: pattern ? GoalEditorStore.readable(pattern) : '' };
    void this.loadSeen();
    if (kind === 'page') void this.previewPages();
  }

  openEdit(siteId: string, goal: Goal): void {
    this.reset(siteId);
    this.open = 'edit';
    this.draft = {
      goalId: goal.goal_id,
      name: goal.name,
      kind: goal.kind,
      pattern: goal.pattern,
      revenue: goal.revenue,
      currency: goal.currency ?? 'USD',
      customName: false,
    };
    void this.loadSeen();
    if (goal.kind === 'page') void this.previewPages();
  }

  close(): void {
    this.open = null;
    this.confirmDelete = false;
    this.error = null;
    this.stopPreview();
  }

  setName(name: string): void {
    this.draft.name = name;
    if (this.error?.field === 'name') this.error = null;
  }

  /** 换类型（只在新建时；编辑时按钮是禁用的）。换了就清空规则：事件名当路径用、或反过来，都不会是用户想要的。 */
  setKind(kind: GoalKind): void {
    if (this.open !== 'new' || kind === this.draft.kind) return;
    this.draft = { ...this.draft, kind, pattern: '', revenue: false, customName: false };
    this.error = null;
    this.pages = null;
  }

  /** 从列表里点了一个事件。名字还空着时顺手填上。 */
  pickEvent(name: string): void {
    this.draft.pattern = name;
    this.draft.customName = false;
    if (!this.draft.name.trim()) this.draft.name = GoalEditorStore.readable(name);
    if (this.error?.field === 'pattern') this.error = null;
  }

  /** 「+ Another name」：手填一个站点还没发过的事件名。 */
  typeEventName(): void {
    this.draft.customName = true;
    this.draft.pattern = '';
  }

  setPattern(pattern: string): void {
    this.draft.pattern = pattern;
    if (this.error?.field === 'pattern') this.error = null;
    if (this.draft.kind === 'page') this.schedulePreview();
  }

  setRevenue(on: boolean): void {
    this.draft.revenue = on;
  }

  setCurrency(currency: string): void {
    this.draft.currency = currency;
  }

  /** 名字与规则都填了才能存（空值不发请求，按钮置灰）。 */
  get canSave(): boolean {
    return this.draft.name.trim().length > 0 && this.draft.pattern.trim().length > 0;
  }

  async save(): Promise<void> {
    if (!this.canSave) return;
    this.error = null;
    const draft = this.draft;
    const body = {
      name: draft.name,
      pattern: draft.pattern,
      revenue: draft.kind === 'event' && draft.revenue,
      currency: draft.kind === 'event' && draft.revenue ? draft.currency : null,
    };
    const editing = this.open === 'edit' && draft.goalId;
    const res = await this.state.run('save', () =>
      editing && draft.goalId
        ? this.repo.update(this.siteId, draft.goalId, body)
        : this.repo.create(this.siteId, { ...body, kind: draft.kind }),
    );
    if (res && this.http.isOk(res)) {
      this.close();
      this.goals.showSaved(res.data.goal_id);
      this.ui.toast(AppLocale.intl().formatMessage({ id: editing ? 'goals.toast.saved' : 'goals.toast.added' }));
      return;
    }
    runInAction(() => {
      this.error = GoalEditorStore.errorOf(res);
    });
  }

  askDelete(): void {
    this.confirmDelete = true;
  }

  cancelDelete(): void {
    this.confirmDelete = false;
  }

  async remove(): Promise<void> {
    const goalId = this.draft.goalId;
    if (!goalId) return;
    const res = await this.state.run('remove', () => this.repo.remove(this.siteId, goalId));
    if (res && this.http.isOk(res)) {
      this.close();
      this.goals.showDeleted(goalId);
      this.ui.toast(AppLocale.intl().formatMessage({ id: 'goals.toast.deleted' }));
      return;
    }
    runInAction(() => {
      this.confirmDelete = false;
      this.error = { field: 'form', message: res?.message || AppLocale.intl().formatMessage({ id: 'goals.error.deleteFailed' }) };
    });
  }

  dispose(): void {
    this.close();
    this.seen = null;
    this.pages = null;
    this.state.reset();
  }

  private reset(siteId: string): void {
    this.stopPreview();
    if (siteId !== this.siteId) this.seen = null;
    this.siteId = siteId;
    this.error = null;
    this.confirmDelete = false;
    this.pages = null;
    this.state.reset();
  }

  /** 每次打开都重拉一次（便宜，而且刚在站点上加的事件应该马上能点到）。拉不到就当没有：用户仍可手填。 */
  private async loadSeen(): Promise<void> {
    const res = await this.repo.seenEvents(this.siteId);
    runInAction(() => {
      this.seen = this.http.isOk(res) ? res.data : [];
    });
  }

  private schedulePreview(): void {
    this.stopPreview();
    this.previewTimer = setTimeout(() => void this.previewPages(), GoalEditorStore.PREVIEW_DELAY_MS);
  }

  private async previewPages(): Promise<void> {
    const pattern = this.draft.pattern.trim();
    const ticket = ++this.previewTicket;
    if (!pattern) {
      this.pages = null;
      return;
    }
    const res = await this.repo.seenPages(this.siteId, pattern);
    if (ticket !== this.previewTicket) return;
    runInAction(() => {
      this.pages = this.http.isOk(res) ? res.data : null;
    });
  }

  private stopPreview(): void {
    if (this.previewTimer) clearTimeout(this.previewTimer);
    this.previewTimer = null;
    this.previewTicket++;
  }

  private static blank(kind: GoalKind): GoalDraft {
    return { name: '', kind, pattern: '', revenue: false, currency: 'USD', customName: false };
  }

  /** 事件名 → 磁贴上好读的名字：`newsletter_subscribe` → `Newsletter subscribe`，`signUp` → `Sign up`。 */
  private static readable(pattern: string): string {
    const words = pattern
      .replace(/^\/+/, '')
      .replace(/\*/g, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_\-/.]+/g, ' ')
      .trim()
      .toLowerCase();
    if (!words) return '';
    return (words.charAt(0).toUpperCase() + words.slice(1)).slice(0, GoalEditorStore.NAME_MAX);
  }

  private static errorOf(res: HttpResponse<unknown> | undefined): GoalEditorError {
    const intl = AppLocale.intl();
    if (!res) return { field: 'form', message: intl.formatMessage({ id: 'goals.error.unknown' }) };
    if (res.code === GoalErrorCode.NAME_TAKEN) return { field: 'name', message: res.message };
    if (res.code === GoalErrorCode.INVALID) return { field: 'pattern', message: res.message };
    return { field: 'form', message: res.message || intl.formatMessage({ id: 'goals.error.saveFailed' }) };
  }
}
