import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { DocsClicksContent } from '@/pages/DocsClicks/content';

/**
 * 文档「按钮点击与表单」的 `<head>`（2026-12-08，设计稿 06c；选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.4、
 * `docs/seo/2026-12-07-zh-serp.md` §8）。第一页是各家的指南 / 帮助文档，小厂能进，与文档页同型；没有一家把按钮点击、表单提交与
 * 自动记的外链放在一页，合一页是差异。
 *
 * - 主词 how to track button clicks（中文「按钮点击 统计」）进 title 与 H1，首句直接回答（GEO）；
 * - 长尾各一个问句 H2：track form submissions · 外链会不会自动记（换个问法答一句，`track outbound link clicks` 归来源报表文档的
 *   #outbound，两页不抢同一个词）· click as a conversion goal（W5 三步截图）· why don’t I see my clicks；
 * - `track custom events javascript` 与 API 参考留在安装指南；收入、转化率、归因留在目标文档；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）；不加 FAQPage（首页那组是唯一一组产品问答）。TechArticle 带第 1 步截图。
 */
export const DocsClicksSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.CLICKS.path,
    title: { id: 'docs.clicks.seo.title' },
    h1: { id: 'docs.clicks.seo.h1' },
    description: { id: 'docs.clicks.seo.description' },
    updated: '2026-12-08',
    shot: { page: DocsClicksContent.SHOTS_PAGE, step: DocsClicksContent.FIRST_SHOT },
  },
  DocsCatalog.CLICKS,
);
