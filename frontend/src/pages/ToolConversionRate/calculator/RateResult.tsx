import { observer } from 'mobx-react';
import { useId } from 'react';
import { useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { CopyButton } from '@/components/CopyButton';
import { StatBlock } from '@/components/StatBlock';
import { Tag } from '@/components/Tag';
import { RateCalcView } from '@/pages/ToolConversionRate/calculator/rate-calc-view';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';
import { useStores } from '@/stores';

/**
 * 转化率计算器右栏（设计稿 T3 `ConversionRateCard` 的 CONVERSION RATE）：转化率（StatBlock，52px）· 每访客收入与客单价（填了收入时）·
 * 只算真人的估算（填了机器人占比时，蓝色 ESTIMATE）；还出不来时是虚线框 + 还差什么。下面是「Copy results」· Clear · 一句说明、算式小字。
 */
const RateResult = observer(() => {
  const { rateCalc: store } = useStores();
  const intl = useIntl();
  const waitId = useId();
  const math = store.math;
  const result = math.result;
  const wait = math.wait;
  const sample = result ? ToolConversionRateContent.exampleOf(store.fields, intl) : null;
  const revenue = result ? RateCalcView.revenue(result) : null;
  const bots = result ? RateCalcView.bots(result, intl) : null;

  return (
    <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-4">
      <div className="flex items-center justify-between gap-2.5">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.rate.result.kicker' })}</Kicker>
        {sample ? <Tag>{intl.formatMessage({ id: 'tools.common.sampleNumbers' })}</Tag> : null}
      </div>

      {result ? (
        <div className="flex flex-col gap-3.5">
          <StatBlock value={RateCalcView.rate(result)} line={RateCalcView.rateLine(result, intl)} layout="stacked" />
          {revenue ? (
            <dl className="m-0 grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1 rounded-[12px] border border-line bg-ground px-3.5 py-3">
                <dt className="text-xs text-muted">{intl.formatMessage({ id: 'tools.rate.result.perVisitor' })}</dt>
                <dd className="m-0 font-display text-[22px] font-bold text-ink">{revenue.per_visitor}</dd>
              </div>
              <div className="flex flex-col gap-1 rounded-[12px] border border-line bg-ground px-3.5 py-3">
                <dt className="text-xs text-muted">{intl.formatMessage({ id: 'tools.rate.result.averageOrder' })}</dt>
                <dd className="m-0 font-display text-[22px] font-bold text-ink">{revenue.average_order}</dd>
              </div>
            </dl>
          ) : null}
          {bots ? (
            <div className="flex flex-col gap-1.5 rounded-[12px] border border-line px-3.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-[13px] font-semibold text-ink">{intl.formatMessage({ id: 'tools.rate.result.humans' })}</span>
                <Tag>{intl.formatMessage({ id: 'tools.common.estimate' })}</Tag>
              </div>
              <span className="font-display text-[26px] font-bold text-ink">{bots.rate}</span>
              <span className="text-xs leading-relaxed text-muted">{bots.line}</span>
            </div>
          ) : null}
        </div>
      ) : (
        <div
          id={waitId}
          className="box-border flex min-h-[120px] items-center rounded-[12px] border border-dashed border-field p-4 text-[13px] leading-relaxed text-muted"
        >
          {wait ? RateCalcView.waitText(wait, intl) : null}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <CopyButton
          value={result ? RateCalcView.copyText(result, intl) : null}
          label={intl.formatMessage({ id: 'tools.common.copyResults' })}
          copiedMessage={intl.formatMessage({ id: 'tools.rate.result.copied' })}
          failedMessage={intl.formatMessage({ id: 'tools.common.copyFailed' })}
          describedBy={waitId}
        />
        <Button kind="ghost" size="l" onClick={store.clear}>
          {intl.formatMessage({ id: 'tools.common.clear' })}
        </Button>
        <span className="text-xs text-muted">{intl.formatMessage({ id: 'tools.common.inBrowser' })}</span>
      </div>

      <p className="m-0 border-t border-line2 pt-3 text-xs leading-relaxed text-muted">{intl.formatMessage({ id: 'tools.rate.result.foot' })}</p>
    </div>
  );
});

export default RateResult;
