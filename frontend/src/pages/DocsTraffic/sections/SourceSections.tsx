import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「How are visits grouped into channels?」（#channels，设计稿 12 Sources · Channels）：七个渠道按判定顺序列表。
 * 渠道只看访问的第一条事件（`ChannelInput` 的文件头）；fbclid 单独不算 Paid 是 `ChannelClassifier` 文件头写明的取舍，照实写出来，
 * 免得有人以为 Facebook 广告漏算。
 * 表后原有一段 AI 的诚实边界（2026-12-07，系统设计 site-reports §18 第 5 条「文档照实写」）：只认得出点了 AI 助手里的链接来的访问；
 * 被去掉 referrer 又没带 UTM 的点击仍是 Direct；AI 爬虫多数不执行脚本、不进报表。不写成「从不出现」：`CrawlerCatalog` 认得
 * GPTBot / ClaudeBot / PerplexityBot 等，万一执行了脚本，会以爬虫身份列在 14 的 Crawlers 里。
 * 2026-12-08 那一段原样搬进新的 #ai 一节（`AiSection`），这里只留一句指过去：同一页不把一段话说两遍。
 * 文案在语言包 `docs.traffic.channels.*` 与 `docs.traffic.channel.*`。
 */
export const ChannelsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.CHANNELS_ID} title={intl.formatMessage({ id: 'docs.traffic.channels.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.channels.p1" />
      </p>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.traffic.channels.headChannel' }), intl.formatMessage({ id: 'docs.traffic.channels.headWhen' })]}
        rows={DocsTrafficContent.CHANNELS.map(([name, rule]) => [intl.formatMessage(name), intl.formatMessage(rule)] as const)}
      />
      <p>
        <FormattedMessage
          id="docs.traffic.channels.ai"
          values={{
            link: (chunks: React.ReactNode[]) => (
              <Link to={DocsCatalog.TRAFFIC.path} hash={DocsTrafficContent.AI_ID}>
                {chunks}
              </Link>
            ),
          }}
        />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.channels.report" />
      </p>
      <DocNote>
        <FormattedMessage id="docs.traffic.channels.fbclid" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「How do I track ChatGPT and other AI referral traffic?」（#ai，2026-12-08，长尾 track ChatGPT / AI referral traffic，
 * `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.3-2：AI 渠道的词落在这篇的一节里）。先直接回答「不用设置」（GEO），
 * 再说在哪看（12 Channels 的 AI 一行、Referring sites、15.3 What brings 按渠道），最后是原在 #channels 的诚实边界（原样搬来）。
 * 认法取自 `ChannelClassifier`（来源主机在 `AI_HOSTS`，或 utm_source 正好是其中一个域名）。文案在语言包 `docs.traffic.ai.*`。
 */
export const AiSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.AI_ID} title={intl.formatMessage({ id: 'docs.traffic.ai.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.ai.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.ai.where" />
      </p>
      <DocNote>
        <FormattedMessage id="docs.traffic.ai.limits" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「How do UTM parameters show up in the report?」（#campaigns，长尾 utm parameters channels report，设计稿 12 Campaigns / Paid clicks；
 * 2026-12-08 由「How do UTM campaigns show up?」改成带 utm parameters 的问法，锚点不变）。
 * 新的 UTM 组合开新会话：SDK 的会话规则（`packages/sdk/src`，30 分钟无操作、UTC 换日、换 UTM 三种情况开新会话）。
 * Paid clicks 泛写「ad click IDs such as gclid」，不列具体广告网络：表按访问记下的任何点击 ID 分组
 * （`modules/report/report_repository.rs` 的 `paid_clicks`；`uvmeter-core/src/page/page_url.rs` 的 `CLICK_ID_PARAMS` 认 gclid、fbclid、
 * ttclid、msclkid、ref），比渠道规则的三种宽。所以只中性地说「带点击 ID 的访问、按网络、多少是真人」，不说「你付费的点击」，
 * 也不说 fbclid 被排除在外（2026-12-07 评审）；fbclid 单独不算 Paid 渠道那条注在 Channels 一节，照旧。
 * 文案在语言包 `docs.traffic.campaigns.*`。
 */
export const CampaignsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.CAMPAIGNS_ID} title={intl.formatMessage({ id: 'docs.traffic.campaigns.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.campaigns.p1" />
      </p>
      <CodeSnippet code={DocsTrafficContent.UTM_LINK} showCopy={false} />
      {/* 设计稿 T1：文档的 UTM 一节用「UTM builder」锚文本链到工具页（工具页的入链之一，2026-12-07） */}
      <p>
        <FormattedMessage
          id="docs.traffic.campaigns.builder"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.UTM_BUILDER.path}>{chunks}</Link> }}
        />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.campaigns.session" />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.campaigns.paid" />
      </p>
    </DocSection>
  );
};
