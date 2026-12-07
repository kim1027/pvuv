import { observer } from 'mobx-react';
import { useId } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { CopyButton } from '@/components/CopyButton';
import { StatBlock } from '@/components/StatBlock';
import { StepBars } from '@/components/StepBars';
import { Tag } from '@/components/Tag';
import { SiteConfig } from '@/core/site/config';
import { FunnelCalcView } from '@/pages/ToolFunnelCalculator/calculator/funnel-calc-view';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import { useStores } from '@/stores';

/**
 * 漏斗计算器右栏（设计稿 T2 `FunnelCalcCard` 的 RESULT）：整体转化（StatBlock）· 流失最多的一段 · 各步（StepBars）；
 * 还出不来时是虚线框 + 还差什么（`FunnelWait`）。下面是这一屏唯一的主按钮「Copy results」· Clear · 一句说明，最底下是算式小字。
 * 计算器里正是某个示例原样时，RESULT 旁标蓝色 SAMPLE NUMBERS（KitV2 10：示意数字要标出来）。
 */
const FunnelResult = observer(() => {
  const { funnelCalc: store } = useStores();
  const intl = useIntl();
  const waitId = useId();
  const math = store.math;
  const result = math.result;
  const wait = math.wait;
  const sample = result ? ToolFunnelCalculatorContent.exampleOf(store.steps, intl) : null;
  const biggest = result ? FunnelCalcView.biggest(result, store.steps, intl) : null;

  return (
    <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.funnel.result.kicker' })}</Kicker>
        {sample ? <Tag>{intl.formatMessage({ id: 'tools.common.sampleNumbers' })}</Tag> : null}
      </div>

      {result ? (
        <div className="flex flex-col gap-4">
          <StatBlock value={FunnelCalcView.overall(result)} line={FunnelCalcView.overallLine(result, intl)} layout="inline" />
          {biggest ? (
            <p className="m-0 text-sm leading-normal">
              <FormattedMessage id="tools.funnel.result.biggest" values={biggest} />
            </p>
          ) : null}
          <StepBars
            bars={FunnelCalcView.bars(result, store.steps, intl)}
            biggestLabel={intl.formatMessage({ id: 'tools.funnel.result.biggestTag' })}
          />
        </div>
      ) : (
        <div id={waitId} className="min-h-[76px] rounded-[12px] border border-dashed border-field p-3.5 text-[13px] leading-relaxed text-muted">
          {wait ? FunnelCalcView.waitText(wait, intl) : null}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <CopyButton
          value={result ? FunnelCalcView.copyText(result, store.steps, intl) : null}
          label={intl.formatMessage({ id: 'tools.common.copyResults' })}
          copiedMessage={intl.formatMessage({ id: 'tools.funnel.result.copied' })}
          failedMessage={intl.formatMessage({ id: 'tools.common.copyFailed' })}
          describedBy={waitId}
        />
        <Button kind="ghost" size="l" onClick={store.clear}>
          {intl.formatMessage({ id: 'tools.common.clear' })}
        </Button>
        <span className="text-xs text-muted">{intl.formatMessage({ id: 'tools.common.inBrowser' })}</span>
      </div>

      <p className="m-0 border-t border-line2 pt-3 text-xs leading-relaxed text-muted">
        {intl.formatMessage({ id: 'tools.funnel.result.foot' }, { brand: SiteConfig.NAME })}
      </p>
    </div>
  );
});

export default FunnelResult;
