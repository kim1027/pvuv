import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Tag } from '@/components/Tag';

/**
 * 文档里的一节：问句形式的 H2（长尾词就放在这里）+ 正文。`soon` 在标题旁挂 SOON（还没有我们推荐的做法）。
 * 正文段落与直接子级列表的字号行距在这里统一给（`[&>p]` / `[&>ul]` / `[&>ol]`，2026-12-07 五篇文档共用后收进来），
 * 各节只写内容；灰色小注用 `DocNote`，表格用 `DocsTable`。
 * `title` 由各节从语言包取好再传进来（2026-12-07 i18n 第 1 期）。
 */
const DocSection: React.FC<{ id: string; title: string; soon?: boolean; children: React.ReactNode }> = ({ id, title, soon, children }) => (
  <section
    id={id}
    className="flex flex-col gap-3.5 [&>p]:m-0 [&>p]:text-[15px] [&>p]:leading-[1.7] [&>ol]:m-0 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:text-[15px] [&>ol]:leading-[1.8] [&>ul]:m-0 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:text-[15px] [&>ul]:leading-[1.8]"
  >
    <div className="flex flex-wrap items-center gap-2.5">
      <h2 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em] text-ink">{title}</h2>
      {soon ? (
        <Tag>
          <FormattedMessage id="docs.layout.soon" />
        </Tag>
      ) : null}
    </div>
    {children}
  </section>
);

export default DocSection;
