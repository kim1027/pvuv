import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';

/**
 * 文档「Signed-in users & retention」的 `<head>`（2026-12-07；选词见 `docs/seo/2026-12-07-docs-guides-serp.md`）。
 *
 * - 主词 track logged in users（第一页是论坛与小厂文档，能排上）进 title 与 H1；
 * - 长尾各做一个问句 H2：identify users web analytics javascript（CDP 意图，只作 API 那一节的问句）·
 *   retention report returning visitors cohort（全是读报表的文档，长尾）· returning visitor · sources that bring people back；
 * - title **不写 user retention**：那个词第一页全是大品牌，碰不动，也会把页面意图拉偏；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）。
 */
export const DocsUsersSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.USERS.path,
    title: { id: 'docs.users.seo.title' },
    h1: { id: 'docs.users.seo.h1' },
    description: { id: 'docs.users.seo.description' },
    updated: '2026-12-07',
  },
  DocsCatalog.USERS,
);
