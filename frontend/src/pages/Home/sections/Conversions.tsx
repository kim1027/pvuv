import { Link } from '@tanstack/react-router';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';
import { SiteConfig } from '@/core/site/config';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/**
 * 四张转化卡（设计稿 01 Home #conversions，2026-12-07）：每张链到讲它的文档，锚文本带词（track conversion goals ·
 * build a conversion funnel · retention cohorts for logged-in users）。
 *
 * 与设计稿的出入：
 * - 设计稿的漏斗文档地址写成 `/docs/build-conversion-funnel`，实际发布的是 `/docs/set-up-conversion-funnel`（地址发布后不改），以 `DocsCatalog` 为准；
 * - 设计稿整张卡是一个 `<a>`：那样锚文本是整张卡的字。这里链接只包住最后一行（锚文本就是那几个词），
 *   再用 `after:` 伪元素铺满卡片，整张仍可点。
 * - Revenue 那张带 `#revenue`：Goals 文档「How do I send revenue with an event?」一节的锚点（`DocsGoalsContent.REVENUE_ID`，
 *   发布后不改；页面之间不互相引用，所以写字面量）。
 */
class ConversionCards {
  static readonly CARDS: ReadonlyArray<{ title: string; text: string; link: string; to: DocsPath; hash?: string }> = [
    {
      title: 'Goals',
      text: 'Any event or page becomes a goal with its own conversion rate, by source and campaign.',
      link: 'Track conversion goals →',
      to: DocsCatalog.GOALS.path,
    },
    {
      title: 'Revenue',
      text: 'Send an amount with an event and see revenue per goal and per source — human purchases only.',
      link: 'Track revenue →',
      to: DocsCatalog.GOALS.path,
      hash: 'revenue',
    },
    {
      title: 'Funnels',
      text: 'Line up the steps from landing to purchase and see how many people drop off at each one.',
      link: 'Build a conversion funnel →',
      to: DocsCatalog.FUNNELS.path,
    },
    {
      title: 'Retention',
      text: 'Weekly cohorts show who comes back — by visitor, or by your own user id once people sign in.',
      link: 'Retention cohorts for logged-in users →',
      to: DocsCatalog.USERS.path,
    },
  ];
}

/** 「How do I track conversions and revenue?」：导语一句写清转化率的口径（只算真人），下面四张卡。 */
const Conversions = () => (
  <section id="conversions" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-16">
    <SectionHeading
      kicker="Conversions"
      title="How do I track conversions and revenue?"
      lead={`Pick the page or event that means “it worked”, and ${SiteConfig.NAME} counts the human visitors who reached it. A conversion rate is converted human visitors ÷ human visitors, so bot signups and fake checkouts never lift it.`}
    />
    <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
      {ConversionCards.CARDS.map((card) => (
        <div
          key={card.title}
          className="relative flex flex-col gap-2.5 rounded-card border border-line bg-surface p-6 transition-colors hover:border-brand"
        >
          <h3 className="m-0 font-display text-xl font-bold text-ink">{card.title}</h3>
          <p className="m-0 flex-auto text-sm leading-relaxed">{card.text}</p>
          <Link
            to={card.to}
            hash={card.hash}
            className="text-sm font-semibold no-underline after:absolute after:inset-0 after:rounded-card after:content-['']"
          >
            {card.link}
          </Link>
        </div>
      ))}
    </div>
  </section>
);

export default Conversions;
