import { FormattedMessage, useIntl } from 'react-intl';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';

/**
 * 「How is funnel drop-off calculated?」（设计稿 T2 `#formulas`）：左边两段 + 一句小字，右边算式表（名字 · 怎么算 · 结账示例算出来的数）。
 * 计算器本身不进 `.md`，靠这张表把算法写成文字（GEO：问「drop-off rate 怎么算」时 AI 摘这一段）。示例一列由 `FunnelMath` 现算。
 */
const FormulasSection = () => {
  const intl = useIntl();
  return (
    <section id="formulas" className="flex flex-wrap items-start gap-x-10 gap-y-6">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3">
        <ToolHeading>{intl.formatMessage({ id: 'tools.funnel.formulas.title' })}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage({ id: 'tools.funnel.formulas.p1' })}</p>
        <p className="m-0 text-[15px] leading-[1.7]">
          <FormattedMessage id="tools.funnel.formulas.p2" />
        </p>
        <p className="m-0 text-sm leading-relaxed text-muted">{intl.formatMessage({ id: 'tools.funnel.formulas.p3' })}</p>
      </div>
      <div className="min-w-0 flex-[1.4_1_520px]">
        <DocsTable
          first="strong"
          head={[
            intl.formatMessage({ id: 'tools.funnel.formulas.colResult' }),
            intl.formatMessage({ id: 'tools.funnel.formulas.colHow' }),
            intl.formatMessage({ id: 'tools.funnel.formulas.colSample' }),
          ]}
          rows={ToolFunnelCalculatorContent.formulas(intl).map(([name, how, sample]) => [
            name,
            how,
            <span key={name} className="font-mono whitespace-nowrap text-ink">
              {sample}
            </span>,
          ])}
        />
      </div>
    </section>
  );
};

export default FormulasSection;
