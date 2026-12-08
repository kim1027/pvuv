import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useRef } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { Dialog } from '@/components/Dialog';
import { FieldStyle, TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { Segmented } from '@/components/Segmented';
import { NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import { FunnelView } from '@/pages/SiteFunnels/funnel-view';
import type { GoalKind } from '@/repositories/goals/schema';
import { useStores } from '@/stores';
import { FunnelEditorStore } from '@/stores/funnel-editor';

/**
 * 漏斗弹窗（设计稿 FunnelModal · M5 新建 / 编辑 · M5a 不够两步 · M5b 删除确认 · M5c 到 8 步）。状态都在 `FunnelEditorStore`，
 * 文案在语言包 `funnels.modal.*`。按钮的字（「Add funnel」「+ Add step」）文档截图脚本 `scripts/docs-shots/` 也按它找（按 key 从语言包取字，
 * 改文案不用同步脚本）。
 *
 * 步骤与目标同两种（页面路径 / 事件名），所以目标的规则可以直接填进来。下面的预览是近 7 天按当前草稿算的漏斗，
 * 边改边算：拼错的路径在保存前就显示成 0。保存后按全部历史重算（16c）。
 */
export const FunnelModal: React.FC = observer(() => {
  const intl = useIntl();
  const { funnelEditor: editor } = useStores();
  if (!editor.open) return null;
  const { draft, error } = editor;
  const editing = editor.open === 'edit';
  const busy = editor.state.of('save').loading || editor.state.of('remove').loading;
  // 设计稿屏号（也是弹窗的无障碍名称），不译
  const label = editor.confirmDelete
    ? FunnelModalCopy.SCREEN.confirm
    : error?.tooFew
      ? FunnelModalCopy.SCREEN.tooFew
      : error?.field === 'name'
        ? FunnelModalCopy.SCREEN.nameTaken
        : editor.full
          ? FunnelModalCopy.SCREEN.full
          : editing
            ? FunnelModalCopy.SCREEN.edit
            : FunnelModalCopy.SCREEN.add;
  const within = FunnelView.WITHINS.find((item) => item.key === draft.within) ?? FunnelView.WITHINS[0];
  const title = editing
    ? draft.name
      ? intl.formatMessage({ id: 'funnels.modal.title.edit' }, { name: draft.name })
      : intl.formatMessage({ id: 'funnels.modal.title.editUnnamed' })
    : intl.formatMessage({ id: 'funnels.modal.title.add' });
  const happen = intl.formatMessage({ id: 'funnels.modal.within' });

  return (
    <Dialog label={label} onClose={editor.close} width={620} locked={busy}>
      <div className="flex flex-col gap-1.5">
        <Kicker>
          <FormattedMessage id={editing ? 'funnels.modal.kicker.edit' : 'funnels.modal.kicker.new'} />
        </Kicker>
        <h2 className="m-0 font-display text-[22px] font-bold">{title}</h2>
      </div>

      <TextField
        label={intl.formatMessage({ id: 'funnels.modal.name' })}
        value={draft.name}
        maxLength={FunnelEditorStore.NAME_MAX}
        onChange={(event) => editor.setName(event.target.value)}
        error={error?.field === 'name' ? error.message : null}
      />

      <StepsEditor />

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink">{happen}</span>
        <div>
          <Segmented
            label={happen}
            value={draft.within}
            onPick={editor.setWithin}
            options={FunnelView.WITHINS.map((item) => ({ value: item.key, label: intl.formatMessage(item.label) }))}
          />
        </div>
        <span className="text-xs text-muted">{intl.formatMessage(within.hint)}</span>
      </div>

      <FunnelPreviewBox />

      {editor.confirmDelete ? <DeleteConfirm /> : null}

      {error?.field === 'form' ? <Notice title={intl.formatMessage({ id: 'funnels.modal.notSaved' })}>{error.message}</Notice> : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span>
          {editing && !editor.confirmDelete ? (
            <button
              type="button"
              onClick={editor.askDelete}
              className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-[13px] font-semibold text-red hover:underline"
            >
              <FormattedMessage id="funnels.modal.delete" />
            </button>
          ) : null}
        </span>
        <span className="flex gap-2.5">
          <Button kind="ghost" onClick={editor.close} disabled={busy}>
            <FormattedMessage id="funnels.modal.cancel" />
          </Button>
          <Button onClick={() => void editor.save()} disabled={!editor.canSave} busy={editor.state.of('save').loading}>
            <FormattedMessage
              id={editor.state.of('save').loading ? 'funnels.modal.saving' : editing ? 'funnels.modal.save' : 'funnels.modal.add'}
            />
          </Button>
        </span>
      </div>
    </Dialog>
  );
});

/**
 * 「Steps, in order」：每一步一行（序号 · Page / Event · 路径或事件名 · ↑ ↓ ✕），下面「+ Add step」（到 8 步禁用并说为什么，M5c）、
 * 步骤的错误（M5a，或后端说某一步的路径不对）与写法提示。M5a 时没填的输入框标红。
 */
const StepsEditor: React.FC = observer(() => {
  const intl = useIntl();
  const { funnelEditor: editor } = useStores();
  const { draft, error } = editor;
  const last = draft.steps.length - 1;
  const icon =
    'grid size-[30px] cursor-pointer place-items-center appearance-none rounded-lg border-0 bg-transparent text-muted hover:bg-line2 hover:text-ink disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-ink">
        <FormattedMessage id="funnels.modal.steps" />
      </span>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {draft.steps.map((step, i) => {
          const n = i + 1;
          const empty = step.pattern.trim() === '';
          return (
            // 步骤没有稳定 id：用位置做 key，上下移时输入框跟着内容走（受控组件，值来自 store）
            // biome-ignore lint/suspicious/noArrayIndexKey: 见上一行
            <li key={i} className="grid grid-cols-[26px_auto_minmax(0,1fr)_auto] items-center gap-2">
              <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-line2 font-mono text-[11px]">
                {n}
              </span>
              <Segmented<GoalKind>
                label={intl.formatMessage({ id: 'funnels.modal.step.kind' }, { n })}
                value={step.kind}
                onPick={(kind) => editor.setKind(i, kind)}
                options={[
                  { value: 'page', label: intl.formatMessage({ id: 'funnels.modal.step.page' }) },
                  { value: 'event', label: intl.formatMessage({ id: 'funnels.modal.step.event' }) },
                ]}
              />
              <input
                type="text"
                value={step.pattern}
                aria-label={intl.formatMessage({ id: 'funnels.modal.step.pattern' }, { n, kind: step.kind })}
                aria-invalid={error?.tooFew && empty ? true : undefined}
                placeholder={FunnelModalCopy.PLACEHOLDER[step.kind]}
                onChange={(event) => editor.setPattern(i, event.target.value)}
                className={FieldStyle.compact(!!error?.tooFew && empty)}
              />
              <span className="inline-flex gap-0.5">
                <button
                  type="button"
                  aria-label={intl.formatMessage({ id: 'funnels.modal.step.up' }, { n })}
                  disabled={i === 0}
                  onClick={() => editor.moveStep(i, -1)}
                  className={icon}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={intl.formatMessage({ id: 'funnels.modal.step.down' }, { n })}
                  disabled={i === last}
                  onClick={() => editor.moveStep(i, 1)}
                  className={icon}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={intl.formatMessage({ id: 'funnels.modal.step.remove' }, { n })}
                  onClick={() => editor.removeStep(i)}
                  className={icon}
                >
                  ✕
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={editor.addStep}
          disabled={editor.full}
          className="cursor-pointer appearance-none rounded-input border border-dashed border-field bg-transparent px-3 py-2 text-[13px] text-ink hover:bg-line2 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent"
        >
          <FormattedMessage id="funnels.modal.addStep" />
        </button>
        {editor.full ? (
          <span data-screen-label={FunnelModalCopy.SCREEN.full} className="text-xs text-muted">
            <FormattedMessage id="funnels.modal.full" values={{ max: FunnelEditorStore.MAX_STEPS }} />
          </span>
        ) : null}
      </div>
      {error?.field === 'steps' ? (
        <span role="alert" className="text-xs text-red">
          {error.message}
        </span>
      ) : null}
      <span className="text-xs leading-normal text-muted">
        <FormattedMessage id="funnels.modal.stepsHint" values={{ any: <span className="font-mono">*</span> }} />
      </span>
    </div>
  );
});

/** 预览框：近 7 天、真人访客，`5,200  →  285  →  51`；有一步是 0 时琥珀色提醒查拼写；某一步的规则不对时说后端那句话。 */
const FunnelPreviewBox: React.FC = observer(() => {
  const intl = useIntl();
  const { funnelEditor: editor } = useStores();
  const enough = editor.filled.length >= FunnelEditorStore.MIN_STEPS;
  const preview = editor.preview;
  const text = !enough
    ? intl.formatMessage({ id: 'funnels.modal.preview.fill' })
    : editor.previewError
      ? null
      : preview
        ? preview.map((count) => NumberFormat.int(count)).join('  →  ')
        : '…';
  return (
    <div aria-live="polite" className="flex flex-col gap-1 rounded-input bg-line2 px-3 py-2.5">
      <span className="font-mono text-[10px] tracking-[0.08em] text-muted">
        <FormattedMessage id="funnels.modal.preview" />
      </span>
      {text ? <span className={Cx.join('font-mono text-[13px] whitespace-pre-wrap', enough ? 'text-ink' : 'text-muted')}>{text}</span> : null}
      {enough && editor.previewError ? <span className="text-xs text-amber">{editor.previewError}</span> : null}
      {enough && preview?.slice(1).some((count) => count === 0) ? (
        <span className="text-xs text-amber">
          <FormattedMessage id="funnels.modal.preview.zero" />
        </span>
      ) : null}
    </div>
  );
});

/** M5b 删除确认（红框，就地）。出现时滚进视野：步骤多时弹窗比一屏高，确认框在底部（同 M4b 的理由）。 */
const DeleteConfirm: React.FC = observer(() => {
  const { funnelEditor: editor } = useStores();
  const box = useRef<HTMLDivElement>(null);
  // 花括号不能省：新版 Chrome 的 scrollIntoView 返回 Promise，箭头直接返回它会被 React 当成清理函数调用而崩掉
  useEffect(() => {
    void box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);
  const removing = editor.state.of('remove').loading;
  return (
    <div
      ref={box}
      role="alert"
      data-screen-label={FunnelModalCopy.SCREEN.confirm}
      className="flex flex-col gap-2.5 rounded-xl border border-red-line bg-red-bg px-4 py-3.5"
    >
      <span className="text-sm font-semibold text-red">
        <FormattedMessage id="funnels.modal.confirm.title" values={{ name: editor.draft.name }} />
      </span>
      <span className="text-[13px] leading-relaxed text-body">
        <FormattedMessage id="funnels.modal.confirm.body" />
      </span>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button kind="ghost" onClick={editor.cancelDelete} disabled={removing}>
          <FormattedMessage id="funnels.modal.confirm.keep" />
        </Button>
        <Button kind="ink" onClick={() => void editor.remove()} busy={removing}>
          <FormattedMessage id={removing ? 'funnels.modal.confirm.deleting' : 'funnels.modal.delete'} />
        </Button>
      </div>
    </div>
  );
});

/** 不译的字：设计稿屏号（弹窗的 `data-screen-label` 兼无障碍名称）与输入框的示例路径 / 事件名。 */
class FunnelModalCopy {
  static readonly SCREEN = {
    confirm: 'M5b Delete funnel — confirm',
    tooFew: 'M5a Too few steps',
    nameTaken: 'M5 Name taken',
    full: 'M5c 8 steps',
    edit: 'M5 Edit funnel',
    add: 'M5 New funnel',
  } as const;
  static readonly PLACEHOLDER: Record<GoalKind, string> = { page: '/pricing', event: 'signup' };
}
