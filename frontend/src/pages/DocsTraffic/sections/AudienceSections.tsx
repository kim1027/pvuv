import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Which pages do people enter and leave on?」（#pages，设计稿 11 Pages）：All pages 的列口径表 + 进入 / 退出 / 外链三张表。
 * 外链那张表的细节 2026-12-08 搬去 #outbound（`OutboundSection`），这里一句指过去。文案在语言包 `docs.traffic.pages.*`。
 */
export const PagesSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.PAGES_ID} title={intl.formatMessage({ id: 'docs.traffic.pages.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.pages.p1" />
      </p>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.traffic.pages.headColumn' }), intl.formatMessage({ id: 'docs.traffic.pages.headMeans' })]}
        rows={DocsTrafficContent.PAGE_COLUMNS.map(([name, text]) => [intl.formatMessage(name), intl.formatMessage(text)] as const)}
      />
      <p>
        <FormattedMessage
          id="docs.traffic.pages.outbound"
          values={{
            link: (chunks: React.ReactNode[]) => (
              <Link to={DocsCatalog.TRAFFIC.path} hash={DocsTrafficContent.OUTBOUND_ID}>
                {chunks}
              </Link>
            ),
          }}
        />
      </p>
    </DocSection>
  );
};

/**
 * 「How do I track outbound link clicks?」（#outbound，2026-12-08，长尾 track outbound link clicks，
 * `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.1；这个词归这一页，按钮点击文档换个问法答一句、链过来，设计稿 Notes OPEN 30）。
 * 事实：SDK 自动发 `outbound_click`，只认 http(s)、主机名与当前页不同就算（`packages/sdk/src/tracker.ts`）——所以子域名也算出站，
 * 这点出乎意料、值得写；11.4 Outbound links 只算真人。要把某个外链算作转化得另发事件：自动事件不在「设为目标」的候选里。
 */
export const OutboundSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.OUTBOUND_ID} title={intl.formatMessage({ id: 'docs.traffic.outbound.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.outbound.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.outbound.p2" />
      </p>
      <p>
        <FormattedMessage
          id="docs.traffic.outbound.p3"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.CLICKS.path}>{chunks}</Link> }}
        />
      </p>
    </DocSection>
  );
};

/**
 * 「Where are your visitors and what do they use?」（#audience，设计稿 13 Audience）。
 * 位置来自 Cloudflare 边缘、不存 IP（隐私政策同一说法）；设备按屏宽分（< 768 手机、< 1024 平板），没有屏宽时退回 user agent；
 * 语言只取主子标签；屏宽分档与看板一致。文案在语言包 `docs.traffic.audience.*`。
 */
export const AudienceSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.AUDIENCE_ID} title={intl.formatMessage({ id: 'docs.traffic.audience.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.audience.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.traffic.audience.location" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.audience.devices" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.audience.browser" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.audience.languages" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.audience.screens" />
        </li>
      </ul>
    </DocSection>
  );
};
