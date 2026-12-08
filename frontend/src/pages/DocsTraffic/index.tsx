import { FormattedMessage } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';
import { AudienceSection, OutboundSection, PagesSection } from '@/pages/DocsTraffic/sections/AudienceSections';
import { FiltersSection } from '@/pages/DocsTraffic/sections/FiltersSection';
import { LiveSection } from '@/pages/DocsTraffic/sections/LiveSection';
import { QualitySection } from '@/pages/DocsTraffic/sections/QualitySection';
import { AiSection, CampaignsSection, ChannelsSection } from '@/pages/DocsTraffic/sections/SourceSections';
import { DocsTrafficSeo } from '@/pages/DocsTraffic/seo';

/**
 * 公开文档「来源与质量报表」`/docs/traffic-sources-report`（2026-12-07 用户「加上一下内页，分别说明，每个功能点，如何使用」）：
 * 讲 11 Pages · 12 Sources · 13 Audience · 14 Traffic quality 四个报表、W4 最近 30 分钟与 W3 报表页头。
 * 照 06 的版式（`DocsLayout`），不另画设计稿；访客视图，不取数据。SEO 决定在 `DocsTrafficSeo`。
 */
const DocsTraffic = () => (
  <DocsLayout
    seo={DocsTrafficSeo}
    readMinutes={7}
    toc={DocsTrafficContent.TOC}
    lead={
      <p>
        <FormattedMessage id="docs.traffic.lead" values={{ brand: SiteConfig.NAME }} />
      </p>
    }
  >
    <ChannelsSection />
    <AiSection />
    <CampaignsSection />
    <PagesSection />
    <OutboundSection />
    <AudienceSection />
    <QualitySection />
    <LiveSection />
    <FiltersSection />
  </DocsLayout>
);

export default DocsTraffic;
