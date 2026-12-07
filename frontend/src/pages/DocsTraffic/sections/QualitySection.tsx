import { Link } from '@tanstack/react-router';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「What do clean, suspect, bot and crawler mean?」（#verdicts，设计稿 14 Traffic quality）：四种判定的定义 + 质量报表各卡片怎么读。
 *
 * 分工（`docs/seo/2026-12-07-docs-guides-serp.md` §2）：「识别 / 排除机器人流量」是首页与安装指南的词，这里只作定义，
 * 怎么判的链到首页一次、蜜罐链到安装指南的 #honeypot。
 * 异常日规则取自 `modules/stats` 的 `UnusualDayRule`（≥ 中位数 2 倍、且高 ≥ 5 个百分点、且当天 ≥ 50 pageview），与看板 14.2 的脚注同一说法。
 * 14.5 广告防护还没做：只在 DocNote 里标 SOON，整节不挂 SOON（其余内容都已上线）。
 *
 * 首句不写「as it arrives」也不写「之后会改判」（2026-12-07 评审）：`uvmeter-core/src/score/outcome.rs` 的 `ScoreStage` 预留了
 * Session / Batch 两审，但现在只有边缘的 Realtime 一审在写（`score/scorer.rs`），每日群体改判也还没做（项目 CLAUDE.md「尚未实现」）；
 * 写「到达时定」将来会过时，写「会改判」现在不真，所以只说「给每个 pageview 一个判定」。
 */
export const QualitySection = () => (
  <DocSection id={DocsTrafficContent.VERDICTS_ID} title="What do clean, suspect, bot and crawler mean?">
    <p>
      They are the four verdicts {SiteConfig.NAME} gives each pageview, and only clean is counted in your numbers. A visit is
      human if it has at least one clean pageview; visitors are distinct browsers.
    </p>
    <DocsTable head={['VERDICT', 'WHAT IT MEANS']} rows={DocsTrafficContent.VERDICTS} />
    <p>
      The home page explains <Link to="/">how bot detection works</Link>. To add one more trap of your own, see the{' '}
      <Link to={DocsCatalog.INSTALL.path} hash="honeypot">
        honeypot link
      </Link>{' '}
      in the install guide.
    </p>
    <p>
      The <strong className="text-ink">Traffic quality</strong> report is the one place that counts pageviews of every verdict. It opens with a
      verdict bar, tiles and a daily chart of the not-human share, with unusual days marked. Below it:
    </p>
    <ul>
      <li>
        <strong className="text-ink">Unusual days</strong>: a day is unusual when its not-human share is at least twice the period’s median, at
        least 5 percentage points above it, and the day had 50 pageviews or more. Each row shows the not-human share, the usual (median) share,
        the top reason and the top network, with details for up to 7 days.
      </li>
      <li>
        <strong className="text-ink">Human share by</strong> Source, Page and Country, sorted by not-human pageviews.
      </li>
      <li>
        <strong className="text-ink">Where the rest comes from</strong>: Crawlers by name and operator; Why flagged, by signal and what it means,
        with the signals that always mean a bot marked (one visit can trip several); and Networks, by organisation and ASN, with data centers
        marked.
      </li>
    </ul>
    <DocNote>
      The <strong className="text-ink">Ad protection</strong> card on the same report is marked Soon: keeping ad tags away from bot and suspect
      visits isn’t built yet.
    </DocNote>
  </DocSection>
);
