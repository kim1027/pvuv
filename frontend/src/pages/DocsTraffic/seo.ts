import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';

/**
 * 「来源与质量报表」文档页的 `<head>`（2026-12-07，选词见 `docs/seo/2026-12-07-docs-guides-serp.md` §1 / §2）。
 *
 * - 主词 traffic sources report（第一页几乎全是各家产品文档，能排上去）进 title 与 H1；
 * - 长尾 utm parameters channels report 落在「How do UTM campaigns show up?」一节；
 * - how to identify bot traffic in analytics / exclude bot traffic 是首页与安装指南的词，这里**不作标题**，判定只作定义一节；
 * - real time visitors website 是买插件意图，W4 只作短节，不追这个词；
 * - 品牌：title 的 ` — Uvmeter` 后缀、H1、首段第一句（`In Uvmeter, …`）三处（同文件 §2「品牌」）。
 */
export const DocsTrafficSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.TRAFFIC.path,
    title: `Traffic Sources Report: Channels, UTM, Bots — ${SiteConfig.NAME}`,
    h1: `Read the ${SiteConfig.NAME} traffic sources and quality reports`,
    description: `How ${SiteConfig.NAME} groups visits into channels, reads UTM tags, shows entry and exit pages and audience, and labels every pageview clean, suspect, bot or crawler.`,
    updated: '2026-12-07',
  },
  DocsCatalog.TRAFFIC,
);
