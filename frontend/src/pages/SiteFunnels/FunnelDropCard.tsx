import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { ReportTable } from '@/components/ReportTable';
import { Segmented } from '@/components/Segmented';
import { FunnelView } from '@/pages/SiteFunnels/funnel-view';
import type { FunnelBy } from '@/repositories/funnels/funnels.repository';
import type { Funnel, FunnelDetail } from '@/repositories/funnels/schema';

/**
 * 16.3「Where they drop」：按渠道 / 设备 / 国家，每一组在每一步的通过率；低于整体那一步的 ¾ 标红（这一组卡在这里）。
 * 表格是 11–15 的 `ReportTable`（排序、FEW VISITS、点行加筛选都一样），通过率用它的 `step` 列。
 * 一行的数恰好等于「加上这个筛选」后的漏斗（后端第 1 步按值 × 访客各取一次，见 `FunnelChain`），点行之后数字对得上。
 */
export const FunnelDropCard: React.FC<{
  funnel: Funnel;
  detail: FunnelDetail;
  by: FunnelBy;
  onBy: (by: FunnelBy) => void;
  onFilter: (term: string) => void;
}> = ({ funnel, detail, by, onBy, onFilter }) => {
  const intl = useIntl();
  const table = FunnelView.breakdown(funnel, detail, by);
  const title = intl.formatMessage({ id: 'funnels.drop.title' });
  return (
    <Card as="section" aria-labelledby="uv-funnel-drop" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="uv-funnel-drop">{title}</CardTitle>
        <Segmented
          label={intl.formatMessage({ id: 'funnels.drop.splitBy' })}
          value={by}
          onPick={onBy}
          options={FunnelView.BYS.map((tab) => ({ value: tab.key, label: intl.formatMessage(tab.label) }))}
        />
      </div>
      {detail.breakdown_computing ? (
        <div aria-busy="true" className="flex flex-col gap-2.5">
          {['a', 'b', 'c'].map((id) => (
            <div key={id} className="skeleton h-9 w-full" />
          ))}
        </div>
      ) : table.rows.length ? (
        <div className="overflow-x-auto">
          <ReportTable label={title} columns={table.columns} rows={table.rows} onFilter={onFilter} />
        </div>
      ) : (
        <span className="text-[13px] text-muted">
          <FormattedMessage id="funnels.drop.empty" />
        </span>
      )}
      <span className="text-xs leading-normal text-muted">
        <FormattedMessage id="funnels.drop.note" values={{ red: (chunks) => <span className="text-red">{chunks}</span> }} />
      </span>
    </Card>
  );
};
