import { useIntl } from 'react-intl';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';

/**
 * 「What is the conversion rate formula?」（设计稿 T3 `#formula`）：左边两段，右边算式表（名字 · 怎么算 · 网店示例算出来的数）。
 * 计算器本身不进 `.md`，靠这张表把公式写成文字（精选摘要与 AI 摘取都摘「conversion rate formula」这一段）。示例一列由 `ConversionMath` 现算。
 */
const FormulaSection = () => {
  const intl = useIntl();
  return (
    <section id="formula" className="flex flex-wrap items-start gap-x-10 gap-y-6">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3">
        <ToolHeading>{intl.formatMessage({ id: 'tools.rate.formula.title' })}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage({ id: 'tools.rate.formula.p1' })}</p>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage({ id: 'tools.rate.formula.p2' })}</p>
      </div>
      <div className="min-w-0 flex-[1.4_1_520px]">
        <DocsTable
          first="strong"
          head={[
            intl.formatMessage({ id: 'tools.rate.formula.colResult' }),
            intl.formatMessage({ id: 'tools.rate.formula.colHow' }),
            intl.formatMessage({ id: 'tools.rate.formula.colExample' }),
          ]}
          rows={ToolConversionRateContent.formulas(intl).map(([name, how, sample]) => [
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

export default FormulaSection;
