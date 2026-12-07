import { createFileRoute } from '@tanstack/react-router';
import ToolUtmBuilder from '@/pages/ToolUtmBuilder';
import { ToolUtmBuilderSeo } from '@/pages/ToolUtmBuilder/seo';

/** `/utm-builder`：公开的免费工具页「UTM 生成器」（2026-12-07），构建时预渲染。SEO 在 `ToolUtmBuilderSeo`。 */
export const Route = createFileRoute('/utm-builder')({
  head: () => ToolUtmBuilderSeo.head(),
  component: ToolUtmBuilder,
});
