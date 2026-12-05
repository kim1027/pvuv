import type React from 'react';
import { useState } from 'react';
import { Card, CardTitle } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { ReportTable } from '@/components/ReportTable';
import { Tag } from '@/components/Tag';
import { Cx } from '@/core/ui/cx';
import type { ReportSection, ReportView } from '@/pages/SiteReport/report-sections';
import VerdictsCard from '@/pages/SiteReport/VerdictsCard';

/**
 * 报表页的一个区块（设计稿 AnalyticsReport 的 section）：标题 + tab（有多个 view 时）· 表格或空状态 · 脚注。
 * 宽区块占两列（`wide`）。14.1 判定与 14.5 SOON 是另外两种画法。
 */
const ReportCard: React.FC<{ section: ReportSection; onFilter: (term: string) => void }> = ({ section, onFilter }) => (
  <Card
    as="section"
    aria-label={section.title}
    data-screen-label={`${section.id} ${section.title}`}
    className={Cx.join('flex min-w-0 flex-col gap-3.5 p-5', section.wide && 'col-span-full')}
  >
    {section.kind === 'table' ? <TableSection title={section.title} views={section.views} onFilter={onFilter} /> : null}
    {section.kind === 'verdicts' ? (
      <>
        <CardTitle>{section.title}</CardTitle>
        <VerdictsCard verdicts={section.verdicts} daily={section.daily} />
      </>
    ) : null}
    {section.kind === 'soon' ? (
      <>
        <div className="flex items-center gap-2.5">
          <CardTitle>{section.title}</CardTitle>
          <Tag>SOON</Tag>
        </div>
        <span className="text-[13px] leading-relaxed">{section.text}</span>
      </>
    ) : null}
  </Card>
);

/** 表格区块：tab 是这个区块自己的状态（切 tab 不影响别的区块，也不进地址）。 */
const TableSection: React.FC<{ title: string; views: ReportView[]; onFilter: (term: string) => void }> = ({ title, views, onFilter }) => {
  const [active, setActive] = useState(views[0]?.key);
  const view = views.find((item) => item.key === active) ?? views[0];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        {views.length > 1 ? (
          <fieldset className="m-0 inline-flex gap-[3px] rounded-input border-0 bg-line2 p-[3px]">
            <legend className="sr-only">{title}</legend>
            {views.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={item.key === view.key}
                onClick={() => setActive(item.key)}
                className={Cx.join(
                  'min-h-8 cursor-pointer rounded-lg border-0 px-3 text-xs font-semibold',
                  item.key === view.key ? 'bg-raised text-ink' : 'bg-transparent text-muted hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </fieldset>
        ) : null}
      </div>
      {view.rows.length > 0 ? (
        <ReportTable label={view.columns.length > 1 ? `${title} · ${view.label}` : title} columns={view.columns} rows={view.rows} onFilter={onFilter} />
      ) : (
        <EmptyView view={view} />
      )}
      <span className="text-xs leading-normal text-muted">{view.foot}</span>
    </>
  );
};

/** 一个 view 没有行（设计稿 12a / 12b / 14b；别的表说一句通用的）。 */
const EmptyView: React.FC<{ view: ReportView }> = ({ view }) => {
  const empty = view.empty ?? { label: 'Empty', title: 'Nothing in this period', text: 'No human visits fell into this table in the period.' };
  return (
    <div data-screen-label={empty.label} className="flex flex-col gap-1.5 rounded-btn border border-dashed border-field p-4">
      <span className="text-sm font-semibold text-ink">{empty.title}</span>
      <span className="text-[13px] leading-relaxed">{empty.text}</span>
      {empty.code ? <CodeSnippet code={empty.code} copiedMessage="Example link copied" /> : null}
    </div>
  );
};

export default ReportCard;
