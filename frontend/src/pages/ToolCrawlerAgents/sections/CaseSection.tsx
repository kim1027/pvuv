import { type IntlShape, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { CrawlerVerdict } from '@/components/CrawlerVerdict';
import { SiteConfig } from '@/core/site/config';
import { VerdictMeta } from '@/core/stats/verdict';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';
import TryLink from '@/layouts/ToolLayout/TryLink';
import { CrawlerReading } from '@/pages/ToolCrawlerAgents/checker/crawler-reading';
import { type CrawlerCase, ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';
import { useStores } from '@/stores';

/** 示例胶囊上的字：「Crawler · Googlebot」「Crawler · rarely seen」或「Bot or Suspect」（判定名取 `VerdictMeta`，不译）。 */
class CaseChip {
  static text(chip: CrawlerCase['chip'], intl: IntlShape): string {
    if (chip.crawler) return CrawlerReading.crawlerChip(intl, typeof chip.detail === 'string' ? chip.detail : intl.formatMessage(chip.detail));
    return intl.formatMessage(
      { id: 'tools.crawlers.case.disguised.verdict' },
      { bot: intl.formatMessage(VerdictMeta.look('bot').name), suspect: intl.formatMessage(VerdictMeta.look('suspect').name) },
    );
  }
}

/**
 * 正文的一个示例（设计稿 T4 的 CASES，一节一个）：H2 问法 · 一段 · 「In Uvmeter:」胶囊 + 理由 | 示例 User-Agent（深色代码块）·
 * 「Check this user agent ↑」（把第一条载入首屏的检查器并跳回去；没有 JS 时就是一个页内锚点）。字在语言包 `tools.crawlers.case.*`。
 */
const CaseSection = ({ item }: { item: CrawlerCase }) => {
  const { crawlerCheck } = useStores();
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id={item.id} className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
        <ToolHeading>{intl.formatMessage(item.h2)}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage(item.lead, brand)}</p>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[13px] text-muted">{intl.formatMessage({ id: 'tools.crawlers.case.in' }, brand)}</span>
          <CrawlerVerdict crawler={item.chip.crawler} size="s">
            {CaseChip.text(item.chip, intl)}
          </CrawlerVerdict>
          <span className="min-w-0 flex-[1_1_220px] text-[13px] leading-normal">{intl.formatMessage(item.reason)}</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-3">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.crawlers.case.uaKicker' })}</Kicker>
        {item.uas.map(({ label, ua }) => (
          <div key={ua} className="flex flex-col gap-1">
            <span className="text-xs text-muted">{intl.formatMessage(label)}</span>
            <div className="theme-dark rounded-[12px] border border-line bg-code px-3.5 py-3 font-mono text-[12.5px] leading-relaxed break-all text-code-ink">
              {ua}
            </div>
          </div>
        ))}
        <TryLink target={ToolCrawlerAgentsContent.TOOL_ID} onTry={() => crawlerCheck.fill(item.uas[0].ua)}>
          {intl.formatMessage({ id: 'tools.crawlers.case.try' })}
        </TryLink>
      </div>
    </section>
  );
};

export default CaseSection;
