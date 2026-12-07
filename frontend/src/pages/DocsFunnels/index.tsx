import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsFunnelsContent } from '@/pages/DocsFunnels/content';
import {
  CalculationSection,
  ComputingSection,
  DropOffSection,
  ScopeSection,
  SetUpSection,
} from '@/pages/DocsFunnels/sections/FunnelSections';
import { DocsFunnelsSeo } from '@/pages/DocsFunnels/seo';

/**
 * 漏斗文档 `/docs/set-up-conversion-funnel`（2026-12-07 用户「加上一下内页，分别说明，每个功能点，如何使用」；版式照 06，不另出设计稿）。
 * 讲控制台 16 Funnels 怎么建、怎么读；SEO 决定在 `DocsFunnelsSeo`。
 *
 * 纯访客视图：不取数据、不看登录状态（公开页预渲染，产物不能随登录变），所以不像安装指南那样包 `observer`。
 */
const DocsFunnels = () => (
  <DocsLayout
    seo={DocsFunnelsSeo}
    readMinutes={5}
    toc={DocsFunnelsContent.TOC}
    lead={
      <p>
        In {SiteConfig.NAME}, you build a conversion funnel on your site’s <strong className="text-ink">Funnels</strong> page and see how many human
        visitors reach each step and where the rest drop off. Line up two to eight pages or events in the order you expect, choose whether they
        must happen in one visit or within 7 days, and the numbers cover your whole history as soon as you save.
      </p>
    }
  >
    <SetUpSection />
    <ScopeSection />
    <DropOffSection />
    <CalculationSection />
    <ComputingSection />
  </DocsLayout>
);

export default DocsFunnels;
