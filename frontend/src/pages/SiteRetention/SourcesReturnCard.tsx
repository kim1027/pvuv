import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { ReportTable } from '@/components/ReportTable';
import { ReportSearch } from '@/core/report/report-search';
import { RetentionView } from '@/pages/SiteRetention/retention-view';
import type { RetentionCohorts, RetentionWho } from '@/repositories/reports/schema';

/**
 * 17.3「Which sources bring people who come back」：第 4 周已过完的同期群，按首访渠道的人数、第 4 周回来的人数与比例。
 * 用报表通用的 `ReportTable`（真 `<table>`、可排序、点行加筛选、人少的行标 FEW VISITS）：设计稿画的是同样的行与比例条。
 * 点一行加「Channel is …」：在 17 上它筛的是首次访问，所以表格会变成「从这个渠道第一次来的人」。
 * 还没有任何同期群过完第 4 周时说清什么时候有。
 */
export const SourcesReturnCard: React.FC<{ who: RetentionWho; cohorts: RetentionCohorts; onFilter: (term: string) => void }> = ({
  who,
  cohorts,
  onFilter,
}) => {
  const intl = useIntl();
  const sources = cohorts.sources;
  const title = intl.formatMessage({ id: 'retention.sources.title' });
  return (
    <Card as="section" aria-labelledby="uv-rsrc" className="flex flex-col gap-3 p-5">
      <CardTitle id="uv-rsrc">{title}</CardTitle>
      {!sources ? (
        <span className="text-[13px] leading-relaxed text-body">
          <FormattedMessage id="retention.sources.notYet" />
        </span>
      ) : (
        <>
          <ReportTable
            label={title}
            columns={RetentionView.sourceColumns()}
            rows={sources.rows.map((row) => ({
              key: row.channel,
              cells: [row.channel, row.size, row.back, row.size > 0 ? row.back / row.size : 0],
              filter: ReportSearch.term('channel', row.channel),
            }))}
            onFilter={onFilter}
          />
          <span className="text-xs leading-normal text-muted">{RetentionView.sourcesCaption(who, sources.from, sources.to)}</span>
        </>
      )}
    </Card>
  );
};
