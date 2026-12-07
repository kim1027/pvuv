import { HttpClient, type HttpResponse, RequestState } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import { AppLocale } from '@/core/locale';
import { FunnelsRepository } from '@/repositories/funnels/funnels.repository';
import { type Funnel, FunnelErrorCode, type FunnelStep, type FunnelWithin } from '@/repositories/funnels/schema';
import type { GoalKind } from '@/repositories/goals/schema';
import { FunnelsStore } from '@/stores/funnels';
import { UIStore } from '@/stores/ui';

/** M5 里正在编辑的漏斗。步骤可以有空的（刚加的一行），保存与预览只用填了的。 */
export interface FunnelDraft {
  /** 编辑时是原漏斗的 id；新建时没有。 */
  funnelId?: string;
  name: string;
  within: FunnelWithin;
  steps: FunnelStep[];
}

/**
 * 保存失败挂在哪：名字下面（重名）· 步骤下面（M5a 不够两步、某一步的路径不对）· 弹窗底部（其他）。
 * `tooFew` 让没填的步骤输入框标红（设计稿 M5a）。
 */
export type FunnelEditorError = { field: 'name' | 'steps' | 'form'; message: string; tooFew?: boolean };

/**
 * 漏斗弹窗 M5–M5c 的状态（页面级，有 `dispose`）：草稿（步骤的增删、上下移、换类型）、近 7 天的实时预览、保存与删除。
 *
 * 规则的校验与归一化在后端（与目标同一套 `GoalRule::normalized`），前端只挡「不够两步」（不发请求，设计稿 M5a 是点保存时就地说），
 * 其余把后端那句话挂到对应的位置。存好 / 删掉后通知 `FunnelsStore` 静默重拉，toast 只报「已完成」。
 */
@injectable()
export class FunnelEditorStore {
  /** 名字上限，与后端 `FunnelDraft::MAX_NAME_LEN` 同值，只用作 `maxLength`。 */
  static readonly NAME_MAX = 64;
  /** 步数上下限，与后端 `FunnelSteps::MIN / MAX` 同值（设计稿 M5a / M5c）。 */
  static readonly MIN_STEPS = 2;
  static readonly MAX_STEPS = 8;
  /** 边改边预览：停手多久再问一次（每次都是一条逐步的查询，别每个按键都发）。 */
  private static readonly PREVIEW_DELAY_MS = 400;

  readonly state = new RequestState<'save' | 'remove'>();
  open: 'new' | 'edit' | null = null;
  draft: FunnelDraft = FunnelEditorStore.blank();
  error: FunnelEditorError | null = null;
  confirmDelete = false;
  /** 预览：填了的每一步近 7 天的真人访客；`null` = 不够两步或还没回来。 */
  preview: number[] | null = null;
  /** 预览请求被拒的原因（某一步的路径不对）：在预览框里说，不等保存才知道。 */
  previewError: string | null = null;
  private siteId = '';
  private previewTimer: ReturnType<typeof setTimeout> | null = null;
  private previewTicket = 0;

  constructor(
    @inject(FunnelsRepository) private readonly repo: FunnelsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
    @inject(FunnelsStore) private readonly funnels: FunnelsStore,
    @inject(UIStore) private readonly ui: UIStore,
  ) {
    makeAutoObservable<FunnelEditorStore, 'repo' | 'http' | 'funnels' | 'ui' | 'siteId' | 'previewTimer' | 'previewTicket'>(
      this,
      { repo: false, http: false, funnels: false, ui: false, state: false, siteId: false, previewTimer: false, previewTicket: false },
      { autoBind: true },
    );
  }

  /** 填了的步骤（去首尾空白；空的不算一步）。 */
  get filled(): FunnelStep[] {
    return this.draft.steps.map((step) => ({ ...step, pattern: step.pattern.trim() })).filter((step) => step.pattern !== '');
  }

  /** M5c：到 8 步了，「+ Add step」不能点。 */
  get full(): boolean {
    return this.draft.steps.length >= FunnelEditorStore.MAX_STEPS;
  }

  get canSave(): boolean {
    return this.draft.name.trim().length > 0;
  }

  openNew(siteId: string): void {
    this.reset(siteId);
    this.open = 'new';
    this.draft = FunnelEditorStore.blank();
  }

  openEdit(siteId: string, funnel: Funnel): void {
    this.reset(siteId);
    this.open = 'edit';
    this.draft = {
      funnelId: funnel.funnel_id,
      name: funnel.name,
      within: funnel.within,
      steps: funnel.steps.map((step) => ({ ...step })),
    };
    void this.runPreview();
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

  setWithin(within: FunnelWithin): void {
    if (within === this.draft.within) return;
    this.draft.within = within;
    this.schedulePreview();
  }

  /** 换一步的类型：路径当事件名用（或反过来）不会是用户想要的，清空这一步。 */
  setKind(index: number, kind: GoalKind): void {
    const step = this.draft.steps[index];
    if (!step || step.kind === kind) return;
    this.draft.steps[index] = { kind, pattern: '' };
    this.touchSteps();
  }

  setPattern(index: number, pattern: string): void {
    const step = this.draft.steps[index];
    if (!step) return;
    step.pattern = pattern;
    this.touchSteps();
  }

  /** 新的一步默认是页面（路径最常见；目标的事件一般收尾，设计稿新建草稿也是「页面 → 事件」）。 */
  addStep(): void {
    if (this.full) return;
    this.draft.steps.push({ kind: 'page', pattern: '' });
  }

  removeStep(index: number): void {
    this.draft.steps.splice(index, 1);
    this.touchSteps();
  }

  /** 与上 / 下一步对调（`offset` 为 -1 / 1）；到头了不动。 */
  moveStep(index: number, offset: -1 | 1): void {
    const target = index + offset;
    const steps = this.draft.steps;
    if (target < 0 || target >= steps.length) return;
    [steps[index], steps[target]] = [steps[target], steps[index]];
    this.touchSteps();
  }

  async save(): Promise<void> {
    if (!this.canSave) return;
    const steps = this.filled;
    if (steps.length < FunnelEditorStore.MIN_STEPS) {
      const message = AppLocale.intl().formatMessage({ id: 'funnels.error.tooFew' }, { min: FunnelEditorStore.MIN_STEPS });
      this.error = { field: 'steps', message, tooFew: true };
      return;
    }
    this.error = null;
    const draft = this.draft;
    const body = { name: draft.name, within: draft.within, steps };
    const editing = this.open === 'edit' && draft.funnelId;
    const res = await this.state.run('save', () =>
      editing && draft.funnelId ? this.repo.update(this.siteId, draft.funnelId, body) : this.repo.create(this.siteId, body),
    );
    if (res && this.http.isOk(res)) {
      this.close();
      this.funnels.showSaved(res.data.funnel_id);
      this.ui.toast(AppLocale.intl().formatMessage({ id: editing ? 'funnels.toast.saved' : 'funnels.toast.added' }));
      return;
    }
    runInAction(() => {
      this.error = FunnelEditorStore.errorOf(res);
    });
  }

  askDelete(): void {
    this.confirmDelete = true;
  }

  cancelDelete(): void {
    this.confirmDelete = false;
  }

  async remove(): Promise<void> {
    const funnelId = this.draft.funnelId;
    if (!funnelId) return;
    const res = await this.state.run('remove', () => this.repo.remove(this.siteId, funnelId));
    if (res && this.http.isOk(res)) {
      this.close();
      this.funnels.showDeleted(funnelId);
      this.ui.toast(AppLocale.intl().formatMessage({ id: 'funnels.toast.deleted' }));
      return;
    }
    runInAction(() => {
      this.confirmDelete = false;
      this.error = { field: 'form', message: res?.message || AppLocale.intl().formatMessage({ id: 'funnels.error.deleteFailed' }) };
    });
  }

  dispose(): void {
    this.close();
    this.preview = null;
    this.previewError = null;
    this.state.reset();
  }

  private reset(siteId: string): void {
    this.stopPreview();
    this.siteId = siteId;
    this.error = null;
    this.confirmDelete = false;
    this.preview = null;
    this.previewError = null;
    this.state.reset();
  }

  /** 步骤变了：步骤上的错误作废（用户正在改它），预览排队重算。 */
  private touchSteps(): void {
    if (this.error?.field === 'steps') this.error = null;
    this.schedulePreview();
  }

  private schedulePreview(): void {
    this.stopPreview();
    this.previewTimer = setTimeout(() => void this.runPreview(), FunnelEditorStore.PREVIEW_DELAY_MS);
  }

  private async runPreview(): Promise<void> {
    const steps = this.filled;
    const ticket = ++this.previewTicket;
    if (steps.length < FunnelEditorStore.MIN_STEPS) {
      this.preview = null;
      this.previewError = null;
      return;
    }
    const res = await this.repo.preview(this.siteId, this.draft.within, steps);
    if (ticket !== this.previewTicket) return;
    runInAction(() => {
      const ok = this.http.isOk(res);
      this.preview = ok ? res.data.steps : null;
      // 只有 400（某一步的规则不对）值得在预览里说；网络 / 服务端错误就当暂时没有预览
      this.previewError = !ok && res.code === FunnelErrorCode.INVALID ? res.message : null;
    });
  }

  private stopPreview(): void {
    if (this.previewTimer) clearTimeout(this.previewTimer);
    this.previewTimer = null;
    this.previewTicket++;
  }

  /** 设计稿 M5 新建的草稿：一步页面、一步事件，都空着，「In one visit」。 */
  private static blank(): FunnelDraft {
    return {
      name: '',
      within: 'visit',
      steps: [
        { kind: 'page', pattern: '' },
        { kind: 'event', pattern: '' },
      ],
    };
  }

  /** 名字的长度由输入框 `maxLength` 与 `canSave` 挡住，所以 400 只会是某一步的规则（同 `GoalEditorStore.errorOf`）。 */
  private static errorOf(res: HttpResponse<unknown> | undefined): FunnelEditorError {
    const intl = AppLocale.intl();
    if (!res) return { field: 'form', message: intl.formatMessage({ id: 'funnels.error.unknown' }) };
    if (res.code === FunnelErrorCode.NAME_TAKEN) return { field: 'name', message: res.message };
    if (res.code === FunnelErrorCode.INVALID) return { field: 'steps', message: res.message };
    return { field: 'form', message: res.message || intl.formatMessage({ id: 'funnels.error.saveFailed' }) };
  }
}
