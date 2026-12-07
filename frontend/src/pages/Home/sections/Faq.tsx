import { FaqList } from '@/components/FaqList';
import { HomeContent } from '@/pages/Home/content';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/** FAQ：问答列表是共用的 `FaqList`，内容与 FAQPage 结构化数据同源（`HomeContent.FAQ`）。 */
const Faq = () => (
  <section id="faq" className="mx-auto flex max-w-[860px] flex-col gap-6 px-6 py-16">
    {/* 2026-12-07 改版：读者不再只是出版商（publishers），标题改成「Questions people ask」 */}
    <SectionHeading kicker="FAQ" title="Questions people ask" />
    <FaqList items={HomeContent.FAQ} />
  </section>
);

export default Faq;
