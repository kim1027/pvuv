import { FormattedMessage, useIntl } from 'react-intl';
import DocSection from '@/layouts/DocsLayout/DocSection';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Who is on the site right now?」（#live，设计稿 W4 Last 30 minutes，挂在 04 Overview 顶部）。
 * 15 秒刷新、不受周期与筛选影响取自 `pages/SiteDashboard/LiveCard` 的脚注；「约一分钟内出现」是 SDK 3 秒成批 + 消费端入库的延迟。
 * 「real time visitors website」是买插件意图（SERP 文档 §1），这里只作短节，不追这个词。文案在语言包 `docs.traffic.live.*`。
 */
export const LiveSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.LIVE_ID} title={intl.formatMessage({ id: 'docs.traffic.live.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.live.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.live.p2" />
      </p>
    </DocSection>
  );
};
