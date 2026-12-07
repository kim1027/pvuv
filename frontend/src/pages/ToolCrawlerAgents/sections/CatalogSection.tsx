import { useIntl } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import { type CrawlerGroup, ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';

/** 名录的一组：一张真 `<table>`（进 `.md`，名录是这一页的正文），标题是 `<caption>`。 */
const GroupTable = ({ group }: { group: CrawlerGroup }) => {
  const intl = useIntl();
  const head = 'px-3.5 py-2 font-mono text-[10px] font-medium tracking-[0.08em] text-muted';
  return (
    <div className="overflow-x-auto rounded-[14px] border border-line">
      <table className="w-full min-w-[440px] border-collapse text-[13px]">
        <caption className="bg-surface px-3.5 py-3 text-left font-display text-base font-bold text-ink">
          {intl.formatMessage(group.title)}{' '}
          <span className="font-sans text-[13px] font-normal text-muted">· {intl.formatMessage(group.note)}</span>
        </caption>
        <thead>
          <tr className="bg-surface text-left">
            <th className={head}>{intl.formatMessage({ id: 'tools.crawlers.list.colName' })}</th>
            <th className={head}>{intl.formatMessage({ id: 'tools.crawlers.list.colOperator' })}</th>
            <th className={head}>{intl.formatMessage({ id: 'tools.crawlers.list.colNeedle' })}</th>
          </tr>
        </thead>
        <tbody>
          {group.rows.map((row) => (
            <tr key={row.needle} className="border-t border-line">
              <td className="px-3.5 py-2 font-semibold whitespace-nowrap text-ink">{row.name}</td>
              <td className="px-3.5 py-2">{ToolCrawlerAgentsContent.operator(intl, row)}</td>
              <td className="px-3.5 py-2 font-mono whitespace-nowrap text-muted">{row.needle}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/**
 * 「Which crawlers does Uvmeter know by name?」（设计稿 T4 `#list`）：core 名录（`CrawlerCheck.CATALOG`，wasm 快照）按类别分组，一组一张表。
 * 运营方经 `ToolCrawlerAgentsContent.operator`（Mediapartners-Google 在公开页上写 Google）。字在语言包 `tools.crawlers.list.*` / `group.*`。
 *
 * 不用 `DocsTable`：那张表的第一列是等宽字、没有 `<caption>`；这里第一列是加粗的名字、第三列才是等宽的子串，标题要进表格本身（`.md` 里读得到组名）。
 */
const CatalogSection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id="list" className="flex flex-col gap-[18px] border-t border-line pt-10">
      <div className="flex max-w-[820px] flex-col gap-2.5">
        <ToolHeading>{intl.formatMessage({ id: 'tools.crawlers.list.title' }, brand)}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">
          {intl.formatMessage({ id: 'tools.crawlers.list.text' }, { ...brand, count: ToolCrawlerAgentsContent.NAMED })}
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(520px,100%),1fr))] gap-[18px]">
        {ToolCrawlerAgentsContent.GROUPS.map((group) => (
          <GroupTable key={group.category} group={group} />
        ))}
      </div>
    </section>
  );
};

export default CatalogSection;
