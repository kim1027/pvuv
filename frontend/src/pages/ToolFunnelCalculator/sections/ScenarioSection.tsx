import { useIntl } from 'react-intl';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import SampleLine from '@/layouts/ToolLayout/SampleLine';
import ToolCode from '@/layouts/ToolLayout/ToolCode';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import TryLink from '@/layouts/ToolLayout/TryLink';
import { type FunnelScenario, ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import { useStores } from '@/stores';

/**
 * 正文的一个漏斗配方（设计稿 T2 SCENARIOS，一节一个）：H2 问法 · 一段 · 步骤表（# · 类型 · 匹配什么 · 什么意思）· Steps happen 与理由 |
 * 要发的事件 · SAMPLE 数字 · 小提示 ·「Try these numbers in the calculator ↑」（把这组数填进计算器并跳回首屏）。
 * 步骤类型的叫法用文档的 `docs.funnels.stepType.*`、Steps happen 两项用控制台 M5 的 `funnels.within.*`：同一个界面名字全站一种写法。
 */
const ScenarioSection = ({ scenario }: { scenario: FunnelScenario }) => {
  const { funnelCalc } = useStores();
  const intl = useIntl();
  return (
    <section id={scenario.id} className="flex flex-col gap-[18px] border-t border-line pt-10">
      <ToolHeading wide>{intl.formatMessage(scenario.h2)}</ToolHeading>
      <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3.5">
          <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage(scenario.lead)}</p>
          <DocsTable
            first="index"
            head={[
              intl.formatMessage({ id: 'tools.funnel.scenario.colIndex' }),
              intl.formatMessage({ id: 'tools.funnel.scenario.colStep' }),
              intl.formatMessage({ id: 'tools.funnel.scenario.colMatches' }),
              intl.formatMessage({ id: 'tools.funnel.scenario.colMeans' }),
            ]}
            rows={scenario.steps.map(([kind, match, means], i) => [
              String(i + 1),
              <span key="kind" className="whitespace-nowrap">
                {intl.formatMessage({ id: `docs.funnels.stepType.${kind}` })}
              </span>,
              <span key="match" className="font-mono whitespace-nowrap text-ink">
                {match}
              </span>,
              intl.formatMessage(means),
            ])}
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[13px] text-muted">{intl.formatMessage({ id: 'tools.funnel.scenario.within' })}</span>
            <span className="rounded-full border border-brand bg-brand-bg px-2.5 py-[3px] text-[13px] font-semibold text-brand-soft">
              {intl.formatMessage({ id: `funnels.within.${scenario.within}` })}
            </span>
            <span className="min-w-0 flex-[1_1_240px] text-[13px] leading-normal">{intl.formatMessage(scenario.withinWhy)}</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3">
          <ToolCode
            label={intl.formatMessage({ id: 'tools.funnel.scenario.code' })}
            code={ToolFunnelCalculatorContent.codeOf(scenario, intl)}
          />
          <SampleLine>{ToolFunnelCalculatorContent.numbersLine(scenario.example, intl)}</SampleLine>
          <p className="m-0 text-[13px] leading-relaxed text-muted">{intl.formatMessage(scenario.tip)}</p>
          <TryLink
            target={ToolFunnelCalculatorContent.TOOL_ID}
            onTry={() => funnelCalc.fill(ToolFunnelCalculatorContent.stepsOf(scenario.example, intl))}
          >
            {intl.formatMessage({ id: 'tools.common.tryNumbers' })}
          </TryLink>
        </div>
      </div>
    </section>
  );
};

export default ScenarioSection;
