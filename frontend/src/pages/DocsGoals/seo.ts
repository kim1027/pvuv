import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';

/**
 * 「Goals & revenue」文档页的 `<head>`（2026-12-07 从安装指南拆出来成页；选词见 `docs/seo/2026-12-07-docs-guides-serp.md`）。
 *
 * - 主词 track conversion goals 进 title 与 H1；description（152 字符）讲能看到什么：转化、转化率、收入、来源，只算真人；
 * - 长尾各做一个问句 H2：track signups and purchases as goals · send revenue with an event · goal counts every time or once per visitor
 *   （conversions / converters / conversion rate）· revenue by traffic source（2026-12-08 由「which sources bring conversions」改成
 *   「How do I see conversions and revenue by traffic source?」，那一节本来就按渠道 / 来源 / 活动 / 进入页列收入）· conversions from bots；
 * - 安装指南留着的词（track custom events javascript 等）这里不做标题，只链过去；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）。
 */
export const DocsGoalsSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.GOALS.path,
    title: { id: 'docs.goals.seo.title' },
    h1: { id: 'docs.goals.seo.h1' },
    description: { id: 'docs.goals.seo.description' },
    updated: '2026-12-08',
  },
  DocsCatalog.GOALS,
);
