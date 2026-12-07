import { FormattedMessage, useIntl } from 'react-intl';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Which pages do people enter and leave on?」（#pages，设计稿 11 Pages）：All pages 的列口径表 + 进入 / 退出 / 外链三张表。
 * 外链点击由 SDK 自动记（`outbound_click`：链到别的主机名的链接），所以写「no code」。文案在语言包 `docs.traffic.pages.*`。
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
        <FormattedMessage id="docs.traffic.pages.outbound" />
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
