import { useEffect } from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import ClosingBand from '@/layouts/PublicLayout/ClosingBand';
import PublicLayout from '@/layouts/PublicLayout';
import ToolFaq from '@/layouts/ToolLayout/ToolFaq';
import ToolHero from '@/layouts/ToolLayout/ToolHero';
import ToolRelated, { type ToolRelatedCard } from '@/layouts/ToolLayout/ToolRelated';
import CrawlerCheckCard from '@/pages/ToolCrawlerAgents/checker/CrawlerCheckCard';
import { ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';
import BoundarySection from '@/pages/ToolCrawlerAgents/sections/BoundarySection';
import CaseSection from '@/pages/ToolCrawlerAgents/sections/CaseSection';
import CatalogSection from '@/pages/ToolCrawlerAgents/sections/CatalogSection';
import HowSection from '@/pages/ToolCrawlerAgents/sections/HowSection';
import WhereSection from '@/pages/ToolCrawlerAgents/sections/WhereSection';
import { ToolCrawlerAgentsSeo } from '@/pages/ToolCrawlerAgents/seo';
import { useStores } from '@/stores';

/**
 * 「Related」三张卡（设计稿 T4）：报表文档（判定与信号）、安装指南（脚本与隐藏链接）、首页（锚文本 website analytics with bot detection，
 * 选词存档 §3 的链出）。卡上的字带对方的主词，不用目录短名。
 */
class RelatedCards {
  static of(intl: IntlShape): ToolRelatedCard[] {
    const brand = { brand: SiteConfig.NAME };
    return [
      {
        to: DocsCatalog.TRAFFIC.path,
        title: intl.formatMessage({ id: 'tools.crawlers.related.traffic.title' }),
        text: intl.formatMessage({ id: 'tools.crawlers.related.traffic.text' }),
      },
      {
        to: DocsCatalog.INSTALL.path,
        title: intl.formatMessage({ id: 'tools.crawlers.related.install.title' }),
        text: intl.formatMessage({ id: 'tools.crawlers.related.install.text' }),
      },
      {
        to: '/',
        title: intl.formatMessage({ id: 'tools.crawlers.related.home.title' }),
        text: intl.formatMessage({ id: 'tools.crawlers.related.home.text' }, brand),
      },
    ];
  }
}

/**
 * 免费工具页「爬虫 User-Agent 名录与检查器」`/crawler-user-agents`（设计稿 T4 `ToolCrawlerAgents` / `CrawlerCheckCard`，版本 `1796634678-b5fd`；
 * 2026-12-07 用户「4 做，其他的按建议」，并要求写明不执行脚本的爬虫不进报表）。
 * 首屏检查器 · Uvmeter 怎么判爬虫（关键词）· 叫得出名字的 27 个（分组名录表）· 诚实边界（AI 爬虫多半看不到）· 五个示例（各带真实 UA）·
 * 在 Uvmeter 里去哪看（W5 操作步骤，14 Traffic quality）· 本页问答 · 链出 · 收尾。SEO 在 `ToolCrawlerAgentsSeo`。
 *
 * 判定与名录只有 core 一份：检查器跑 core 编成的 wasm，关键词与名录表读同一个 wasm 导出的快照（`CrawlerCheck`）。
 * 公开页是访客视图：检查器的初始状态是空的，预渲染与实时 SSR 一致；离开页面时清掉输入（`CrawlerCheckStore.dispose`）。
 * 刻意没做（设计稿文件头）：按爬虫一页的程序化页、IP / 反查 DNS 验证、robots.txt 生成器、「屏蔽这个爬虫」的建议、说 Uvmeter 能看到每个爬虫、竞品名。
 */
const ToolCrawlerAgents = () => {
  const { crawlerCheck } = useStores();
  const intl = useIntl();
  useEffect(() => crawlerCheck.dispose, [crawlerCheck]);
  const brand = { brand: SiteConfig.NAME };

  return (
    <PublicLayout current="tools">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-12 px-6 pt-9 pb-[72px]">
        <ToolHero
          id={ToolCrawlerAgentsContent.TOOL_ID}
          name={ToolCrawlerAgentsSeo.navName(intl)}
          h1={ToolCrawlerAgentsSeo.h1(intl)}
          lead={intl.formatMessage({ id: 'tools.crawlers.intro.lead' }, { ...brand, others: ToolCrawlerAgentsContent.OTHERS_IN_LEAD })}
        >
          <CrawlerCheckCard />
        </ToolHero>
        <HowSection />
        <CatalogSection />
        <BoundarySection />
        {ToolCrawlerAgentsContent.CASES.map((item) => (
          <CaseSection key={item.id} item={item} />
        ))}
        <WhereSection />
        <ToolFaq title={intl.formatMessage({ id: 'tools.crawlers.faq.title' })} items={ToolCrawlerAgentsContent.faq(intl)} />
        <ToolRelated cards={RelatedCards.of(intl)} />
        <ClosingBand
          title={intl.formatMessage({ id: 'tools.crawlers.closing.title' })}
          text={intl.formatMessage(
            { id: 'tools.crawlers.closing.text' },
            { ...brand, pageviews: PlanCatalog.pageviewsText(PlanCatalog.free()) },
          )}
          action={intl.formatMessage({ id: 'tools.common.closingAction' })}
        />
      </main>
    </PublicLayout>
  );
};

export default ToolCrawlerAgents;
