import DocSection from '@/layouts/DocsLayout/DocSection';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Who is on the site right now?」（#live，设计稿 W4 Last 30 minutes，挂在 04 Overview 顶部）。
 * 15 秒刷新、不受周期与筛选影响取自 `pages/SiteDashboard/LiveCard` 的脚注；「约一分钟内出现」是 SDK 3 秒成批 + 消费端入库的延迟。
 * 「real time visitors website」是买插件意图（SERP 文档 §1），这里只作短节，不追这个词。
 */
export const LiveSection = () => (
  <DocSection id={DocsTrafficContent.LIVE_ID} title="Who is on the site right now?">
    <p>
      The <strong className="text-ink">Last 30 minutes</strong> card at the top of a site’s <strong className="text-ink">Overview</strong>{' '}
      shows it: how many human visitors were on the site in that window, plus how many visitors were not human. Per-minute bars sit next to
      two short lists, <strong className="text-ink">Reading now</strong> (each person’s latest page, top 4) and{' '}
      <strong className="text-ink">Came from</strong> (their channels).
    </p>
    <p>
      When nobody is there, the card says <strong className="text-ink">Nobody right now</strong> and when the last human visit was. It ignores
      the period and filters, refreshes every 15 seconds while the tab is visible, and a new visit shows up within about a minute.
    </p>
  </DocSection>
);
