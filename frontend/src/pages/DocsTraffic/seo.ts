import { DocsArticleSeo } from '@/core/docs/docs-article-seo';
import { DocsCatalog } from '@/core/docs/docs-catalog';

/**
 * 「来源与质量报表」文档页的 `<head>`（2026-12-07，选词见 `docs/seo/2026-12-07-docs-guides-serp.md` §1 / §2）。
 *
 * - 主词 traffic sources report（第一页几乎全是各家产品文档，能排上去）进 title 与 H1；
 * - 长尾 utm parameters channels report 落在 #campaigns（2026-12-08 H2 改成「How do UTM parameters show up in the report?」：
 *   原标题里没有 utm parameters）；
 * - 2026-12-08 补两个长尾，各一节（设计稿 `SeoCopyReview`）：track ChatGPT / AI referral traffic → #ai（`en-home-longtail-serp.md` §4.3-2：
 *   AI 渠道的词落在这篇的一节里）；track outbound link clicks → #outbound（§4.1，这篇独占，按钮点击文档换个问法答一句、链过来）；
 * - how to identify bot traffic in analytics / exclude bot traffic 是首页与安装指南的词，这里**不作标题**，判定只作定义一节；
 * - real time visitors website 是买插件意图，W4 只作短节，不追这个词；
 * - 品牌：title 的 ` — Uvmeter` 后缀、H1、首段第一句（`In Uvmeter, …`）三处（同文件 §2「品牌」）。
 */
export const DocsTrafficSeo = new DocsArticleSeo(
  {
    path: DocsCatalog.TRAFFIC.path,
    title: { id: 'docs.traffic.seo.title' },
    h1: { id: 'docs.traffic.seo.h1' },
    description: { id: 'docs.traffic.seo.description' },
    updated: '2026-12-08',
  },
  DocsCatalog.TRAFFIC,
);
