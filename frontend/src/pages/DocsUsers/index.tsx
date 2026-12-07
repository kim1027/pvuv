import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsUsersContent } from '@/pages/DocsUsers/content';
import {
  CohortsSection,
  ComputingSection,
  IdentifySection,
  ReturningSection,
  SourcesSection,
  WhoSection,
} from '@/pages/DocsUsers/sections/UsersSections';
import { DocsUsersSeo } from '@/pages/DocsUsers/seo';

/**
 * 文档 `/docs/track-logged-in-users`「Signed-in users & retention」（2026-12-07，照 06 的版式、不另画设计稿）。
 * 安装指南原来的 #users 一节搬到这里展开，再加 17 Retention 怎么读。纯静态：不取数据、不看登录状态，预渲染出来就是访客看到的样子。
 * SEO 决定在 `DocsUsersSeo`；各节的事实来源写在 `DocsUsersContent` 与各节的注释里。
 */
const DocsUsers = () => (
  <DocsLayout
    seo={DocsUsersSeo}
    readMinutes={4}
    toc={DocsUsersContent.TOC}
    lead={
      <p>
        In {SiteConfig.NAME}, you track logged-in users by calling <code>uvmeter.identify</code> after sign-in, and your site’s{' '}
        <strong className="text-ink">Retention</strong> page then shows, week by week, how many people come back after their first visit.
        Bots and crawlers are left out of every number, and you choose the ID, so no names or emails are needed.
      </p>
    }
  >
    <IdentifySection />
    <CohortsSection />
    <WhoSection />
    <ReturningSection />
    <SourcesSection />
    <ComputingSection />
  </DocsLayout>
);

export default DocsUsers;
