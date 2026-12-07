import { observer } from 'mobx-react';
import type React from 'react';
import { useId } from 'react';
import { useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { FieldStyle } from '@/components/Field';
import { HintNote } from '@/components/HintNote';
import { QuickPicks } from '@/components/QuickPicks';
import type { FunnelCalcStep } from '@/core/tools/domain';
import { Cx } from '@/core/ui/cx';
import { FunnelCalcView } from '@/pages/ToolFunnelCalculator/calculator/funnel-calc-view';
import { type FunnelExampleKey, ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import { useStores } from '@/stores';

/** 输入框共用的属性：人数与名字都不要拼写检查与自动填充。 */
class StepInput {
  static readonly PROPS = { autoComplete: 'off', spellCheck: false } as const;
  /**
   * 人数框的占位示例（设计稿 `countPh`，与第一个示例漏斗同一组）；第五行起是 0。是数字不是文案，按页面语言写千分位。
   * 写成常量而不是 JSX 字面量：`no-hardcoded-jsx-text` 拦 `placeholder` 的字面量。
   */
  static readonly COUNT_PLACEHOLDERS = ToolFunnelCalculatorContent.EXAMPLES.checkout.counts;
  /** 名字框的占位示例只有前四行有（语言包 `tools.funnel.card.placeholder.1–4`）；第五行起用「Step n」。 */
  static readonly NAMED_PLACEHOLDERS = 4;
}

/**
 * 一行：编号 · 名字 · 人数 · ✕，下面是这一行的红字（T2a / T2e）或琥珀色提示（T2b）。
 * 两个框没有可见标签（设计稿：编号就是标签），用视觉隐藏的 `<label>` 给读屏。
 */
const StepRow: React.FC<{ index: number; step: FunnelCalcStep }> = observer(({ index, step }) => {
  const { funnelCalc: store } = useStores();
  const intl = useIntl();
  const id = useId();
  const n = index + 1;
  const math = store.math;
  const issue = math.issue(index);
  const error = FunnelCalcView.errorText(issue, intl);
  const grew = issue?.kind === 'grew' ? issue : null;
  const noteId = `${id}-note`;

  return (
    <li className="flex flex-col gap-1.5">
      <div className="grid grid-cols-[28px_minmax(0,1.5fr)_minmax(0,1fr)_36px] items-center gap-2.5">
        <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-line2 font-mono text-xs text-ink">
          {n}
        </span>
        <label htmlFor={`${id}-name`} className="sr-only">
          {intl.formatMessage({ id: 'tools.funnel.card.nameLabel' }, { n })}
        </label>
        <input
          id={`${id}-name`}
          type="text"
          value={step.name}
          onChange={(e) => store.set(index, 'name', e.target.value)}
          placeholder={
            index < StepInput.NAMED_PLACEHOLDERS
              ? intl.formatMessage({ id: `tools.funnel.card.placeholder.${n}` })
              : intl.formatMessage({ id: 'tools.funnel.card.stepName' }, { n })
          }
          className={Cx.join(FieldStyle.control(), 'min-h-11')}
          {...StepInput.PROPS}
        />
        <label htmlFor={`${id}-count`} className="sr-only">
          {intl.formatMessage({ id: 'tools.funnel.card.countLabel' }, { n })}
        </label>
        <input
          id={`${id}-count`}
          type="text"
          inputMode="numeric"
          value={step.count}
          onChange={(e) => store.set(index, 'count', e.target.value)}
          placeholder={intl.formatNumber(StepInput.COUNT_PLACEHOLDERS[index] ?? 0)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || grew ? noteId : undefined}
          className={Cx.join(FieldStyle.control(error, Boolean(grew)), 'min-h-11 text-right font-mono')}
          {...StepInput.PROPS}
        />
        <button
          type="button"
          onClick={() => store.remove(index)}
          aria-label={intl.formatMessage({ id: 'tools.funnel.card.remove' }, { n })}
          aria-disabled={math.canRemove ? undefined : true}
          className="grid size-9 cursor-pointer place-items-center rounded-input border-0 bg-transparent text-[13px] text-muted hover:bg-line2 hover:text-ink aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:bg-transparent"
        >
          ✕
        </button>
      </div>
      {error ? (
        <span id={noteId} role="alert" className="ml-[38px] text-xs leading-normal text-red">
          {error}
        </span>
      ) : null}
      {grew ? (
        <div className="ml-[38px]">
          <HintNote
            id={noteId}
            title={intl.formatMessage(
              { id: 'tools.funnel.grew.title' },
              { n, count: intl.formatNumber(grew.count), previous: index, previousCount: intl.formatNumber(grew.previous) },
            )}
          >
            {intl.formatMessage({ id: 'tools.funnel.grew.text' }, { previous: index })}
          </HintNote>
        </div>
      ) : null}
    </li>
  );
});

/**
 * 漏斗计算器左栏（设计稿 T2 `FunnelCalcCard`）：YOUR STEPS · IN ORDER · 各行 ·「+ Add step」与几步了 ·「Try an example:」四个示例。
 * 值都在 `FunnelCalcStore`，这里只画。
 */
const FunnelStepsForm = observer(() => {
  const { funnelCalc: store } = useStores();
  const intl = useIntl();
  const math = store.math;
  const example = ToolFunnelCalculatorContent.exampleOf(store.steps, intl);

  return (
    <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.funnel.card.steps' })}</Kicker>
        <span className="text-xs text-muted">{intl.formatMessage({ id: 'tools.funnel.card.stepsHint' })}</span>
      </div>

      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {store.steps.map((step, index) => (
          // 行的位置就是它的身份：删一行时后面的行整体前移，编号与标签跟着变，正是设计稿的样子
          // biome-ignore lint/suspicious/noArrayIndexKey: 见上
          <StepRow key={index} index={index} step={step} />
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={store.add}
          aria-disabled={math.full ? true : undefined}
          className="min-h-10 cursor-pointer rounded-input border border-field bg-surface px-3.5 text-sm font-semibold text-ink hover:bg-line2 aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:hover:bg-surface"
        >
          {intl.formatMessage({ id: 'tools.funnel.card.add' })}
        </button>
        <span className="text-xs leading-normal text-muted">{FunnelCalcView.addNote(store.steps.length, intl)}</span>
      </div>

      <div className="border-t border-line2 pt-3">
        <QuickPicks
          label={intl.formatMessage({ id: 'tools.common.tryExample' })}
          groupLabel={intl.formatMessage({ id: 'tools.common.tryExampleGroup' })}
          options={ToolFunnelCalculatorContent.PICKS}
          value={example}
          textOf={(key) => intl.formatMessage(ToolFunnelCalculatorContent.EXAMPLES[key as FunnelExampleKey].label)}
          onPick={(key) =>
            store.fill(ToolFunnelCalculatorContent.stepsOf(ToolFunnelCalculatorContent.EXAMPLES[key as FunnelExampleKey], intl))
          }
        />
      </div>
    </div>
  );
});

export default FunnelStepsForm;
