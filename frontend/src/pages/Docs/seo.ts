import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';

/**
 * 安装指南的 `<head>`（设计稿 06 Install guide 文件头；选词见 `docs/seo/2026-12-03-docs-pricing-serp.md`：第一页全是各家的
 * 安装文档、小厂也有，没有榜单文，所以文档页能排上去）。
 *
 * - 主词 add analytics script to website 进 title 与 H1；长尾（track custom events javascript · single page app pageviews ·
 *   exclude bot traffic from website analytics）各做一个 H2，问句形式；2026-12-05 加过一节 conversion goals / revenue tracking
 *   （`docs/seo/2026-12-05-goals-serp.md`），2026-12-07 连同「Signed-in users」一起搬到各自的文档页（`2026-12-07-docs-guides-serp.md` §2：
 *   两页抢同一组词），这里各留一句链接；地址、title、H1、description 不变；
 * - 2026-12-08（设计稿 `SeoCopyReview`）：#events 的 H2 带上 custom events（原来只在 description 里）；按钮 / 表单的场景搬去
 *   `/docs/track-button-clicks`，#events 末尾一句链过去；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`；2026-12-07 起面包屑多出 Docs 一级）。
 */
export const DocsSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.INSTALL.path,
    title: { id: 'docs.install.seo.title' },
    h1: { id: 'docs.install.seo.h1' },
    description: { id: 'docs.install.seo.description' },
    updated: '2026-12-08',
  },
  DocsCatalog.INSTALL,
);
