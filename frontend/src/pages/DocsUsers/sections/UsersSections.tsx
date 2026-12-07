import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Callout } from '@/components/Callout';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsUsersContent } from '@/pages/DocsUsers/content';

/* 各节的文案在语言包 `docs.users.<节>.*`（2026-12-07 i18n 第 1 期）。 */

/**
 * 「How do I identify signed-in users with JavaScript?」（#identify，长尾 identify users web analytics javascript）。
 * 由安装指南原来的 #users 一节搬来（2026-12-07），Callout 措辞照旧；补了 SDK 的几条事实（`packages/sdk/src`）：
 * ID 截到 64 字符、存在 localStorage 直到 `reset`，`reset` 开新会话但访客 ID 不变。
 *
 * 「defer」小注：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），脚本跑完前 `uvmeter` 不存在，直接调用会抛错；
 * 一页只说一次，放在第一次出现代码的这一节；话术与其它文档页共用 `ScriptReadyNote`。
 */
export const IdentifySection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.IDENTIFY_ID} title={intl.formatMessage({ id: 'docs.users.identify.title' })}>
      <p>
        <FormattedMessage id="docs.users.identify.p1" />
      </p>
      <CodeSnippet code={DocsUsersContent.IDENTIFY_CODE} showCopy={false} />
      <ul>
        <li>
          <FormattedMessage id="docs.users.identify.stored" />
        </li>
        <li>
          <FormattedMessage id="docs.users.identify.devices" />
        </li>
        <li>
          <FormattedMessage id="docs.users.identify.reset" />
        </li>
      </ul>
      <ScriptReadyNote method="identify" />
      <Callout title={intl.formatMessage({ id: 'docs.users.identify.calloutTitle' })}>
        <FormattedMessage
          id="docs.users.identify.callout"
          values={{ link: (chunks: React.ReactNode[]) => <Link to="/terms">{chunks}</Link> }}
        />
      </Callout>
    </DocSection>
  );
};

/**
 * 「How do I read the cohort retention report?」（#cohorts，长尾 retention report returning visitors cohort）。
 * 事实照 `modules/report/retention_*` 与 `pages/SiteRetention/CohortCard.tsx`：固定最近 8 周、不跟周期走；筛选只作用于首访，回访不筛；
 * 每行最后一格有数的是本周、还在长；最老的同期群也只到 W7，W8 列一直空着（`retention-view.ts` 的 `WEEKS`），所以不写「1st … 8th week」。
 * 「Not enough history yet」不写具体要几周：界面直接给出第一行填上的日期，这里照它说，免得两处口径不一。
 */
export const CohortsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.COHORTS_ID} title={intl.formatMessage({ id: 'docs.users.cohorts.title' })}>
      <p>
        <FormattedMessage id="docs.users.cohorts.p1" />
      </p>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.users.cohorts.headColumn' }), intl.formatMessage({ id: 'docs.users.cohorts.headMeans' })]}
        rows={DocsUsersContent.COHORT_PARTS.map(([name, text]) => [intl.formatMessage(name), intl.formatMessage(text)] as const)}
      />
      <ul>
        <li>
          <FormattedMessage id="docs.users.cohorts.grid" />
        </li>
        <li>
          <FormattedMessage id="docs.users.cohorts.lastCell" />
        </li>
        <li>
          <FormattedMessage id="docs.users.cohorts.filters" />
        </li>
        <li>
          <FormattedMessage id="docs.users.cohorts.humans" />
        </li>
      </ul>
      <DocNote>
        <FormattedMessage id="docs.users.cohorts.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「Visitors or signed-in users: which should I look at?」（#visitors-or-users）：报表右上的切换（`visit::domain::Who`）。
 * Safari 一句照 `CohortCard.tsx` 的琥珀条（系统设计 §6.5 的已知限制）：界面只在用这些浏览器的人不到 1% 时不提，所以这里写「says so」。
 */
export const WhoSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.WHO_ID} title={intl.formatMessage({ id: 'docs.users.who.title' })}>
      <p>
        <FormattedMessage id="docs.users.who.p1" />
      </p>
      <DocsTable
        head={[
          intl.formatMessage({ id: 'docs.users.who.headView' }),
          intl.formatMessage({ id: 'docs.users.who.headOne' }),
          intl.formatMessage({ id: 'docs.users.who.headKnow' }),
        ]}
        rows={DocsUsersContent.WHO_ROWS.map((row) => row.map((cell) => intl.formatMessage(cell)) as [string, string, string])}
      />
      <p>
        <FormattedMessage id="docs.users.who.safari" />
      </p>
      <DocNote>
        <FormattedMessage id="docs.users.who.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「What counts as a returning visitor?」（#returning）：17.2「New and returning」= 之前某个 UTC 日已见过；跟周期走。
 * 不说 cookieless：确实有一个一方 cookie `_hm_vid`（约 13 个月，`packages/sdk/src/identity.ts`），详情链安装指南 #cookies。
 */
export const ReturningSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.RETURNING_ID} title={intl.formatMessage({ id: 'docs.users.returning.title' })}>
      <p>
        <FormattedMessage id="docs.users.returning.p1" />
      </p>
      <p>
        <FormattedMessage
          id="docs.users.returning.p2"
          values={{
            brand: SiteConfig.NAME,
            link: (chunks: React.ReactNode[]) => (
              <Link to={DocsCatalog.INSTALL.path} hash="cookies">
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
 * 「Which sources bring people back?」（#sources）：17.3「Which sources bring people who come back」，第 4 周已过完的同期群按首访渠道。
 * 渠道怎么判链 Traffic 一页；想看哪个来源带来转化（而不只是回访），链 Goals 的「First visit」归因。
 */
export const SourcesSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.SOURCES_ID} title={intl.formatMessage({ id: 'docs.users.sources.title' })}>
      <p>
        <FormattedMessage id="docs.users.sources.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.users.sources.filter" />
        </li>
        <li>
          <FormattedMessage
            id="docs.users.sources.channels"
            values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.TRAFFIC.path}>{chunks}</Link> }}
          />
        </li>
        <li>
          <FormattedMessage
            id="docs.users.sources.goals"
            values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.GOALS.path}>{chunks}</Link> }}
          />
        </li>
      </ul>
      <DocNote>
        <FormattedMessage id="docs.users.sources.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「Why does the retention report say it’s computing?」（#computing）：与漏斗同一套 `ReportCache`
 * （`modules/report/report_cache.rs`：整区间缓存、含今天的 5 分钟后算新、等 3 秒算不完回「计算中」，前端每 3 秒再问）。
 * 「usually under 20 seconds」照界面原话（`CohortCard.tsx`）。
 */
export const ComputingSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsUsersContent.COMPUTING_ID} title={intl.formatMessage({ id: 'docs.users.computing.title' })}>
      <p>
        <FormattedMessage id="docs.users.computing.p1" />
      </p>
      <DocNote>
        <FormattedMessage id="docs.users.computing.note" />
      </DocNote>
    </DocSection>
  );
};
