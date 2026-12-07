import { useIntl } from 'react-intl';
import { FaqList } from '@/components/FaqList';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/** 「Questions about UTM links」：问答列表是共用的 `FaqList`，内容与 FAQPage 结构化数据同源（`ToolUtmBuilderContent.faq`）。 */
const FaqSection = () => {
  const intl = useIntl();
  return (
    <section id="faq" className="flex max-w-[860px] flex-col gap-[18px] border-t border-line pt-10">
      <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{intl.formatMessage({ id: 'tools.utm.faq.title' })}</h2>
      <FaqList items={ToolUtmBuilderContent.faq(intl)} />
    </section>
  );
};

export default FaqSection;
