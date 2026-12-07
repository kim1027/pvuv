import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import DocSection from '@/layouts/DocsLayout/DocSection';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Do filters carry across reports?」（#filters，设计稿 W3 ReportHeader）：周期、点行加筛选、筛选存在地址里跨报表保留（含 Goals）、
 * 只有 Channels 有 CHANGE 列、行标记 FEW VISITS / MOSTLY NOT HUMAN、每表前 20 行。
 * 筛选只能点表格行加（没有自由输入），只有「等于」、AND 组合、最多 10 个：`modules/report` 的 `ReportFilter` 一处实现。
 * 不是每张表的行都能点（2026-12-07 评审）：`pages/SiteReport/report-sections.ts` 里 Outbound links、Unusual days、Crawlers、
 * Why flagged、Networks 的行没有 `filter`（外链与判定原因不是访问的维度，日期由周期管），所以列出例外，不写「any table」。
 * 文案在语言包 `docs.traffic.filters.*`。
 */
export const FiltersSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.FILTERS_ID} title={intl.formatMessage({ id: 'docs.traffic.filters.title' })}>
      <p>
        <FormattedMessage
          id="docs.traffic.filters.p1"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.GOALS.path}>{chunks}</Link> }}
        />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.traffic.filters.period" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.filters.rows" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.filters.change" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.filters.top" />
        </li>
      </ul>
    </DocSection>
  );
};
