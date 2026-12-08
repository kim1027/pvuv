import type React from 'react';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { InfoNote } from '@/components/InfoNote';
import { LocalFilterChip } from '@/components/LocalFilterChip';
import { ReportTable } from '@/components/ReportTable';
import { Cx } from '@/core/ui/cx';
import type { LocalFilter, ReportSection, ReportView } from '@/pages/SiteReport/report-sections';
import VerdictsCard from '@/pages/SiteReport/VerdictsCard';

/**
 * 报表页的一个区块（设计稿 AnalyticsReport 的 section）：标题 + tab（有多个 view 时）· 表格或空状态 · 脚注。
 * 宽区块占两列（`wide`）。14.1 判定是另一种画法。
 *
 * @param onLocal 卡片内筛选（14.4 Pages 的爬虫胶囊）选中一个值或清掉（null）；只有带 `local` 的区块会调
 */
const ReportCard: React.FC<{
  section: ReportSection;
  onFilter: (term: string) => void;
  onLocal: (value: string | null) => void;
}> = ({ section, onFilter, onLocal }) => (
  <Card
    as="section"
    aria-label={section.title}
    data-screen-label={`${section.id} ${section.title}`}
    className={Cx.join('flex min-w-0 flex-col gap-3.5 p-5', section.wide && 'col-span-full')}
  >
    {section.kind === 'table' ? (
      <TableSection title={section.title} views={section.views} local={section.local} onFilter={onFilter} onLocal={onLocal} />
    ) : null}
    {section.kind === 'verdicts' ? (
      <>
        <CardTitle>{section.title}</CardTitle>
        <VerdictsCard verdicts={section.verdicts} daily={section.daily} />
      </>
    ) : null}
  </Card>
);

/**
 * 表格区块：tab 是这个区块自己的状态（切 tab 不影响别的区块，也不进地址）。
 *
 * 带卡片内筛选（`local`）时：已选中（刷新后地址里还有 `?crawler=`）就从 `local.view` 开始；点带 `pick` 的行先切到 `local.view`
 * 再交给页面改地址（数据回来前 Pages 先显示没筛的，一闪即换）；点胶囊清掉，tab 不动，仍停在 `local.view`（设计稿 14d）。
 */
const TableSection: React.FC<{
  title: string;
  views: ReportView[];
  local?: LocalFilter;
  onFilter: (term: string) => void;
  onLocal: (value: string | null) => void;
}> = ({ title, views, local, onFilter, onLocal }) => {
  const [active, setActive] = useState(local?.chip ? local.view : views[0]?.key);
  const view = views.find((item) => item.key === active) ?? views[0];
  const chip = local && view.key === local.view ? local.chip : null;
  const pick = local
    ? (value: string) => {
        setActive(local.view);
        onLocal(value);
      }
    : undefined;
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
      {chip ? <LocalFilterChip label={chip.label} note={chip.note} clearLabel={chip.clearLabel} onClear={() => onLocal(null)} /> : null}
      {view.rows.length > 0 ? (
        <ReportTable
          label={view.columns.length > 1 ? `${title} · ${view.label}` : title}
          columns={view.columns}
          rows={view.rows}
          onFilter={onFilter}
          onPick={pick}
        />
      ) : (
        <EmptyView view={view} />
      )}
      <span className="text-xs leading-normal text-muted">{view.foot}</span>
      {/* 空状态（14c）的正文已经说了同一条边界，不再重复 */}
      {view.honest && view.rows.length > 0 ? <InfoNote>{view.honest}</InfoNote> : null}
    </>
  );
};

/** 一个 view 没有行（设计稿 12a / 12b / 14b / 14c；别的表说一句通用的）。 */
const EmptyView: React.FC<{ view: ReportView }> = ({ view }) => {
  const intl = useIntl();
  const empty = view.empty ?? {
    label: 'Empty',
    title: intl.formatMessage({ id: 'report.card.empty.title' }),
    text: intl.formatMessage({ id: 'report.card.empty.text' }),
  };
  return (
    <div data-screen-label={empty.label} className="flex flex-col gap-1.5 rounded-btn border border-dashed border-field p-4">
      <span className="text-sm font-semibold text-ink">{empty.title}</span>
      <span className="text-[13px] leading-relaxed">{empty.text}</span>
      {empty.code ? <CodeSnippet code={empty.code} copiedMessage={intl.formatMessage({ id: 'report.card.exampleCopied' })} /> : null}
    </div>
  );
};

export default ReportCard;
