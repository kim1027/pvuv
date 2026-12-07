import { Link } from '@tanstack/react-router';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import DocSection from '@/layouts/DocsLayout/DocSection';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Do filters carry across reports?」（#filters，设计稿 W3 ReportHeader）：周期、点行加筛选、筛选存在地址里跨报表保留（含 Goals）、
 * 只有 Channels 有 CHANGE 列、行标记 FEW VISITS / MOSTLY NOT HUMAN、每表前 20 行。
 * 筛选只能点表格行加（没有自由输入），只有「等于」、AND 组合、最多 10 个：`modules/report` 的 `ReportFilter` 一处实现。
 * 不是每张表的行都能点（2026-12-07 评审）：`pages/SiteReport/report-sections.ts` 里 Outbound links、Unusual days、Crawlers、
 * Why flagged、Networks 的行没有 `filter`（外链与判定原因不是访问的维度，日期由周期管），所以列出例外，不写「any table」。
 */
export const FiltersSection = () => (
  <DocSection id={DocsTrafficContent.FILTERS_ID} title="Do filters carry across reports?">
    <p>
      Yes. Filters and the period live in the page address, so they stay on as you move between this site’s reports, and{' '}
      <Link to={DocsCatalog.GOALS.path}>Goals</Link> follow them too.
    </p>
    <ul>
      <li>The period is the last 7, 30 or 90 days, counted in UTC days and including today.</li>
      <li>
        Click a row in most tables (channels, referring sites, campaigns, pages, locations, devices and the like) to filter every report by
        it. Rows in Outbound links, Unusual days, Crawlers, Why flagged and Networks don’t filter. Filters match exactly and combine with AND,
        up to 10 at a time; remove one with its ✕.
      </li>
      <li>
        Only <strong className="text-ink">Channels</strong> has a CHANGE column, comparing with the previous period of the same length.
      </li>
      <li>
        Each table shows its top 20 rows. Rows with fewer than 30 human visitors are tagged FEW VISITS, and rows where less than half the
        traffic is human are tagged MOSTLY NOT HUMAN.
      </li>
    </ul>
  </DocSection>
);
