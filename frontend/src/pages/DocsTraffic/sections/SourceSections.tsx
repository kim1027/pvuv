import { Link } from '@tanstack/react-router';
import { CodeSnippet } from '@/components/CodeSnippet';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「How are visits grouped into channels?」（#channels，设计稿 12 Sources · Channels）：七个渠道按判定顺序列表。
 * 渠道只看访问的第一条事件（`ChannelInput` 的文件头）；fbclid 单独不算 Paid 是 `ChannelClassifier` 文件头写明的取舍，照实写出来，
 * 免得有人以为 Facebook 广告漏算。
 * 表后一段 AI 的诚实边界（2026-12-07，系统设计 site-reports §18 第 5 条「文档照实写」）：只认得出点了 AI 助手里的链接来的访问；
 * 被去掉 referrer 又没带 UTM 的点击仍是 Direct；AI 爬虫多数不执行脚本、不进报表。不写成「从不出现」：`CrawlerCatalog` 认得
 * GPTBot / ClaudeBot / PerplexityBot 等，万一执行了脚本，会以爬虫身份列在 14 的 Crawlers 里。
 */
export const ChannelsSection = () => (
  <DocSection id={DocsTrafficContent.CHANNELS_ID} title="How are visits grouped into channels?">
    <p>
      Each visit gets one channel, decided by the first event of the visit: its referrer, its UTM tags and any ad click ID. The rules are
      checked in this order, and the first match wins:
    </p>
    <DocsTable head={['CHANNEL', 'WHEN A VISIT LANDS HERE']} rows={DocsTrafficContent.CHANNELS} />
    <p>
      <strong className="text-ink">AI</strong> counts people who clicked a link in an AI assistant’s answer. When the assistant’s app drops
      the referrer and adds no UTM tag, the visit counts as Direct. AI crawlers that fetch your pages are not AI visits: most don’t run
      the script, so they never reach your reports, and the few that do are listed by name under Crawlers on Traffic quality.
    </p>
    <p>
      The <strong className="text-ink">Sources</strong> report lists the channels with visitors, share, change against the previous period
      and human share. <strong className="text-ink">Referring sites</strong> lists the sites behind them, lowercased and without{' '}
      <code>www.</code>; links from your own site don’t count.
    </p>
    <DocNote>
      A Facebook <code>fbclid</code> on its own doesn’t make a visit Paid: Facebook adds it to ordinary shares too. Tag your ads with a paid{' '}
      <code>utm_medium</code> instead.
    </DocNote>
  </DocSection>
);

/**
 * 「How do UTM campaigns show up?」（#campaigns，长尾 utm parameters channels report，设计稿 12 Campaigns / Paid clicks）。
 * 新的 UTM 组合开新会话：SDK 的会话规则（`packages/sdk/src`，30 分钟无操作、UTC 换日、换 UTM 三种情况开新会话）。
 * Paid clicks 泛写「ad click IDs such as gclid」，不列具体广告网络：表按访问记下的任何点击 ID 分组
 * （`modules/report/report_repository.rs` 的 `paid_clicks`；`uvmeter-core/src/page/page_url.rs` 的 `CLICK_ID_PARAMS` 认 gclid、fbclid、
 * ttclid、msclkid、ref），比渠道规则的三种宽。所以只中性地说「带点击 ID 的访问、按网络、多少是真人」，不说「你付费的点击」，
 * 也不说 fbclid 被排除在外（2026-12-07 评审）；fbclid 单独不算 Paid 渠道那条注在 Channels 一节，照旧。
 */
export const CampaignsSection = () => (
  <DocSection id={DocsTrafficContent.CAMPAIGNS_ID} title="How do UTM campaigns show up?">
    <p>
      Tag your links with <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code>, and the{' '}
      <strong className="text-ink">Campaigns</strong> card on <strong className="text-ink">Sources</strong> shows them under three tabs:
      Campaign, Source and Medium. This link, for example, is counted under the Email channel:
    </p>
    <CodeSnippet code={DocsTrafficContent.UTM_LINK} showCopy={false} />
    {/* 设计稿 T1：文档的 UTM 一节用「UTM builder」锚文本链到工具页（工具页的入链之一，2026-12-07） */}
    <p>
      To tag a link and see which channel it lands in before you share it, use the free{' '}
      <Link to={ToolCatalog.UTM_BUILDER.path}>UTM builder</Link>.
    </p>
    <p>
      Tags are read from the first event of the visit, so moving to another page doesn’t change its campaign. When someone comes back with a
      different source, medium or campaign, a new session starts, and each click is credited to its own campaign.
    </p>
    <p>
      <strong className="text-ink">Paid clicks</strong> lists visits that arrived with an ad click ID in the address, such as{' '}
      <code>gclid</code>, grouped by ad network: ad clicks (bots included), how many were human, how many weren’t, and the human share.
    </p>
  </DocSection>
);
