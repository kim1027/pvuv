import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ContentsList } from '@/components/ContentsList';
import type { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsTocItem } from '@/core/docs/domain';
import { DateFormat } from '@/core/format/number-format';
import { Link } from '@/core/router';
import DocsNav from '@/layouts/DocsLayout/DocsNav';
import EndCta from '@/layouts/DocsLayout/EndCta';
import RelatedDocs from '@/layouts/DocsLayout/RelatedDocs';
import PublicLayout from '@/layouts/PublicLayout';

/**
 * 文档文章的外壳（设计稿 06 的版式，2026-12-07 抽出来给五篇文档共用）：左栏「DOCS」导航 + 「ON THIS PAGE」页内目录，
 * 右栏文章（最宽 760）：面包屑 · 唯一的 H1 · 首段直接回答 · 更新日期 · 各节 · Related · 结尾卡。
 * 四篇新文档不另画设计稿，照 06 这一版（用户 2026-12-07 选「照现有版式直接写」）。
 *
 * 首段由各页给：H1 下两句话说清「在 Uvmeter 哪一页做什么、看到什么」，第一句带品牌（`docs/seo/2026-12-07-docs-guides-serp.md` §2）。
 * 外壳的字在语言包 `docs.layout.*`（2026-12-07 i18n 第 1 期）。
 *
 * @param seo 这一页的 SEO 事实（H1、更新日期、导航条目）
 * @param lead 首段（一个或两个 `<p>`）
 * @param readMinutes 阅读时长（分钟），写在更新日期旁
 * @param toc 「ON THIS PAGE」：与各节的 id 一一对应
 * @param children 各节（`DocSection`）
 */
const DocsLayout = ({
  seo,
  lead,
  readMinutes,
  toc,
  children,
}: {
  seo: DocsArticleSeo;
  lead: React.ReactNode;
  readMinutes: number;
  toc: readonly DocsTocItem[];
  children: React.ReactNode;
}) => {
  const intl = useIntl();
  const { updated, path } = seo.meta;
  return (
    <PublicLayout current="docs">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-wrap items-start gap-12 px-6 pt-10 pb-[72px]">
        <nav
          aria-label={intl.formatMessage({ id: 'docs.layout.navAria' })}
          className="flex min-w-0 max-w-[260px] flex-[1_1_220px] flex-col gap-8 md:sticky md:top-[97px]"
        >
          <DocsNav current={path} />
          <ContentsList
            title={intl.formatMessage({ id: 'docs.layout.onThisPage' })}
            items={toc.map((item) => ({ id: item.id, label: intl.formatMessage(item.label) }))}
          />
        </nav>

        <article className="flex min-w-0 max-w-[760px] flex-[999_1_560px] flex-col gap-10">
          <header className="flex flex-col gap-3.5">
            <nav aria-label={intl.formatMessage({ id: 'docs.layout.breadcrumbAria' })} className="flex gap-2 text-[13px] text-muted">
              <Link to={DocsCatalog.HUB.path} className="text-muted no-underline hover:text-ink">
                <FormattedMessage id="docs.layout.breadcrumb" />
              </Link>
              <span aria-hidden="true">›</span>
              <span className="text-body">{intl.formatMessage(seo.entry.nav)}</span>
            </nav>
            <h1 className="m-0 font-display text-[44px] leading-[1.08] font-bold tracking-[-0.03em] text-ink max-md:text-[34px]">{seo.h1(intl)}</h1>
            <div className="flex flex-col gap-3 text-[17px] leading-[1.65] [&>p]:m-0">{lead}</div>
            <p className="m-0 text-sm text-muted">
              <FormattedMessage
                id="docs.layout.updated"
                values={{
                  date: DateFormat.calendarDay(updated, intl.locale),
                  minutes: readMinutes,
                  time: (chunks: React.ReactNode[]) => <time dateTime={updated}>{chunks}</time>,
                }}
              />
            </p>
          </header>

          {children}
          <RelatedDocs current={path} />
          <EndCta />
        </article>
      </main>
    </PublicLayout>
  );
};

export default DocsLayout;
