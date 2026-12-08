import { FormattedMessage } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsClicksContent } from '@/pages/DocsClicks/content';
import {
  ButtonsSection,
  FormsSection,
  GoalSection,
  OutboundSection,
  TroubleshootingSection,
} from '@/pages/DocsClicks/sections/ClicksSections';
import { DocsClicksSeo } from '@/pages/DocsClicks/seo';

/**
 * 文档「按钮点击与表单」`/docs/track-button-clicks`（2026-12-08 用户「把这些 seo 问题都优先解决」→ 设计稿 06c，用户确认）：
 * 版式照 06（`DocsLayout`）。讲按钮点击、表单提交怎么发事件，外链点击自动记，怎么把点击设为目标。SEO 决定在 `DocsClicksSeo`。
 *
 * 纯访客视图：不取数据、不看登录状态（公开页预渲染，产物不能随登录变）。
 */
const DocsClicks = () => (
  <DocsLayout
    seo={DocsClicksSeo}
    readMinutes={4}
    toc={DocsClicksContent.TOC}
    lead={
      <p>
        <FormattedMessage id="docs.clicks.lead" values={{ brand: SiteConfig.NAME }} />
      </p>
    }
  >
    <ButtonsSection />
    <FormsSection />
    <OutboundSection />
    <GoalSection />
    <TroubleshootingSection />
  </DocsLayout>
);

export default DocsClicks;
