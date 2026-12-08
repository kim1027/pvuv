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
 * - ecommerce checkout funnel（长尾 #10）归工具页 T2（它有这个 H2 与 W5 步骤）：这里只在 #scope 的表里举电商结账的例子、
 *   在 #set-up 点名链过去，不另起 H2（设计稿 Notes OPEN 29，2026-12-08）；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）；TechArticle 带第 1 步的截图（§4b），按页面语言取那种语言的深色图
 *   （`DocsArticleSeo.head`），清单里还没有这张图时不写 `image`。
 */
export const DocsFunnelsSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.FUNNELS.path,
    title: { id: 'docs.funnels.seo.title' },
    h1: { id: 'docs.funnels.seo.h1' },
    description: { id: 'docs.funnels.seo.description' },
    updated: '2026-12-08',
    shot: { page: DocsFunnelsContent.SHOTS_PAGE, step: DocsFunnelsContent.FIRST_SHOT },
  },
  DocsCatalog.FUNNELS,
);
