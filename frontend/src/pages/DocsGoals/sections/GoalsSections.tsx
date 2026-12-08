import { observer } from 'mobx-react';
import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsGoalsContent } from '@/pages/DocsGoals/content';
import { DocsGoalsSeo } from '@/pages/DocsGoals/seo';
import { useStores } from '@/stores';

/*
 * 各节的文案在语言包 `docs.goals.<节>.*`（2026-12-07 i18n 第 1 期）。带 ASCII 单引号的代码（`'signup'`、`'29'`）作参数传：
 * ICU 里 `'` 是转义符，写进消息会吃掉引号。
 */

/**
 * 「How do I track signups and purchases as goals?」（#set-up）：页面目标与事件目标两种，在站点的 Goals 页加；
 * 事件的两处入口口径不同，分开写（2026-12-07 评审）：编辑器 M4 的事件列表是「近 7 天」（`GoalModal.tsx` 的说明，后端
 * `goal/service.rs` 的 `seen_events` 不带 period_days 时用 `SEEN_DAYS`），只能选、没有按钮；「Make it a goal」在 Goals 页本身——
 * 空状态的事件列表（`GoalsEmpty.tsx`，「LAST {days} DAYS」）与 15c 的建议胶囊（`GoalTiles.tsx`）——用的是当前选的周期
 * （`service.rs` 的 `report` 按报表区间取 `seen_events`）。
 * 弹窗里两种叫 Page visit / Custom event（`GoalModal.tsx`），正文用 page goal / event goal，括号里给界面上的叫法。
 *
 * 「sign in to add one」只给访客：已登录的状态只在浏览器确认身份后出现，预渲染的是访客版（与安装指南 #paste 同一条约定）。
 * 不链控制台地址：Goals 页的地址要站点 id，公开页拿不到。
 */
export const SetupSection = observer(() => {
  const { auth } = useStores();
  const intl = useIntl();

  return (
    <DocSection id={DocsGoalsContent.SETUP_ID} title={intl.formatMessage({ id: 'docs.goals.setup.title' })}>
      <p>
        <FormattedMessage id="docs.goals.setup.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.goals.setup.page" />
        </li>
        <li>
          <FormattedMessage id="docs.goals.setup.event" values={{ signup: <code>{DocsGoalsContent.SIGNUP_CALL}</code> }} />
        </li>
      </ul>
      <p>
        <FormattedMessage
          id="docs.goals.setup.p2"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.INSTALL.path}>{chunks}</Link> }}
        />
      </p>
      <DocNote>
        <FormattedMessage id="docs.goals.setup.note" />
        {auth.isLoggedIn ? null : (
          <>
            {' '}
            <FormattedMessage
              id="docs.goals.setup.signIn"
              values={{
                link: (chunks: React.ReactNode[]) => (
                  <Link to="/login" search={{ redirect: DocsGoalsSeo.meta.path }}>
                    {chunks}
                  </Link>
                ),
              }}
            />
          </>
        )}
      </DocNote>
    </DocSection>
  );
});

/**
 * 「How do I send revenue with an event?」（#revenue）：规则取自 `goal_report_repository.rs` 的 `revenue_amount`——
 * `props.revenue` 是 JSON 数字、且 `props.currency` 逐字等于目标币种（大写三字母）才累加；不带 currency 的不加。
 * 金额按币种的主单位展示（`NumberFormat.money`，29 → $29），所以写「不是分」。
 *
 * 「defer」一条是本页唯一一处：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），脚本跑完前调用会抛错；
 * 话术与其它文档页共用 `ScriptReadyNote`。
 */
export const RevenueSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsGoalsContent.REVENUE_ID} title={intl.formatMessage({ id: 'docs.goals.revenue.title' })}>
      <p>
        <FormattedMessage id="docs.goals.revenue.p1" />
      </p>
      <CodeSnippet code={DocsGoalsContent.REVENUE_CODE} showCopy={false} />
      <ul>
        <li>
          <FormattedMessage id="docs.goals.revenue.number" values={{ quoted: <code>{DocsGoalsContent.QUOTED_AMOUNT}</code> }} />
        </li>
        <li>
          <FormattedMessage id="docs.goals.revenue.currency" />
        </li>
        <li>
          <FormattedMessage id="docs.goals.revenue.other" />
        </li>
        <li>
          <FormattedMessage id="docs.goals.revenue.none" />
        </li>
      </ul>
      <ScriptReadyNote method="track" />
    </DocSection>
  );
};

/**
 * 「Does a goal count every time or once per visitor?」（#counting）：conversions 按事件计（带同一个 `key` 的只算一次，
 * 2026-12-07 用户「Uvmeter 是不是也可以去重」→「采用更通用的写法」，规则在 `GoalReportRepository::first_of_key`）、converters 按浏览器去重、
 * 转化率 = 有转化的真人访客 ÷ 期间真人访客（`goal-view.ts` 的口径注释，与后端同一定义）。示例数字标 Illustrative。
 *
 * 「算不算」看的是匹配的那条 pageview / 事件**自己**的判定是不是 clean（`goal_report_repository.rs` 的 `counts` 用 `is_clean()` 过滤事件），
 * 不是「所在访问有没有一条 clean pageview」，所以不写「from a human visit」。
 * 格子上没有「Visitors who converted」这个标签：大数字是转化数，下面一行是「N visitors · X% conversion rate」（`goal-view.ts` 的 `tile`），
 * 正文照界面上的样子说，不把自拟的名字加粗成界面名。
 */
export const CountingSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsGoalsContent.COUNTING_ID} title={intl.formatMessage({ id: 'docs.goals.counting.title' })}>
      <p>
        <FormattedMessage id="docs.goals.counting.p1" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.goals.counting.conversions" />
        </li>
        <li>
          <FormattedMessage id="docs.goals.counting.visitors" />
        </li>
      </ul>
      <p>
        <FormattedMessage id="docs.goals.counting.example" />
      </p>
      {/*
       * 设计稿 T3 文件头「/docs/track-conversion-goals links to T3 once」（2026-12-07）：紧跟转化率的示例，链到转化率计算器。
       * 用 div 不用 p：`DocSection` 的 `[&>p]:text-[15px]` 会压过这里的小字
       */}
      <div className="text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="docs.goals.counting.toolLine"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.RATE_CALCULATOR.path}>{chunks}</Link> }}
        />
      </div>
      <p>
        <FormattedMessage id="docs.goals.counting.key" />
      </p>
      <CodeSnippet code={DocsGoalsContent.KEY_CODE} showCopy={false} />
      <DocNote>
        <FormattedMessage id="docs.goals.counting.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「How do I see conversions and revenue by traffic source?」（#sources；2026-12-08 由「Which sources bring conversions?」改成带长尾
 * revenue by traffic source 的问法，锚点不变）：15.3 的 Credit 两档与 Break down by 四个页签（`goal-view.ts` 的
 * `CREDITS` / `BYS`、`creditNote`）；报表页头的周期与筛选照常作用（筛选跨报表保留，`ReportFilter`）。
 */
export const SourcesSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsGoalsContent.SOURCES_ID} title={intl.formatMessage({ id: 'docs.goals.sources.title' })}>
      <p>
        <FormattedMessage id="docs.goals.sources.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.goals.sources.credit" />
      </p>
      <ul>
        <li>
          <FormattedMessage id="docs.goals.sources.converting" />
        </li>
        <li>
          <FormattedMessage id="docs.goals.sources.first" />
        </li>
      </ul>
      <DocNote>
        <FormattedMessage id="docs.goals.sources.note" />
      </DocNote>
    </DocSection>
  );
};

/**
 * 「What happens to conversions from bots?」（#bots）：自身判为 bot / suspect 的匹配事件（`goal_report_repository.rs` 的 `is_bot_or_suspect`）只进 15.4「Not counted」卡，
 * 不进上面任何数字；爬虫直接排除；超过一半不是真人时标 MOSTLY NOT HUMAN（`NotCountedCard.tsx`）。
 */
export const BotsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsGoalsContent.BOTS_ID} title={intl.formatMessage({ id: 'docs.goals.bots.title' })}>
      <p>
        <FormattedMessage id="docs.goals.bots.p1" />
      </p>
      <p>
        <FormattedMessage id="docs.goals.bots.p2" />
      </p>
    </DocSection>
  );
};

/**
 * 「What are the rules for page and event goals?」（#rules）：一览表。漏斗的步骤与目标同一套匹配规则
 * （`modules/funnel` 复用目标的匹配），在这里链过去。
 */
export const RulesSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsGoalsContent.RULES_ID} title={intl.formatMessage({ id: 'docs.goals.rules.title' })}>
      <p>
        <FormattedMessage id="docs.goals.rules.p1" />
      </p>
      <DocsTable
        head={[intl.formatMessage({ id: 'docs.goals.rules.rule' }), intl.formatMessage({ id: 'docs.goals.rules.means' })]}
        rows={DocsGoalsContent.RULES.map(([name, text]) => [intl.formatMessage(name), intl.formatMessage(text)] as const)}
      />
      <DocNote>
        <FormattedMessage
          id="docs.goals.rules.funnels"
          values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.FUNNELS.path}>{chunks}</Link> }}
        />
      </DocNote>
    </DocSection>
  );
};
