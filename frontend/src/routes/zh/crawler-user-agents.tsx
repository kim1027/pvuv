import { createFileRoute } from '@tanstack/react-router';
import ToolCrawlerAgents from '@/pages/ToolCrawlerAgents';
import { ToolCrawlerAgentsSeo } from '@/pages/ToolCrawlerAgents/seo';

/** `/zh/crawler-user-agents`：中文「爬虫 User-Agent 列表与检查」（与英文同一个页面组件）。 */
export const Route = createFileRoute('/zh/crawler-user-agents')({
  head: () => ToolCrawlerAgentsSeo.head('zh'),
  component: ToolCrawlerAgents,
});
