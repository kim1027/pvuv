import type React from 'react';
import { useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import type { DocsPath } from '@/core/docs/domain';
import { Link } from '@/core/router';
import type { ToolPath } from '@/core/tools/tool-catalog';

/** 一张「Related」卡：去向 · 标题（锚文本带对方的主词）· 一句说明。字由各页格式化好传进来。 */
export interface ToolRelatedCard {
  readonly to: DocsPath | ToolPath | '/';
  readonly title: string;
  readonly text: React.ReactNode;
}

/**
 * 卡片网格的列宽下限：设计稿 T1 是 260（三张卡），T2–T4 是 240。两种都照原样保留，免得 T1 在 750–810 宽之间换行的位置变掉；
 * 类名写成完整字面量（Tailwind 只认源码里出现的完整类名，拼出来的不生成）。
 */
class RelatedGrid {
  static readonly NARROW = 'grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5';
  static readonly WIDE = 'grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5';
}

/**
 * 工具页的「Related」卡片（设计稿 T1–T4 同一种）：链出文档、别的工具页与首页，卡上的字带对方的主词（不用目录短名）。
 * 不用文档的 `RelatedDocs`：那个按文档目录的相关表取、只链文档。2026-12-07 随 T2 抽出，同日 T1 也迁过来（原 `RelatedSection`）。
 *
 * @param cards 各卡，顺序即页面顺序
 * @param wide 卡的最小宽度用 260（T1 设计稿）；缺省 240
 */
const ToolRelated: React.FC<{ cards: readonly ToolRelatedCard[]; wide?: boolean }> = ({ cards, wide }) => {
  const intl = useIntl();
  return (
    <section aria-labelledby="related" className="flex flex-col gap-3">
      <span id="related">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.common.related' })}</Kicker>
      </span>
      <div className={wide ? RelatedGrid.WIDE : RelatedGrid.NARROW}>
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface p-4 no-underline hover:border-brand"
          >
            <span className="text-[15px] font-semibold text-ink">{card.title}</span>
            <span className="text-[13px] leading-normal text-muted">{card.text}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ToolRelated;
