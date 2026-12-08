import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsContent } from '@/pages/Docs/content';

/*
 * 安装指南各节的文案在语言包 `docs.install.<节>.*`（2026-12-07 i18n 第 1 期）；各节讲事实出处的注释留在这里，讲措辞的跟着文案搬进了语言包。
 */

/**
 * 「How do I know it’s working?」（设计稿 06 #check）：按顺序排查的五条。第 5 条是订阅的 200% 上限（2026-12-03「设置上限」），
 * 上限在 Phase 4 才在边缘实现；这一页与条款同版上线（见 `pages/Legal/content.ts` 文件头的 ⚠）。
 */
export const CheckSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="check" title={intl.formatMessage({ id: 'docs.install.check.title' })}>
      <p>
        <FormattedMessage id="docs.install.check.p1" />
      </p>
      <ol>
        {DocsContent.CHECKS.map((item) => (
          <li key={item.id}>
            <FormattedMessage {...item} />
          </li>
        ))}
      </ol>
    </DocSection>
  );
};

/**
 * 「How do I track custom events, like signups and purchases?」（#events，长尾 track custom events javascript 留在这一页；
 * 2026-12-08 H2 带上 custom events，原来这个词只在 description 里）。
 * 原来末尾有一条 SOON（看板还没有事件报表），2026-12-05 15 Goals 上线后换成指向下一节；2026-12-07「Goals & revenue」「Signed-in users」
 * 两节搬到各自的文档页（`docs/seo/2026-12-07-docs-guides-serp.md` §2），这里各留一句链接。
 *
 * 「脚本加载完再调用」一句是 2026-12-07 补的：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），`defer` 脚本跑完前
 * `uvmeter` 还不存在，直接调用会抛错；那句话与其它三篇文档共用 `ScriptReadyNote`。
 */
export const EventsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="events" title={intl.formatMessage({ id: 'docs.install.events.title' })}>
      <p>
        <FormattedMessage id="docs.install.events.p1" />
      </p>
      <CodeSnippet code={DocsContent.TRACK_CODE} showCopy={false} />
      <ScriptReadyNote method="track" />
      <DocNote>
        <FormattedMessage id="docs.install.events.limits" />
      </DocNote>
      {/* 2026-12-08 按钮 / 表单的场景在第六篇文档里（设计稿 SeoCopyReview）：锚文本就是那一页的主词，这一页的 custom events 词不动 */}
      <p>
        <FormattedMessage
          id="docs.install.events.clicks"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.CLICKS.path}>{chunks}</Link> }}
        />
      </p>
      {/* 两个 span 留着搬走的两节的旧锚点（设计稿 06，2026-12-07）：已收录或被外链的 #goals-and-events / #users 落到这两句上，不落空 */}
      <DocNote>
        <span id="goals-and-events">
          <FormattedMessage
            id="docs.install.events.goals"
            values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.GOALS.path}>{chunks}</Link> }}
          />
        </span>{' '}
        <span id="users">
          <FormattedMessage
            id="docs.install.events.users"
            values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.USERS.path}>{chunks}</Link> }}
          />
        </span>
      </DocNote>
    </DocSection>
  );
};

/** 「Does it count pageviews in single-page apps?」（#spa）：默认开；关掉的写法带上当前站点 ID。 */
export const SpaSection = ({ siteId }: { siteId: string }) => {
  const intl = useIntl();
  return (
    <DocSection id="spa" title={intl.formatMessage({ id: 'docs.install.spa.title' })}>
      <p>
        <FormattedMessage id="docs.install.spa.p1" />
      </p>
      <CodeSnippet code={DocsContent.embedNoSpa(siteId)} showCopy={false} />
    </DocSection>
  );
};

/** 「How do I keep pages out of my stats?」（#exclude）。 */
export const ExcludeSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="exclude" title={intl.formatMessage({ id: 'docs.install.exclude.title' })}>
      <p>
        <FormattedMessage id="docs.install.exclude.p1" />
      </p>
      <CodeSnippet code={DocsContent.EXCLUDE_CODE} showCopy={false} />
    </DocSection>
  );
};

/** 「How do I exclude bot traffic with a honeypot link?」（#honeypot，长尾 exclude bot traffic 放在这里）。 */
export const HoneypotSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="honeypot" title={intl.formatMessage({ id: 'docs.install.honeypot.title' })}>
      <p>
        <FormattedMessage id="docs.install.honeypot.p1" />
      </p>
      <CodeSnippet code={DocsContent.HONEYPOT_CODE} showCopy={false} />
      <DocNote>
        <FormattedMessage id="docs.install.honeypot.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「Can I serve the script from my own domain?」（#domain，SOON）：`data-api` 能用，但经代理后边缘看到的是代理的网络，
 * 抓机房机器人的网络检查就失效了 —— 所以不推荐，如实写。首页 FAQ「Will ad blockers stop it?」与这里保持一致。
 */
export const DomainSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="domain" title={intl.formatMessage({ id: 'docs.install.domain.title' })} soon>
      <p>
        <FormattedMessage id="docs.install.domain.p1" />
      </p>
    </DocSection>
  );
};

/**
 * 「Does Uvmeter use cookies?」（#cookies）：不说 cookieless。比设计稿多写了一句访客 ID 在 localStorage 也有一份
 * （`packages/sdk/src/identity.ts` 确实这样存，隐私政策也这么写），两页说法一致。
 */
export const CookiesSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="cookies" title={intl.formatMessage({ id: 'docs.install.cookies.title' })}>
      <p>
        <FormattedMessage
          id="docs.install.cookies.p1"
          values={{ link: (chunks: React.ReactNode[]) => <Link to="/privacy">{chunks}</Link> }}
        />
      </p>
    </DocSection>
  );
};

/** 「Reference」（#reference）：选项一览表，窄屏横向滚动。第一列是代码，不译。 */
export const ReferenceSection = () => {
  const intl = useIntl();
  return (
    <DocSection id="reference" title={intl.formatMessage({ id: 'docs.install.reference.title' })}>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.install.reference.option' }), intl.formatMessage({ id: 'docs.install.reference.does' })]}
        rows={DocsContent.REFERENCE.map((row) => [row.option, intl.formatMessage(row.does)] as const)}
      />
    </DocSection>
  );
};
