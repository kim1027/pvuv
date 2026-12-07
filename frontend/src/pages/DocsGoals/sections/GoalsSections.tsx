import { Link } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsGoalsContent } from '@/pages/DocsGoals/content';
import { DocsGoalsSeo } from '@/pages/DocsGoals/seo';
import { useStores } from '@/stores';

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

  return (
    <DocSection id={DocsGoalsContent.SETUP_ID} title="How do I track signups and purchases as goals?">
      <p>
        Add a goal on your site’s <strong className="text-ink">Goals</strong> page, and pick one of two kinds:
      </p>
      <ul>
        <li>
          <strong className="text-ink">Page goal</strong> (<em>Page visit</em>): someone reaches a page, such as{' '}
          <code>/thank-you</code> or <code>/welcome</code>. No code needed beyond the script you already have.
        </li>
        <li>
          <strong className="text-ink">Event goal</strong> (<em>Custom event</em>): your site sends an event, such as{' '}
          <code>uvmeter.track('signup')</code> after a signup or <code>purchase</code> after checkout. Use it for anything that isn’t a page
          of its own, and for revenue.
        </li>
      </ul>
      <p>
        In the goal editor, the event list shows the custom events your site sent in the last 7 days, with how many: pick one, or type a name
        your site doesn’t send yet. The <strong className="text-ink">Goals</strong> page also lists events from the period you’re viewing that
        aren’t goals yet, each with <strong className="text-ink">Make it a goal</strong>, which opens the editor with that event chosen. New to
        events? See <Link to={DocsCatalog.INSTALL.path}>how to send your first event</Link>.
      </p>
      <DocNote>
        A new goal is worked out from the visits and events you already have, so it shows your whole history right away; editing a goal
        recounts it the same way.
        {auth.isLoggedIn ? null : (
          <>
            {' '}
            Goals live under each site in the dashboard:{' '}
            <Link to="/login" search={{ redirect: DocsGoalsSeo.meta.path }}>
              sign in
            </Link>{' '}
            to add one.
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
export const RevenueSection = () => (
  <DocSection id={DocsGoalsContent.REVENUE_ID} title="How do I send revenue with an event?">
    <p>
      Send the amount as <code>revenue</code> and the currency as <code>currency</code> with the event, then tick{' '}
      <strong className="text-ink">This event carries revenue</strong> on the event goal and choose the same currency.
    </p>
    <CodeSnippet code={DocsGoalsContent.REVENUE_CODE} showCopy={false} />
    <ul>
      <li>
        <code>revenue</code> must be a number: <code>29</code>, not <code>'29'</code>. It’s read in the currency’s main unit, so{' '}
        <code>29</code> means $29, not 29 cents.
      </li>
      <li>
        <code>currency</code> is the 3-letter code in capitals, the same one the goal uses (USD unless you pick another). Each goal has one
        currency.
      </li>
      <li>A purchase sent in another currency, or without a currency, still counts as a conversion; its amount just isn’t added.</li>
      <li>
        Until the first amount arrives, the goal shows <em>No revenue amount sent yet</em>.
      </li>
    </ul>
    <ScriptReadyNote method="track" />
  </DocSection>
);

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
export const CountingSection = () => (
  <DocSection id={DocsGoalsContent.COUNTING_ID} title="Does a goal count every time or once per visitor?">
    <p>Both, in different numbers. Each goal’s tile shows:</p>
    <ul>
      <li>
        The big number, conversions: every matching pageview or event that was itself labelled clean. Someone who buys twice counts twice.
      </li>
      <li>
        The line below it, <em>N visitors · X% conversion rate</em>: the visitors who converted, each browser once however many times it
        converted, and that number ÷ all human visitors in the period.
      </li>
    </ul>
    <p>
      Illustrative: 40 purchases from 32 visitors, out of 1,600 human visitors, is a 2% conversion rate. Each tile also compares with the
      previous period of the same length.
    </p>
    <p>
      If the same purchase can be sent twice, because someone reloads the thank-you page or has it open in two tabs, pass a key such as the
      order ID as the third argument. Events with the same name and key count once, and their revenue is added once.
    </p>
    <CodeSnippet code={DocsGoalsContent.KEY_CODE} showCopy={false} />
    <DocNote>
      The first one recorded counts, with the label it was given, even if a later repeat falls in another period. A key is up to 64
      characters; events without one all count.
    </DocNote>
  </DocSection>
);

/**
 * 「Which sources bring conversions?」（#sources）：15.3 的 Credit 两档与 Break down by 四个页签（`goal-view.ts` 的
 * `CREDITS` / `BYS`、`creditNote`）；报表页头的周期与筛选照常作用（筛选跨报表保留，`ReportFilter`）。
 */
export const SourcesSection = () => (
  <DocSection id={DocsGoalsContent.SOURCES_ID} title="Which sources bring conversions?">
    <p>
      Select a goal’s tile, then read <strong className="text-ink">What brings</strong> it below: human visitors, conversions, conversion rate and revenue,
      broken down by <strong className="text-ink">Channel</strong>, <strong className="text-ink">Source</strong>,{' '}
      <strong className="text-ink">Campaign</strong> or <strong className="text-ink">Landing page</strong> (top 20 rows each).
    </p>
    <p>
      <strong className="text-ink">Credit</strong> decides which visit gets the conversion:
    </p>
    <ul>
      <li>
        <strong className="text-ink">Converting visit</strong> (the default): where the visit that converted came from.
      </li>
      <li>
        <strong className="text-ink">First visit</strong>: where that browser first came from, up to 13 months back. Useful when people read
        a post today and buy next week.
      </li>
    </ul>
    <DocNote>
      The period and any filters you set on other reports for this site apply here too. Click a row to filter every report by it.
    </DocNote>
  </DocSection>
);

/**
 * 「What happens to conversions from bots?」（#bots）：自身判为 bot / suspect 的匹配事件（`goal_report_repository.rs` 的 `is_bot_or_suspect`）只进 15.4「Not counted」卡，
 * 不进上面任何数字；爬虫直接排除；超过一半不是真人时标 MOSTLY NOT HUMAN（`NotCountedCard.tsx`）。
 */
export const BotsSection = () => (
  <DocSection id={DocsGoalsContent.BOTS_ID} title="What happens to conversions from bots?">
    <p>
      They’re kept out of every number above and listed on their own in the <strong className="text-ink">Not counted</strong> card: matching
      pageviews and events labelled bot or suspect, per goal, with their share of all its events, the top reason they were flagged and the top
      network they came from. Known crawlers are left out entirely.
    </p>
    <p>
      So fake signups and form spam don’t inflate your conversion rate. When more than half of a goal’s events are labelled bot or suspect,
      the goal is tagged <strong className="text-ink">MOSTLY NOT HUMAN</strong>: a good moment to add a captcha or a honeypot to that
      form.
    </p>
  </DocSection>
);

/**
 * 「What are the rules for page and event goals?」（#rules）：一览表。漏斗的步骤与目标同一套匹配规则
 * （`modules/funnel` 复用目标的匹配），在这里链过去。
 */
export const RulesSection = () => (
  <DocSection id={DocsGoalsContent.RULES_ID} title="What are the rules for page and event goals?">
    <p>Page goals match by path and event goals by exact name; revenue belongs to event goals only. The details:</p>
    <DocsTable head={['RULE', 'WHAT IT MEANS']} rows={DocsGoalsContent.RULES} />
    <DocNote>
      <Link to={DocsCatalog.FUNNELS.path}>Funnel steps</Link> match pages and events by the same rules, so a path or event name that works
      for a goal works as a step too.
    </DocNote>
  </DocSection>
);
