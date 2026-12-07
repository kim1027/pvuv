import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';

/**
 * 「Goals & revenue」文档页的 `<head>`（2026-12-07 从安装指南拆出来成页；选词见 `docs/seo/2026-12-07-docs-guides-serp.md`）。
 *
 * - 主词 track conversion goals 进 title 与 H1；description（152 字符）讲能看到什么：转化、转化率、收入、来源，只算真人；
 * - 长尾各做一个问句 H2：track signups and purchases as goals · send revenue with an event · goal counts every time or once per visitor
 *   （conversions / converters / conversion rate）· which sources bring conversions · conversions from bots；
 * - 安装指南留着的词（track custom events javascript 等）这里不做标题，只链过去；
 * - 结构化数据：TechArticle + BreadcrumbList（`DocsArticleSeo`）。
 */
export const DocsGoalsSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.GOALS.path,
    title: `How to Track Conversion Goals and Revenue — ${SiteConfig.NAME}`,
    h1: `Track conversion goals and revenue in ${SiteConfig.NAME}`,
    description:
      'Turn signups, purchases and thank-you pages into goals. See conversions, conversion rate, revenue and the sources behind them, counted from humans only.',
    updated: '2026-12-07',
  },
  DocsCatalog.GOALS,
);
