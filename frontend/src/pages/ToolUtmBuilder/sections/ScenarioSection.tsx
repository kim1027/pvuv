import { useIntl } from 'react-intl';
import { ChannelChip } from '@/components/ChannelChip';
import { Kicker } from '@/components/Card';
import { LlmsMarkup } from '@/core/prerender/domain';
import { SiteConfig } from '@/core/site/config';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { ToolUtmBuilderContent, type UtmScenario } from '@/pages/ToolUtmBuilder/content';
import { useStores } from '@/stores';

/**
 * 正文的一个投放场景（设计稿 T1 的 SCENARIOS，一节一个）：H2 问法 · 一段 · 参数表 | 拼好的链接 · 归到的渠道与理由 · 小提示 ·
 * 「Try these values in the builder ↑」（把这组值填进生成器并跳回首屏；没有 JS 时就是一个页内锚点）。
 * 链接由 `UtmLink` 从同一组值拼出（`ToolUtmBuilderContent.linkOf`），与生成器的结果一字不差。字在语言包 `tools.utm.scenario.*`。
 */
const ScenarioSection = ({ scenario }: { scenario: UtmScenario }) => {
  const { utmBuilder } = useStores();
  const intl = useIntl();
  return (
    <section id={scenario.id} className="flex flex-col gap-[18px] border-t border-line pt-10">
      <h2 className="m-0 max-w-[860px] font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{intl.formatMessage(scenario.h2)}</h2>
      <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage(scenario.lead)}</p>
          <DocsTable
            head={[
              intl.formatMessage({ id: 'tools.utm.scenario.colParameter' }),
              intl.formatMessage({ id: 'tools.utm.scenario.colValue' }),
              intl.formatMessage({ id: 'tools.utm.scenario.colWhy' }),
            ]}
            rows={scenario.rows.map(([name, value, why]) => [
              name,
              <span key={name} className="font-mono whitespace-nowrap text-ink">
                {value}
              </span>,
              intl.formatMessage(why),
            ])}
          />
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
          <Kicker tone="muted">{intl.formatMessage({ id: 'tools.utm.scenario.link' })}</Kicker>
          <div className="theme-dark rounded-[12px] border border-line bg-code p-3.5 font-mono text-[12.5px] leading-relaxed break-all text-code-ink">
            {ToolUtmBuilderContent.linkOf(scenario)}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[13px] text-muted">{intl.formatMessage({ id: 'tools.utm.scenario.in' }, { brand: SiteConfig.NAME })}</span>
            <ChannelChip name={scenario.channel} />
            <span className="min-w-0 flex-[1_1_200px] text-[13px] leading-normal">{intl.formatMessage(scenario.reason)}</span>
          </div>
          <p className="m-0 text-[13px] leading-relaxed text-muted">{intl.formatMessage(scenario.tip)}</p>
          <a
            href={`#${ToolUtmBuilderContent.TOOL_ID}`}
            onClick={() => utmBuilder.fill(scenario.values)}
            {...LlmsMarkup.SKIP}
            className="inline-flex min-h-10 items-center self-start rounded-input border border-field px-3.5 text-[13px] font-semibold text-ink no-underline hover:border-brand hover:text-ink"
          >
            {intl.formatMessage({ id: 'tools.utm.scenario.try' })}
          </a>
        </div>
      </div>
    </section>
  );
};

export default ScenarioSection;
