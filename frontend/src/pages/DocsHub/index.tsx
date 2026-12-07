import { DocsCatalog } from '@/core/docs/docs-catalog';
import { DateFormat } from '@/core/format/number-format';
import EndCta from '@/layouts/DocsLayout/EndCta';
import PublicLayout from '@/layouts/PublicLayout';
import GuideCard from '@/pages/DocsHub/GuideCard';
import { DocsHubSeo } from '@/pages/DocsHub/seo';

/**
 * 文档总览 `/docs`（设计稿 06h，2026-12-07 用户「加上一下内页，分别说明，每个功能点，如何使用」→ 按任务分 5 页 + 这一页）。
 * 页头「Docs」落在这里：唯一的 H1 + 首段直接回答「Uvmeter 能量什么、从哪开始」（首句带品牌），下面五张卡，安装指南在最前、占满一行。
 * 刻意没做（设计稿 06h）：搜索框（才五篇）、左侧导航（DOCS 导航在各篇文章里）、FAQPage（首页那组是唯一一组产品问答）。
 * 唯一的主按钮是结尾卡（与各篇文章同一张）。
 */
const DocsHub = () => {
  const [first, ...rest] = DocsCatalog.ARTICLES;
  return (
    <PublicLayout current="docs">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-10 px-6 pt-10 pb-[72px]">
        <header className="flex max-w-[760px] flex-col gap-3.5">
          <h1 className="m-0 font-display text-[44px] leading-[1.08] font-bold tracking-[-0.03em] text-ink max-md:text-[34px]">{DocsHubSeo.H1}</h1>
          <p className="m-0 text-[17px] leading-[1.65]">
            In Uvmeter, you can measure how many real people visit your site, where they come from, what they convert on and whether they come
            back, with bots and crawlers counted apart. Start by adding the script to your site, then set up goals, funnels and signed-in users,
            and learn to read the reports.
          </p>
          <p className="m-0 text-sm text-muted">
            Updated <time dateTime={DocsHubSeo.UPDATED}>{DateFormat.calendarDay(DocsHubSeo.UPDATED)}</time> · {DocsCatalog.ARTICLES.length}{' '}
            guides
          </p>
        </header>

        <section aria-label="Guides" className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
          <GuideCard entry={first} featured />
          {rest.map((entry) => (
            <GuideCard key={entry.path} entry={entry} />
          ))}
        </section>

        <EndCta />
      </main>
    </PublicLayout>
  );
};

export default DocsHub;
