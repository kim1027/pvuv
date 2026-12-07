import { SiteConfig } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';

/**
 * 首页的文案数据（设计稿 01 Home）。只放「同一份内容被两处用到」的部分：
 * FAQ 同时画在页面上、写进 FAQPage 结构化数据，必须是同一份，否则搜索引擎看到的问答与页面不一致。
 * 计费问答不在这里：它们只在定价页（`PricingContent.FAQ`），两组不重叠。
 *
 * 诚实规则（设计稿保留的）：不写 guaranteed、不点名竞品、不说 cookieless、不写自托管。
 *
 * 2026-12-07 改版（用户「AdSense 先不提，等我们把功能上了」，设计稿 01 同日）：去掉 AdSense 的两问与「What counts as invalid traffic?」，
 * 换成统计 + 转化的三问（会不会算进机器人、转化率怎么算、单页应用）；口径与文档「Goals & revenue」「Install guide」一致。
 * 「Will ad blockers stop it?」的答案**仍偏离设计稿**：设计稿写「可以经自己域名的小代理转发」，但安装指南（06 #domain）写明代理会让
 * 网络层检测失效、暂不推荐（SOON）。两页不能互相矛盾，以指南的诚实说法为准（2026-12-03 起就是这样）。
 */
export class HomeContent {
  static readonly FAQ: readonly FaqItem[] = [
    {
      question: `Does ${SiteConfig.NAME} count bots in my visitors or conversions?`,
      answer:
        'No. Every number — visitors, pageviews, goals, revenue, funnels, retention — counts only visits judged clean. Suspect visits, bots and crawlers are shown separately in Traffic quality, so you can see what was left out and why.',
    },
    {
      question: 'How is a conversion rate worked out?',
      answer:
        'Human visitors who reached the goal ÷ all human visitors in the same period. A visitor who converts twice counts once in the rate; the conversion count shows both.',
    },
    {
      question: 'Does it work with single-page apps?',
      answer:
        'Yes. Page changes made with the browser’s history API are counted as pageviews by default, so React, Vue and similar apps need no extra code. The install guide shows how to turn it off.',
      link: { text: 'install guide', to: '/docs/install-analytics-script' },
    },
    {
      question: 'Where is my data kept?',
      answer: `Visits are collected on Cloudflare’s network and stored in ${SiteConfig.NAME}’s database. IP addresses are hashed at the edge and never stored, and raw visits are deleted after 24 months. The Privacy Policy lists everything we keep.`,
      link: { text: 'Privacy Policy', to: '/privacy' },
    },
    {
      question: 'Will ad blockers stop it?',
      answer:
        'Some might. Serving the script from your own domain, so it isn’t on shared blocklists, is planned. A do-it-yourself proxy works today but weakens bot detection; the install guide explains why.',
      link: { text: 'install guide', to: '/docs/install-analytics-script' },
    },
  ];
}
