import type React from 'react';
import { useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Segmented';
import { ReportLabels } from '@/core/report/report-labels';
import { ReportSearch } from '@/core/report/report-search';

/**
 * 报表页头（设计稿 W3，2026-12-04 用户「1 2 可以」）：标题 · 「站点名 · 这页回答什么」· 周期 7 / 30 / 90 天 · 筛选胶囊。
 *
 * 筛选属于站点、在它的各报表之间保留（放在地址里，见 `ReportSearch`）；在任何表格里点一行就加一个，✕ 去掉。
 * 设计稿里的「+ Filter」虚线胶囊没有画它打开什么（没有维度 / 值的选择器），这里不放：放一个点了没反应的按钮比不放更糟，
 * 提示文字说清「点表格的行来筛选」。不做（设计稿同样刻意不做）：日期选择器、保存的筛选组合、「不等于」。
 *
 * `title` / `purpose` / `action.label` 由页面取好字传进来（各页的文案在各自的语言包模块）；页头自己的字在 `report.header.*`。
 */
export const ReportHeader: React.FC<{
  title: string;
  siteName: string;
  purpose: string;
  days: number;
  onDays: (days: number) => void;
  filters: readonly string[];
  onRemoveFilter: (term: string) => void;
  /** 这一页唯一的主按钮（15「+ New goal」），在周期切换右边；11–14 没有。 */
  action?: { label: string; onClick: () => void };
}> = ({ title, siteName, purpose, days, onDays, filters, onRemoveFilter, action }) => {
  const intl = useIntl();
  return (
    <div data-screen-label="W3 Report header" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="m-0 font-display text-[22px] font-bold tracking-[-0.01em] text-ink">{title}</h1>
          <span className="text-[13px] text-muted">
            {siteName} · {purpose}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label={intl.formatMessage({ id: 'report.periodPicker.label' })}
            value={days}
            onPick={onDays}
            options={ReportSearch.PERIODS.map((period) => ({
              value: period,
              label: intl.formatMessage({ id: 'report.periodPicker.days' }, { days: period }),
            }))}
          />
          {action ? <Button onClick={action.onClick}>{action.label}</Button> : null}
        </div>
      </div>
      <div className="flex min-h-[30px] flex-wrap items-center gap-2 text-[13px]">
        <span className="font-mono text-[10px] tracking-[0.08em] text-muted">{intl.formatMessage({ id: 'report.header.filters' })}</span>
        {filters.map((term) => {
          const label = ReportLabels.chip(term);
          return (
            <span key={term} className="inline-flex items-center gap-1 rounded-full bg-brand-bg py-[3px] pr-1 pl-3 text-brand-text">
              {label}
              <button
                type="button"
                aria-label={intl.formatMessage({ id: 'report.header.removeFilter' }, { label })}
                onClick={() => onRemoveFilter(term)}
                className="grid size-[22px] cursor-pointer place-items-center rounded-full border-0 bg-transparent text-brand-text hover:bg-brand hover:text-on-brand"
              >
                ✕
              </button>
            </span>
          );
        })}
        <span className="text-xs text-muted">
          {intl.formatMessage({ id: filters.length ? 'report.header.hint.kept' : 'report.header.hint.click' })}
        </span>
      </div>
    </div>
  );
};
