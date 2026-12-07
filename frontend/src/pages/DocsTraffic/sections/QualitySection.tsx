import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「What do clean, suspect, bot and crawler mean?」（#verdicts，设计稿 14 Traffic quality）：四种判定的定义 + 质量报表各卡片怎么读。
 *
 * 分工（`docs/seo/2026-12-07-docs-guides-serp.md` §2）：「识别 / 排除机器人流量」是首页与安装指南的词，这里只作定义，
 * 怎么判的链到首页一次、蜜罐链到安装指南的 #honeypot。
 * 异常日规则取自 `modules/stats` 的 `UnusualDayRule`（≥ 中位数 2 倍、且高 ≥ 5 个百分点、且当天 ≥ 50 pageview），与看板 14.2 的脚注同一说法。
 * 原来末尾有一条 DocNote 说「14.5 Ad protection 卡标 Soon」：2026-12-07 用户「AdSense 先不提，等我们把功能上了」，
 * 控制台删了那张卡，这里一起删（`docs/product.md`）。
 *
 * 首句不写「as it arrives」也不写「之后会改判」（2026-12-07 评审）：`uvmeter-core/src/score/outcome.rs` 的 `ScoreStage` 预留了
 * Session / Batch 两审，但现在只有边缘的 Realtime 一审在写（`score/scorer.rs`），每日群体改判也还没做（`docs/product.md`「尚未实现」）；
 * 写「到达时定」将来会过时，写「会改判」现在不真，所以只说「给每个 pageview 一个判定」。
 * 文案在语言包 `docs.traffic.quality.*` 与 `docs.traffic.verdict.*`。
 */
export const QualitySection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsTrafficContent.VERDICTS_ID} title={intl.formatMessage({ id: 'docs.traffic.quality.title' })}>
      <p>
        <FormattedMessage id="docs.traffic.quality.p1" values={{ brand: SiteConfig.NAME }} />
      </p>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.traffic.quality.headVerdict' }), intl.formatMessage({ id: 'docs.traffic.quality.headMeans' })]}
        rows={DocsTrafficContent.VERDICTS.map(([verdict, text]) => [verdict, intl.formatMessage(text)] as const)}
      />
      <p>
        <FormattedMessage
          id="docs.traffic.quality.links"
          values={{
            home: (chunks: React.ReactNode[]) => <Link to="/">{chunks}</Link>,
            honeypot: (chunks: React.ReactNode[]) => (
              <Link to={DocsCatalog.INSTALL.path} hash="honeypot">
                {chunks}
              </Link>
            ),
            // 设计稿 T4：crawler 定义处链到爬虫 UA 工具页（T4 的入链之一，2026-12-07）
            crawlers: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.CRAWLER_AGENTS.path}>{chunks}</Link>,
          }}
        />
      </p>
      <p>
        <FormattedMessage id="docs.traffic.quality.report" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.traffic.quality.unusual" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.quality.share" />
        </li>
        <li>
          <FormattedMessage id="docs.traffic.quality.rest" />
        </li>
      </ul>
    </DocSection>
  );
};
