import { useIntl } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import SampleLine from '@/layouts/ToolLayout/SampleLine';
import ToolCode from '@/layouts/ToolLayout/ToolCode';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import TryLink from '@/layouts/ToolLayout/TryLink';
import { type RateScenario, ToolConversionRateContent } from '@/pages/ToolConversionRate/content';
import { useStores } from '@/stores';

/**
 * 正文的一个目标配方（设计稿 T3 SCENARIOS，一节一个）：H2 问法 · 一段 · 目标设置表（照控制台 M4 的叫法）|
 * 要发的事件或要匹配的路径 · SAMPLE 数字 · 小提示 ·「Try these numbers in the calculator ↑」。
 */
const ScenarioSection = ({ scenario }: { scenario: RateScenario }) => {
  const { rateCalc } = useStores();
  const intl = useIntl();
  return (
    <section id={scenario.id} className="flex flex-col gap-[18px] border-t border-line pt-10">
      <ToolHeading wide>{intl.formatMessage(scenario.h2)}</ToolHeading>
      <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage(scenario.lead, { brand: SiteConfig.NAME })}</p>
          <DocsTable
            first="muted"
            head={[intl.formatMessage({ id: 'tools.rate.scenario.colSetting' }), intl.formatMessage({ id: 'tools.rate.scenario.colValue' })]}
            rows={scenario.rows.map(([setting, value]) => [
              intl.formatMessage(setting),
              <span key="value" className="font-mono text-ink">
                {'code' in value ? value.code : intl.formatMessage(value.text, value.values)}
              </span>,
            ])}
          />
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
          <ToolCode label={intl.formatMessage(scenario.codeLabel)} code={scenario.code} />
          <SampleLine>{ToolConversionRateContent.numbersLine(scenario.example, intl)}</SampleLine>
          <p className="m-0 text-[13px] leading-relaxed text-muted">{intl.formatMessage(scenario.tip)}</p>
          <TryLink
            target={ToolConversionRateContent.TOOL_ID}
            onTry={() => rateCalc.fill(ToolConversionRateContent.fieldsOf(scenario.example, intl))}
          >
            {intl.formatMessage({ id: 'tools.common.tryNumbers' })}
          </TryLink>
        </div>
      </div>
    </section>
  );
};

export default ScenarioSection;
