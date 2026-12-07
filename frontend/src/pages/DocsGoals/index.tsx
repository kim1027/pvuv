import { SiteConfig } from '@/core/site/config';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsGoalsContent } from '@/pages/DocsGoals/content';
import { BotsSection, CountingSection, RevenueSection, RulesSection, SetupSection, SourcesSection } from '@/pages/DocsGoals/sections/GoalsSections';
import { DocsGoalsSeo } from '@/pages/DocsGoals/seo';

/**
 * 文档「Goals & revenue」`/docs/track-conversion-goals`（2026-12-07 从安装指南的 #goals-and-events 拆出来成页，
 * 版式照 06 用 `DocsLayout`，不另画设计稿）。SEO 决定在 `DocsGoalsSeo`。
 *
 * 公开页：不取数据，预渲染的是访客版；唯一随登录变的是 #set-up 末尾的「sign in」一句（浏览器确认身份后才收起）。
 */
const DocsGoals = () => (
  <DocsLayout
    seo={DocsGoalsSeo}
    readMinutes={4}
    toc={DocsGoalsContent.TOC}
    lead={
      <p>
        In {SiteConfig.NAME}, you track conversion goals on your site’s <strong className="text-ink">Goals</strong> page: turn a page people reach or an
        event your site sends into a goal, and see conversions, conversion rate, revenue and the sources behind them. Only pageviews and events
        labelled clean count; those labelled bot or suspect are listed apart, never added in.
      </p>
    }
  >
    <SetupSection />
    <RevenueSection />
    <CountingSection />
    <SourcesSection />
    <BotsSection />
    <RulesSection />
  </DocsLayout>
);

export default DocsGoals;
