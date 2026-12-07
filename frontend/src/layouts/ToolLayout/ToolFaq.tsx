import type React from 'react';
import { FaqList } from '@/components/FaqList';
import type { FaqItem } from '@/core/site/structured-data';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

/**
 * 工具页「Questions about …」（设计稿 T1–T4 `#faq`）：问答列表是共用的 `FaqList`；`items` 必须与这一页 FAQPage 结构化数据是同一份
 * （各页 `content.ts` 的 `faq(intl)`，页面与 `head()` 都从它取）。
 */
const ToolFaq: React.FC<{ title: string; items: readonly FaqItem[] }> = ({ title, items }) => (
  <section id="faq" className="flex max-w-[860px] flex-col gap-[18px] border-t border-line pt-10">
    <ToolHeading>{title}</ToolHeading>
    <FaqList items={items} />
  </section>
);

export default ToolFaq;
