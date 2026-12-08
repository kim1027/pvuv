import { createFileRoute } from '@tanstack/react-router';
import DocsClicks from '@/pages/DocsClicks';
import { DocsClicksSeo } from '@/pages/DocsClicks/seo';

/** `/zh/docs/track-button-clicks`：中文「按钮点击与表单」（与英文同一个页面组件，设计稿 06c 中文版）。 */
export const Route = createFileRoute('/zh/docs/track-button-clicks')({
  head: () => DocsClicksSeo.head('zh'),
  component: DocsClicks,
});
