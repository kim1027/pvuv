import { FaqList } from '@/components/FaqList';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/** 「Questions about UTM links」：问答列表是共用的 `FaqList`，内容与 FAQPage 结构化数据同源（`ToolUtmBuilderContent.FAQ`）。 */
const FaqSection = () => (
  <section id="faq" className="flex max-w-[860px] flex-col gap-[18px] border-t border-line pt-10">
    <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">Questions about UTM links</h2>
    <FaqList items={ToolUtmBuilderContent.FAQ} />
  </section>
);

export default FaqSection;
