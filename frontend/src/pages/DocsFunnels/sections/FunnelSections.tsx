import type React from 'react';
import { FormattedMessage, type IntlShape, type MessageDescriptor, useIntl } from 'react-intl';
import { CodeSnippet } from '@/components/CodeSnippet';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsFunnelsContent } from '@/pages/DocsFunnels/content';

/*
 * 各节的文案在语言包 `docs.funnels.<节>.*`（2026-12-07 i18n 第 1 期）；界面名字原来的 `<Ui>` / `<Ui caption>` 换成全局富文本标签 `<b>` / `<bc>`
 * （同一个 `UiName`，见 `components/RichText`），所以这里不再直接用 `UiName`。
 */

/**
 * 「How do I set up…」的四步（W5，设计稿样张「06 Docs · how-to steps (funnel)」，用户 2026-12-07「按建议」确认）：原来的四条列表变成四步，
 * 文字与图说照样张。截图由 `scripts/docs-shots`（`FunnelDocShots`）对演示站点「Sample app」截出，数字与下面的示例表一致
 * （1,200 → 312 → 205，中位 2 分钟 / 6 分钟）；清单里没有的图只显示文字步骤。
 *
 * 原列表里的匹配规则（`*`、事件名区分大小写）与「一步是 0 多半是拼错了」挪进第 2、3 步的图说，正文不再重复；反过来，起步漏斗、
 * 保存即覆盖全部历史、Not counted 这几件正文后面已经写了，图说里不再说一遍。
 *
 * 截图框的标题条与 `alt` 是纯字符串，要 `intl` 才能取，所以步骤由 `of(intl)` 现取，不是静态常量；截图 id 发布后不改（与截图文件名对应）。
 * key 一条条写全（不拼模板字符串），`locales:check` 才查得到拼错。
 */
class SetUpSteps {
  /** 四步：截图 id 与四段文案（第一步的 id 也给 TechArticle 的 `image` 用，见 `DocsFunnelsContent.FIRST_SHOT`）。 */
  private static readonly STEPS: ReadonlyArray<{
    shot: string;
    text: MessageDescriptor;
    strip: MessageDescriptor;
    alt: MessageDescriptor;
    caption: MessageDescriptor;
  }> = [
    {
      shot: DocsFunnelsContent.FIRST_SHOT,
      text: { id: 'docs.funnels.howTo.open' },
      strip: { id: 'docs.funnels.howTo.open.strip' },
      alt: { id: 'docs.funnels.howTo.open.alt' },
      caption: { id: 'docs.funnels.howTo.open.caption' },
    },
    {
      shot: 'steps',
      text: { id: 'docs.funnels.howTo.steps' },
      strip: { id: 'docs.funnels.howTo.steps.strip' },
      alt: { id: 'docs.funnels.howTo.steps.alt' },
      caption: { id: 'docs.funnels.howTo.steps.caption' },
    },
    {
      shot: 'scope',
      text: { id: 'docs.funnels.howTo.scope' },
      strip: { id: 'docs.funnels.howTo.scope.strip' },
      alt: { id: 'docs.funnels.howTo.scope.alt' },
      caption: { id: 'docs.funnels.howTo.scope.caption' },
    },
    {
      shot: 'report',
      text: { id: 'docs.funnels.howTo.report' },
      strip: { id: 'docs.funnels.howTo.report.strip' },
      alt: { id: 'docs.funnels.howTo.report.alt' },
      caption: { id: 'docs.funnels.howTo.report.caption' },
    },
  ];

  /**
   * @param intl 当前语言
   * @returns 交给 `HowToSteps` 的四步（文字 · 截图标题条 · alt · 图说）；步骤 key 用截图 id（四步各不相同）
   */
  static of(intl: IntlShape): readonly HowToStep[] {
    return SetUpSteps.STEPS.map((step) => ({
      key: step.shot,
      text: <FormattedMessage {...step.text} />,
      shot: {
        id: step.shot,
        strip: intl.formatMessage(step.strip),
        alt: intl.formatMessage(step.alt),
        caption: <FormattedMessage {...step.caption} />,
      },
    }));
  }
}

/**
 * 「How do I set up a conversion funnel?」（#set-up，主词所在的一节）：在哪儿建、几步（W5 四步，见 `SetUpSteps`）、示例三步、事件代码、起步漏斗。
 * 事实：2–8 步、页面 / 事件两种步与目标同一套匹配规则、都可再改（源站 `modules/funnel`）；预览最近 7 天（M5「PREVIEW · LAST 7 DAYS」）；
 * 起步漏斗取热门页面 + 第一个目标（`pages/SiteFunnels/FunnelsEmpty`）；从已存的事件算，保存即覆盖全部历史（同一文件的说明）。
 *
 * 「脚本加载完再调用」那条注：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），`defer` 脚本跑完前 `uvmeter` 不存在，直接调用会抛错；
 * 这一页只在这里出现一次代码，所以注也只写这一次；话术与其它文档页共用 `ScriptReadyNote`。
 */
export const SetUpSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsFunnelsContent.SETUP_ID} title={intl.formatMessage({ id: 'docs.funnels.setup.title' })}>
      <p>
        <FormattedMessage id="docs.funnels.setup.p1" />
      </p>
      {/* 包一层：`DocSection` 给直接子级的 <ol> 加了序号与缩进（`[&>ol]:list-decimal pl-5`），W5 自己画编号圆，不能吃到那套样式 */}
      <div>
        <HowToSteps
          page={DocsFunnelsContent.SHOTS_PAGE}
          steps={SetUpSteps.of(intl)}
          label={intl.formatMessage({ id: 'docs.funnels.howTo.label' }, { brand: SiteConfig.NAME })}
        />
      </div>
      <p>
        <FormattedMessage id="docs.funnels.setup.exampleIntro" />
      </p>
      <DocsTable
        head={[
          intl.formatMessage({ id: 'docs.funnels.setup.headStep' }),
          intl.formatMessage({ id: 'docs.funnels.setup.headType' }),
          intl.formatMessage({ id: 'docs.funnels.setup.headMatches' }),
        ]}
        rows={DocsFunnelsContent.EXAMPLE_STEPS.map(([n, type, match]) => [n, intl.formatMessage(type), match] as const)}
      />
      <p>
        <FormattedMessage id="docs.funnels.setup.eventIntro" />
      </p>
      <CodeSnippet code={DocsFunnelsContent.EXAMPLE_EVENT_CODE} showCopy={false} />
      <ScriptReadyNote method="track" />
      {/* 设计稿 06 link slot → T2（2026-12-07）：更多配方与计算器在工具页。用 div 不用 p：`DocSection` 的 `[&>p]:text-[15px]` 会压过这里的小字 */}
      <div className="text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="docs.funnels.setup.toolLine"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.FUNNEL_CALCULATOR.path}>{chunks}</Link> }}
        />
      </div>
      <p>
        <FormattedMessage id="docs.funnels.setup.history" />
      </p>
      <DocNote>
        <FormattedMessage
          id="docs.funnels.setup.note"
          values={{
            goals: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.GOALS.path}>{chunks}</Link>,
            install: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.INSTALL.path}>{chunks}</Link>,
          }}
        />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「Should the steps happen in one visit or within 7 days?」（#scope）：两种范围（文案照 M5 的说明）+ 严格顺序、每步取上一步之后最早的一次。
 * 「Within 7 days」按浏览器认人（访客 ID 是一方 cookie `_hm_vid`），跨设备就断开 —— 如实写，免得人以为是按账号。
 */
export const ScopeSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsFunnelsContent.SCOPE_ID} title={intl.formatMessage({ id: 'docs.funnels.scope.title' })}>
      <p>
        <FormattedMessage id="docs.funnels.scope.p1" />
      </p>
      <DocsTable
        head={[
          intl.formatMessage({ id: 'docs.funnels.scope.headHappen' }),
          intl.formatMessage({ id: 'docs.funnels.scope.headCounts' }),
          intl.formatMessage({ id: 'docs.funnels.scope.headGoodFor' }),
        ]}
        rows={DocsFunnelsContent.SCOPES.map((row) => row.map((cell) => intl.formatMessage(cell)) as [string, string, string])}
      />
      <p>
        <FormattedMessage id="docs.funnels.scope.order" values={{ brand: SiteConfig.NAME }} />
      </p>
      <DocNote>
        <FormattedMessage id="docs.funnels.scope.note" values={{ brand: SiteConfig.NAME }} />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「Where do visitors drop off?」（#drop-off，长尾 funnel report analytics drop off）：每步人数、流失、到下一步的中位时间（16.2）；
 * 走掉超过九成标红（`funnel-view.ts` 的 `HEAVY_DROP`）；「Where they drop」按第 1 步那次访问的渠道 / 设备 / 国家，低于整体那一步 ¾ 标红
 * （`FunnelDropCard` 的说明原文）。示例数字一律标 Sample。
 */
export const DropOffSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsFunnelsContent.DROP_OFF_ID} title={intl.formatMessage({ id: 'docs.funnels.dropOff.title' })}>
      <p>
        <FormattedMessage id="docs.funnels.dropOff.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.funnels.dropOff.sampleIntro" />
      </p>
      <DocsTable
        head={[
          intl.formatMessage({ id: 'docs.funnels.dropOff.headStep' }),
          intl.formatMessage({ id: 'docs.funnels.dropOff.headVisitors' }),
          intl.formatMessage({ id: 'docs.funnels.dropOff.headLeft' }),
          intl.formatMessage({ id: 'docs.funnels.dropOff.headMedian' }),
        ]}
        rows={DocsFunnelsContent.SAMPLE_REPORT.map(
          ([step, visitors, left, minutes]) =>
            [step, visitors, left, minutes === null ? '—' : intl.formatMessage({ id: 'docs.funnels.dropOff.minutes' }, { minutes })] as const,
        )}
      />
      <p>
        <FormattedMessage id="docs.funnels.dropOff.where" />
      </p>
      <DocNote>
        <FormattedMessage id="docs.funnels.dropOff.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「How is funnel conversion calculated?」（#calculation）：按真人访客去重、完成率与上一周期比、筛选只管第 1 步、
 * 后面的步须在周期结束前发生、bot / suspect 单列「Not counted」（源站 `modules/funnel`，文案照 `funnel-view.ts`）。
 * 「算不算」看匹配那条 pageview / 事件自己的判定（`funnel_report_repository.rs` 的 `FunnelAudience` 复用目标的 `is_clean` /
 * `is_bot_or_suspect`），不是「所在访问有没有 clean pageview」，所以不写「a visit is human when…」。
 */
export const CalculationSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsFunnelsContent.CALCULATION_ID} title={intl.formatMessage({ id: 'docs.funnels.calculation.title' })}>
      <p>
        <FormattedMessage id="docs.funnels.calculation.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.funnels.calculation.visitors" />
        </li>
        <li>
          <FormattedMessage id="docs.funnels.calculation.humans" />
        </li>
        <li>
          <FormattedMessage id="docs.funnels.calculation.period" />
        </li>
        <li>
          <FormattedMessage id="docs.funnels.calculation.filters" />
        </li>
      </ul>
    </DocSection>
  );
};

/**
 * 「Why does a funnel say it’s computing?」（#computing）：整区间缓存、含今天的区间 5 分钟后重算、3 秒内算不完先显示同区间的旧数或「计算中」、
 * 页面每 3 秒自己再问（`modules/report/report_cache.rs` 的 `ReportCache`、`core/report/computing-poller.ts`）；「通常 20 秒内、可以走开」照 16c 原文。
 */
export const ComputingSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsFunnelsContent.COMPUTING_ID} title={intl.formatMessage({ id: 'docs.funnels.computing.title' })}>
      <p>
        <FormattedMessage id="docs.funnels.computing.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.funnels.computing.today" />
        </li>
        <li>
          <FormattedMessage id="docs.funnels.computing.edit" />
        </li>
      </ul>
    </DocSection>
  );
};
