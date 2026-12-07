import { createFileRoute } from '@tanstack/react-router';
import ToolCrawlerAgents from '@/pages/ToolCrawlerAgents';
import { ToolCrawlerAgentsSeo } from '@/pages/ToolCrawlerAgents/seo';

/** `/crawler-user-agents`：公开的免费工具页「爬虫 UA 名录与检查器」（2026-12-07），构建时预渲染。SEO 在 `ToolCrawlerAgentsSeo`。 */
export const Route = createFileRoute('/crawler-user-agents')({
  head: () => ToolCrawlerAgentsSeo.head(),
  component: ToolCrawlerAgents,
});
