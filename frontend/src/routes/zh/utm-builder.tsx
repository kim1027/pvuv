import { createFileRoute } from '@tanstack/react-router';
import ToolUtmBuilder from '@/pages/ToolUtmBuilder';
import { ToolUtmBuilderSeo } from '@/pages/ToolUtmBuilder/seo';

/** `/zh/utm-builder`：中文「UTM 链接生成器」（与英文同一个页面组件；中文选词见 `docs/seo/2026-12-07-zh-serp.md` §7）。 */
export const Route = createFileRoute('/zh/utm-builder')({
  head: () => ToolUtmBuilderSeo.head('zh'),
  component: ToolUtmBuilder,
});
