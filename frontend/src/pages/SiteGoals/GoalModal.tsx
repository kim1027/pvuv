import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useRef } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { Dialog } from '@/components/Dialog';
import { FieldStyle, TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { Segmented } from '@/components/Segmented';
import { NumberFormat } from '@/core/format/number-format';
import { TrackSnippet } from '@/core/site/config';
import { Cx } from '@/core/ui/cx';
import type { Goal } from '@/repositories/goals/schema';
import { useStores } from '@/stores';
import { GoalEditorStore } from '@/stores/goal-editor';

/**
 * 目标弹窗（设计稿 GoalModal · M4 新建 / 编辑 · M4a 页面 · M4b 删除确认 · M4c 重名）。状态都在 `GoalEditorStore`，文案在语言包 `goals.modal.*`。
 *
 * 与设计稿的出入（2026-12-05，回写设计稿）：M4b 的第一条原文是「The goal and its numbers leave Goals, Funnels that use it, and filters」，
 * 但漏斗（第 4 期）存的是自己的步骤、不引用目标，目标也不是筛选维度 —— 删目标只影响 Goals，照实写。
 */
export const GoalModal: React.FC<{ goals: Goal[] }> = observer(({ goals }) => {
  const intl = useIntl();
  const { goalEditor: editor } = useStores();
  if (!editor.open) return null;
  const { draft, error } = editor;
  const editing = editor.open === 'edit';
  const busy = editor.state.of('save').loading || editor.state.of('remove').loading;
  // 设计稿屏号（也是弹窗的无障碍名称），不译
  const label = editor.confirmDelete
    ? GoalModalCopy.SCREEN.confirm
    : error?.field === 'name'
      ? GoalModalCopy.SCREEN.nameTaken
      : draft.kind === 'page'
        ? GoalModalCopy.SCREEN.page
        : editing
          ? GoalModalCopy.SCREEN.edit
          : GoalModalCopy.SCREEN.event;
  const title = editing
    ? draft.name
      ? intl.formatMessage({ id: 'goals.modal.title.edit' }, { name: draft.name })
      : intl.formatMessage({ id: 'goals.modal.title.editUnnamed' })
    : intl.formatMessage({ id: 'goals.modal.title.add' });

  return (
    <Dialog label={label} onClose={editor.close} width={560} locked={busy}>
      <div className="flex flex-col gap-1.5">
        <Kicker>
          <FormattedMessage id={editing ? 'goals.modal.kicker.edit' : 'goals.modal.kicker.new'} />
        </Kicker>
        <h2 className="m-0 font-display text-[22px] font-bold">{title}</h2>
      </div>

      <TextField
        label={intl.formatMessage({ id: 'goals.modal.name' })}
        value={draft.name}
        maxLength={GoalEditorStore.NAME_MAX}
        onChange={(event) => editor.setName(event.target.value)}
        error={error?.field === 'name' ? error.message : null}
        hint={intl.formatMessage({ id: 'goals.modal.name.hint' })}
      />

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink">
          <FormattedMessage id="goals.modal.counts" />
        </span>
        <div>
          <Segmented
            label={intl.formatMessage({ id: 'goals.modal.kind' })}
            value={draft.kind}
            onPick={editor.setKind}
            disabled={editing}
            options={[
              { value: 'event', label: intl.formatMessage({ id: 'goals.modal.kind.event' }) },
              { value: 'page', label: intl.formatMessage({ id: 'goals.modal.kind.page' }) },
            ]}
          />
        </div>
        {/* 设计稿只画了编辑事件目标的那句（「for a page」）；编辑页面目标时说另一种 */}
        {editing ? (
          <span className="text-xs text-muted">
            <FormattedMessage id="goals.modal.kindFixed" values={{ kind: draft.kind }} />
          </span>
        ) : null}
      </div>

      {draft.kind === 'event' ? <EventFields goals={goals} /> : <PageFields />}

      <span className="text-xs leading-normal text-muted">
        <FormattedMessage id={editing ? 'goals.modal.footnote.edit' : 'goals.modal.footnote.add'} />
      </span>

      {editor.confirmDelete ? <DeleteConfirm /> : null}

      {error?.field === 'form' ? <Notice title={intl.formatMessage({ id: 'goals.modal.notSaved' })}>{error.message}</Notice> : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span>
          {editing && !editor.confirmDelete ? (
            <button
              type="button"
              onClick={editor.askDelete}
              className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-[13px] font-semibold text-red hover:underline"
            >
              <FormattedMessage id="goals.modal.delete" />
            </button>
          ) : null}
        </span>
        <span className="flex gap-2.5">
          <Button kind="ghost" onClick={editor.close} disabled={busy}>
            <FormattedMessage id="goals.modal.cancel" />
          </Button>
          <Button onClick={() => void editor.save()} disabled={!editor.canSave} busy={editor.state.of('save').loading}>
            <FormattedMessage
              id={editor.state.of('save').loading ? 'goals.modal.saving' : editing ? 'goals.modal.save' : 'goals.modal.add'}
            />
          </Button>
        </span>
      </div>
    </Dialog>
  );
});

/**
 * M4b 删除确认（红框，就地，不另开弹窗）。出现时滚进视野：带收入设置的编辑弹窗比一屏高，红框在底部，
 * 点了「Delete goal」却看不到确认，会以为没反应。
 */
const DeleteConfirm: React.FC = observer(() => {
  const { goalEditor: editor } = useStores();
  const box = useRef<HTMLDivElement>(null);
  // 花括号不能省：新版 Chrome 的 scrollIntoView 返回 Promise，箭头直接返回它会被 React 当成清理函数调用而崩掉
  useEffect(() => {
    void box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);
  const { draft } = editor;
  const removing = editor.state.of('remove').loading;
  return (
    <div
      ref={box}
      role="alert"
      data-screen-label={GoalModalCopy.SCREEN.confirm}
      className="flex flex-col gap-2.5 rounded-xl border border-red-line bg-red-bg px-4 py-3.5"
    >
      <span className="text-sm font-semibold text-red">
        <FormattedMessage id="goals.modal.confirm.title" values={{ name: draft.name }} />
      </span>
      <ul className="m-0 pl-[18px] text-[13px] leading-relaxed text-body">
        <li>
          <FormattedMessage id="goals.modal.confirm.leaves" />
        </li>
        <li>
          <FormattedMessage
            id="goals.modal.confirm.stays"
            values={{ pattern: <span className="font-mono text-xs">{draft.pattern}</span>, kind: draft.kind }}
          />
        </li>
      </ul>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button kind="ghost" onClick={editor.cancelDelete} disabled={removing}>
          <FormattedMessage id="goals.modal.confirm.keep" />
        </Button>
        <Button kind="ink" onClick={() => void editor.remove()} busy={removing}>
          <FormattedMessage id={removing ? 'goals.modal.confirm.deleting' : 'goals.modal.delete'} />
        </Button>
      </div>
    </div>
  );
});

/**
 * 事件目标：从站点近 7 天发过的事件里点一个（带条数、「already a goal」），或「+ Another name」手填一个还没发过的；
 * 下面是收入设置（金额读 `revenue`，一个目标一种币种）。
 */
const EventFields: React.FC<{ goals: Goal[] }> = observer(({ goals }) => {
  const intl = useIntl();
  const { goalEditor: editor } = useStores();
  const { draft, error, seen } = editor;
  const taken = new Set(goals.filter((goal) => goal.kind === 'event' && goal.goal_id !== draft.goalId).map((goal) => goal.pattern));
  // 编辑一个站点近 7 天没发过的事件：列表里没有它，直接显示成手填
  const typed = draft.customName || (seen !== null && draft.pattern !== '' && !seen.some((event) => event.name === draft.pattern));
  const patternError = error?.field === 'pattern' ? error.message : null;

  return (
    <>
      <div className="flex flex-col gap-2">
        <span id="uv-goal-event" className="text-[13px] font-semibold text-ink">
          <FormattedMessage id="goals.modal.event" />
        </span>
        {/* 真的单选框（藏起来）+ 画出来的圆点：键盘方向键、读屏「radio, 2 of 3」都由浏览器给 */}
        <div role="radiogroup" aria-labelledby="uv-goal-event" className="flex flex-col gap-1.5">
          {seen === null ? (
            <span className="text-[13px] text-muted">
              <FormattedMessage id="goals.modal.event.loading" />
            </span>
          ) : null}
          {(seen ?? []).map((event) => {
            const on = !typed && draft.pattern === event.name;
            return (
              <label
                key={event.name}
                className={Cx.join(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-input border px-3 py-[9px] text-[13px] text-ink has-focus-visible:outline-2 has-focus-visible:outline-brand',
                  on ? 'border-brand bg-brand-bg' : 'border-line hover:border-field',
                )}
              >
                <input
                  type="radio"
                  name="uv-goal-event"
                  value={event.name}
                  checked={on}
                  onChange={() => editor.pickEvent(event.name)}
                  className="sr-only"
                />
                <span className="inline-flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={Cx.join('grid size-3.5 place-items-center rounded-full border-[1.5px]', on ? 'border-brand' : 'border-field')}
                  >
                    <span className={Cx.join('size-1.5 rounded-full', on ? 'bg-brand' : 'bg-transparent')} />
                  </span>
                  <span className="font-mono">{event.name}</span>
                  {taken.has(event.name) ? (
                    <span className="text-[11px] text-muted">
                      <FormattedMessage id="goals.modal.event.taken" />
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-xs text-muted">{NumberFormat.int(event.count)}</span>
              </label>
            );
          })}
          {typed ? (
            <TextField
              label={intl.formatMessage({ id: 'goals.modal.event.other' })}
              value={draft.pattern}
              maxLength={GoalEditorStore.EVENT_MAX}
              autoFocus={draft.customName}
              placeholder={GoalModalCopy.EVENT_PLACEHOLDER}
              className="font-mono"
              onChange={(event) => editor.setPattern(event.target.value)}
              error={patternError}
              hint={intl.formatMessage({ id: 'goals.modal.event.other.hint' })}
            />
          ) : (
            <button
              type="button"
              onClick={editor.typeEventName}
              className="cursor-pointer appearance-none rounded-input border border-dashed border-field bg-transparent px-3 py-[9px] text-left text-[13px] text-muted hover:text-ink"
            >
              <FormattedMessage id="goals.modal.event.typeOther" />
            </button>
          )}
        </div>
        {!typed && patternError ? (
          <span role="alert" className="text-xs text-red">
            {patternError}
          </span>
        ) : null}
        <span className="text-xs text-muted">
          <FormattedMessage id="goals.modal.event.hint" />
        </span>
      </div>
      <div className="flex flex-col gap-2 border-t border-line2 pt-3.5">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-ink">
          <input
            type="checkbox"
            checked={draft.revenue}
            onChange={(event) => editor.setRevenue(event.target.checked)}
            className="size-[18px] cursor-pointer accent-brand"
          />
          <FormattedMessage id="goals.modal.revenue" />
        </label>
        {draft.revenue ? (
          <div className="flex flex-col gap-1.5 pl-7">
            <span className="flex flex-wrap items-center gap-1.5 text-[13px]">
              <FormattedMessage
                id="goals.modal.revenue.read"
                values={{ revenue: <span className="font-mono text-xs">{GoalModalCopy.REVENUE_PROP}</span> }}
              />
              <select
                aria-label={intl.formatMessage({ id: 'goals.modal.revenue.currency' })}
                value={draft.currency}
                onChange={(event) => editor.setCurrency(event.target.value)}
                className={FieldStyle.inline()}
              >
                {GoalEditorStore.CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </span>
            <CodeSnippet code={TrackSnippet.revenue(draft.pattern || undefined, draft.currency)} showCopy={false} />
            <span className="text-xs leading-normal text-muted">
              <FormattedMessage id="goals.modal.revenue.other" />
            </span>
          </div>
        ) : null}
      </div>
    </>
  );
});

/** 页面目标（M4a）：路径通配 + 近 7 天匹配到的页面（`GoalEditorStore.pages`，输入停下 300ms 后查）。 */
const PageFields: React.FC = observer(() => {
  const intl = useIntl();
  const { goalEditor: editor } = useStores();
  const { draft, error, pages } = editor;
  return (
    <>
      <TextField
        label={intl.formatMessage({ id: 'goals.modal.page' })}
        value={draft.pattern}
        placeholder={GoalModalCopy.PAGE_PLACEHOLDER}
        className="font-mono"
        onChange={(event) => editor.setPattern(event.target.value)}
        error={error?.field === 'pattern' ? error.message : null}
        hint={intl.formatMessage(
          { id: 'goals.modal.page.hint' },
          { pattern: GoalModalCopy.PAGE_PLACEHOLDER, match: GoalModalCopy.PAGE_EXAMPLE_MATCH },
        )}
      />
      {pages !== null ? (
        <div className="flex flex-col gap-1 rounded-input bg-line2 px-3 py-2.5 text-[13px]">
          <span className="font-mono text-[10px] tracking-[0.08em] text-muted">
            <FormattedMessage id="goals.modal.page.matches" />
          </span>
          {pages.map((page) => (
            <span key={page.path} className="flex justify-between gap-3">
              <span className="truncate font-mono text-ink">{page.path}</span>
              <span className="font-mono whitespace-nowrap text-muted">
                <FormattedMessage id="goals.modal.page.views" values={{ views: NumberFormat.int(page.count) }} />
              </span>
            </span>
          ))}
          {pages.length === 0 ? (
            <span className="text-muted">
              <FormattedMessage id="goals.modal.page.none" />
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );
});

/** 不译的字：设计稿屏号（弹窗的 `data-screen-label` 兼无障碍名称）、示例事件名 / 路径、属性名。 */
class GoalModalCopy {
  static readonly SCREEN = {
    confirm: 'M4b Delete goal — confirm',
    nameTaken: 'M4c Name taken',
    page: 'M4a New goal · page',
    edit: 'M4 Edit goal',
    event: 'M4 New goal · event',
  } as const;
  static readonly EVENT_PLACEHOLDER = 'signup';
  static readonly PAGE_PLACEHOLDER = '/thank-you*';
  static readonly PAGE_EXAMPLE_MATCH = '/thank-you/pro';
  static readonly REVENUE_PROP = 'revenue';
}
