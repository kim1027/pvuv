import { DocShots } from '@/core/docs/doc-shots';
import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { DocsFunnelsContent } from '@/pages/DocsFunnels/content';

/**
 * 漏斗文档的 `<head>`（2026-12-07，选词见 `docs/seo/2026-12-07-docs-guides-serp.md`「漏斗」一表与 §3 的页面清单）。
 *
 * - 主词 how to set up a conversion funnel 进 title 与 H1（第一页有小厂的产品文档，能排上去）；
 * - 长尾各做一个问句 H2：should funnel steps happen in one visit · funnel report analytics drop off（where do visitors drop off）·
 *   how is funnel conversion calculated · why does a funnel say it’s computing；
 * - 不碰 funnel analysis web analytics / website funnel tracking（大品牌指南与买工具意图，见同一份文档）；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）；TechArticle 带第 1 步的截图（§4b）。取深色那张：预渲染的 HTML 里
 *   没有主题（JS 关掉时页面按深色画），与搜索引擎看到的页面一致；清单里还没有这张图时不写 `image`。
 */
export const DocsFunnelsSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.FUNNELS.path,
    title: { id: 'docs.funnels.seo.title' },
    h1: { id: 'docs.funnels.seo.h1' },
    description: { id: 'docs.funnels.seo.description' },
    updated: '2026-12-07',
    image: DocShots.find(DocsFunnelsContent.SHOTS_PAGE, DocsFunnelsContent.FIRST_SHOT, 'en')?.dark.path,
  },
  DocsCatalog.FUNNELS,
);
