import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';
import { AudienceSection, PagesSection } from '@/pages/DocsTraffic/sections/AudienceSections';
import { FiltersSection } from '@/pages/DocsTraffic/sections/FiltersSection';
import { LiveSection } from '@/pages/DocsTraffic/sections/LiveSection';
import { QualitySection } from '@/pages/DocsTraffic/sections/QualitySection';
import { CampaignsSection, ChannelsSection } from '@/pages/DocsTraffic/sections/SourceSections';
import { DocsTrafficSeo } from '@/pages/DocsTraffic/seo';

/**
 * 公开文档「来源与质量报表」`/docs/traffic-sources-report`（2026-12-07 用户「加上一下内页，分别说明，每个功能点，如何使用」）：
 * 讲 11 Pages · 12 Sources · 13 Audience · 14 Traffic quality 四个报表、W4 最近 30 分钟与 W3 报表页头。
 * 照 06 的版式（`DocsLayout`），不另画设计稿；访客视图，不取数据。SEO 决定在 `DocsTrafficSeo`。
 */
const DocsTraffic = () => (
  <DocsLayout
    seo={DocsTrafficSeo}
    readMinutes={6}
    toc={DocsTrafficContent.TOC}
    lead={
      <p>
        In {SiteConfig.NAME}, each site’s <strong className="text-ink">Sources</strong>, <strong className="text-ink">Pages</strong>,{' '}
        <strong className="text-ink">Audience</strong> and <strong className="text-ink">Traffic quality</strong> reports show where your
        human visitors came from, what they read and who they are, and how much of the rest was bots or crawlers. Every number counts only
        pageviews labelled clean; the others are shown apart, on Traffic quality.
      </p>
    }
  >
    <ChannelsSection />
    <CampaignsSection />
    <PagesSection />
    <AudienceSection />
    <QualitySection />
    <LiveSection />
    <FiltersSection />
  </DocsLayout>
);

export default DocsTraffic;
