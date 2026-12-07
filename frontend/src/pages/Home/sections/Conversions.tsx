import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/**
 * 四张转化卡（设计稿 01 Home #conversions，2026-12-07）：每张链到讲它的文档，锚文本带词（track conversion goals ·
 * build a conversion funnel · retention cohorts for logged-in users）。文案在语言包 `home.conversions.<卡>.*`。
 *
 * 与设计稿的出入：
 * - 设计稿的漏斗文档地址写成 `/docs/build-conversion-funnel`，实际发布的是 `/docs/set-up-conversion-funnel`（地址发布后不改），以 `DocsCatalog` 为准；
 * - 设计稿整张卡是一个 `<a>`：那样锚文本是整张卡的字。这里链接只包住最后一行（锚文本就是那几个词），
 *   再用 `after:` 伪元素铺满卡片，整张仍可点。
 * - Revenue 那张带 `#revenue`：Goals 文档「How do I send revenue with an event?」一节的锚点（`DocsGoalsContent.REVENUE_ID`，
 *   发布后不改；页面之间不互相引用，所以写字面量）。
 */
class ConversionCards {
  static readonly CARDS: ReadonlyArray<{ key: string; to: DocsPath; hash?: string }> = [
    { key: 'goals', to: DocsCatalog.GOALS.path },
    { key: 'revenue', to: DocsCatalog.GOALS.path, hash: 'revenue' },
    { key: 'funnels', to: DocsCatalog.FUNNELS.path },
    { key: 'retention', to: DocsCatalog.USERS.path },
  ];
}

/**
 * 「How do I track conversions and revenue?」：导语一句写清转化率的口径（只算真人），下面四张卡。
 * 卡下一行 muted 小字链到两张计算器工具页（设计稿 01 link slot → T2 / T3，2026-12-07）：首页给工具页一条带主词的入链。
 */
const Conversions = () => {
  const intl = useIntl();
  return (
    <section id="conversions" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-16">
      <SectionHeading
        kicker={intl.formatMessage({ id: 'home.conversions.kicker' })}
        title={intl.formatMessage({ id: 'home.conversions.title' })}
        lead={intl.formatMessage({ id: 'home.conversions.lead' }, { brand: SiteConfig.NAME })}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
        {ConversionCards.CARDS.map((card) => (
          <div
            key={card.key}
            className="relative flex flex-col gap-2.5 rounded-card border border-line bg-surface p-6 transition-colors hover:border-brand"
          >
            <h3 className="m-0 font-display text-xl font-bold text-ink">{intl.formatMessage({ id: `home.conversions.${card.key}.title` })}</h3>
            <p className="m-0 flex-auto text-sm leading-relaxed">{intl.formatMessage({ id: `home.conversions.${card.key}.text` })}</p>
            <Link
              to={card.to}
              hash={card.hash}
              className="text-sm font-semibold no-underline after:absolute after:inset-0 after:rounded-card after:content-['']"
            >
              {intl.formatMessage({ id: `home.conversions.${card.key}.link` })}
            </Link>
          </div>
        ))}
      </div>
      <p className="m-0 text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="home.conversions.toolsLine"
          values={{
            rate: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.RATE_CALCULATOR.path}>{chunks}</Link>,
            funnel: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.FUNNEL_CALCULATOR.path}>{chunks}</Link>,
          }}
        />
      </p>
    </section>
  );
};

export default Conversions;
