import { observer } from 'mobx-react';
import type React from 'react';
import { useId, useState } from 'react';
import { useIntl } from 'react-intl';
import { FieldStyle, TextField } from '@/components/Field';
import { HintNote } from '@/components/HintNote';
import { QuickPicks } from '@/components/QuickPicks';
import { SiteConfig } from '@/core/site/config';
import type { RateCalcFields } from '@/core/tools/domain';
import { Cx } from '@/core/ui/cx';
import { RateCalcView } from '@/pages/ToolConversionRate/calculator/rate-calc-view';
import { type RateExampleKey, ToolConversionRateContent } from '@/pages/ToolConversionRate/content';
import { useStores } from '@/stores';

/** 输入框共用的属性与占位示例。 */
class RateInput {
  static readonly PROPS = { autoComplete: 'off', spellCheck: false } as const;
  /**
   * 占位示例（设计稿：网店示例那一组）。写成常量而不是 JSX 字面量：`no-hardcoded-jsx-text` 拦 `placeholder` 的字面量；
   * 数字按页面语言写千分位，在组件里格式化。
   */
  static readonly PLACEHOLDER = { visitors: 6666, conversions: 212, revenue: 1653, currency: 'USD', bots: 25 } as const;
}

/**
 * 两个可选的折叠组（收入 · 机器人占比，设计稿 `details.cr-opt`）：空着时折起来，填了值（示例填进来）时展开；用户自己点开的不被收回
 * （清空也不收，免得边删边跳）；「Clear」把值清空后收起。
 *
 * 不把 `open` 只绑在「有没有值」上：那样用户点开一个空组、一开始打字它还开着，删到空时就突然收起来了。
 */
const OptionalGroup: React.FC<{ title: string; hint: string; filled: boolean; children: React.ReactNode }> = ({
  title,
  hint,
  filled,
  children,
}) => {
  const [opened, setOpened] = useState(false);
  return (
    <details
      open={filled || opened}
      // 只记用户自己点开的：因为有值而被展开时 `toggle` 也会触发，那次不记，否则「Clear」之后收不回去
      onToggle={(e) => setOpened(e.currentTarget.open && !filled)}
      className="group border-t border-line2 pt-3"
    >
      <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 text-[13px] font-semibold text-brand-text [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="font-mono transition-transform group-open:rotate-45">
          +
        </span>
        {title} <span className="font-normal text-muted">{hint}</span>
      </summary>
      <div className="pt-2.5">{children}</div>
    </details>
  );
};

/**
 * 转化率计算器左栏（设计稿 T3 `ConversionRateCard`）：访客 · 转化（必填，红字时藏起说明）· 转化多于访客的琥珀色提示（T3b）·
 * 收入（可选）· 机器人占比（可选）·「Try an example:」四个示例。值都在 `RateCalcStore`，这里只画。
 */
const RateFieldsForm = observer(() => {
  const { rateCalc: store } = useStores();
  const intl = useIntl();
  const moreId = useId();
  const botsId = useId();
  const math = store.math;
  const fields = store.fields;
  const result = math.result;
  const example = ToolConversionRateContent.exampleOf(fields, intl);
  const brand = { brand: SiteConfig.NAME };

  const bind = (key: keyof RateCalcFields) => ({
    value: fields[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => store.set(key, e.target.value),
  });
  const required = (id: string) => (
    <>
      {intl.formatMessage({ id })} <span className="font-normal text-muted">{intl.formatMessage({ id: 'tools.rate.card.required' })}</span>
    </>
  );
  const visitorsError = RateCalcView.errorText(math.visitorsIssue, intl);
  const conversionsError = RateCalcView.errorText(math.conversionsIssue, intl);
  const revenueError = RateCalcView.errorText(math.revenueIssue, intl, true);
  const currencyError = RateCalcView.errorText(math.currencyIssue, intl);
  const botsError = RateCalcView.errorText(math.botsIssue, intl);

  return (
    <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <TextField
          label={required('tools.rate.card.visitors')}
          inputMode="numeric"
          placeholder={intl.formatNumber(RateInput.PLACEHOLDER.visitors)}
          error={visitorsError}
          hint={visitorsError ? undefined : intl.formatMessage({ id: 'tools.rate.card.visitorsHint' })}
          className="text-right font-mono"
          {...RateInput.PROPS}
          {...bind('visitors')}
        />
        <TextField
          label={required('tools.rate.card.conversions')}
          inputMode="numeric"
          placeholder={intl.formatNumber(RateInput.PLACEHOLDER.conversions)}
          error={conversionsError}
          warn={Boolean(result?.more_than_visitors)}
          hint={conversionsError ? undefined : intl.formatMessage({ id: 'tools.rate.card.conversionsHint' })}
          className="text-right font-mono"
          {...RateInput.PROPS}
          {...bind('conversions')}
        />
      </div>

      {result?.more_than_visitors ? (
        <HintNote id={moreId} title={intl.formatMessage({ id: 'tools.rate.more.title' })}>
          {intl.formatMessage({ id: 'tools.rate.more.text' }, brand)}
        </HintNote>
      ) : null}

      <OptionalGroup
        title={intl.formatMessage({ id: 'tools.rate.card.revenueGroup' })}
        hint={intl.formatMessage({ id: 'tools.rate.card.revenueGroupHint' })}
        filled={Boolean(fields.revenue.trim())}
      >
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
          <TextField
            label={intl.formatMessage({ id: 'tools.rate.card.revenue' })}
            inputMode="decimal"
            placeholder={intl.formatNumber(RateInput.PLACEHOLDER.revenue)}
            error={revenueError}
            hint={revenueError ? undefined : intl.formatMessage({ id: 'tools.rate.card.revenueHint' })}
            className="font-mono"
            {...RateInput.PROPS}
            {...bind('revenue')}
          />
          <TextField
            label={intl.formatMessage({ id: 'tools.rate.card.currency' })}
            placeholder={RateInput.PLACEHOLDER.currency}
            maxLength={3}
            error={currencyError}
            hint={currencyError ? undefined : intl.formatMessage({ id: 'tools.rate.card.currencyHint' })}
            className="font-mono uppercase"
            {...RateInput.PROPS}
            {...bind('currency')}
          />
        </div>
      </OptionalGroup>

      <OptionalGroup
        title={intl.formatMessage({ id: 'tools.rate.card.botsGroup' })}
        hint={intl.formatMessage({ id: 'tools.rate.card.botsGroupHint' })}
        filled={Boolean(fields.bots.trim())}
      >
        {/* 不用 TextField：输入框后面跟一个「%」，框只有 110px 宽（设计稿） */}
        <div className="flex max-w-[260px] flex-col gap-1.5">
          <label htmlFor={botsId} className="text-[13px] font-semibold text-ink">
            {intl.formatMessage({ id: 'tools.rate.card.bots' })}
          </label>
          <div className="flex items-center gap-2">
            <input
              id={botsId}
              type="text"
              inputMode="decimal"
              placeholder={String(RateInput.PLACEHOLDER.bots)}
              aria-invalid={botsError ? true : undefined}
              aria-describedby={`${botsId}-note`}
              className={Cx.join(FieldStyle.control(botsError), 'min-h-11 w-[110px] text-right font-mono')}
              {...RateInput.PROPS}
              {...bind('bots')}
            />
            <span aria-hidden="true" className="font-mono text-muted">
              %
            </span>
          </div>
          {botsError ? (
            <span id={`${botsId}-note`} role="alert" className="text-xs text-red">
              {botsError}
            </span>
          ) : (
            <span id={`${botsId}-note`} className="text-xs leading-normal text-muted">
              {intl.formatMessage({ id: 'tools.rate.card.botsHint' }, brand)}
            </span>
          )}
        </div>
      </OptionalGroup>

      <div className="border-t border-line2 pt-3">
        <QuickPicks
          label={intl.formatMessage({ id: 'tools.common.tryExample' })}
          groupLabel={intl.formatMessage({ id: 'tools.common.tryExampleGroup' })}
          options={ToolConversionRateContent.PICKS}
          value={example}
          textOf={(key) => intl.formatMessage(ToolConversionRateContent.EXAMPLES[key as RateExampleKey].label)}
          onPick={(key) => store.fill(ToolConversionRateContent.fieldsOf(ToolConversionRateContent.EXAMPLES[key as RateExampleKey], intl))}
        />
      </div>
    </div>
  );
});

export default RateFieldsForm;
