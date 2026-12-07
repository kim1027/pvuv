import { Link } from '@tanstack/react-router';
import { CodeSnippet } from '@/components/CodeSnippet';
import { type HowToStep, HowToSteps, UiName as Ui } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsFunnelsContent } from '@/pages/DocsFunnels/content';

/**
 * 「How do I set up…」的四步（W5，设计稿样张「06 Docs · how-to steps (funnel)」，用户 2026-12-07「按建议」确认）：原来的四条列表变成四步，
 * 文字与图说照样张。截图由 `scripts/docs-shots`（`FunnelDocShots`）对演示站点「Sample app」截出，数字与下面的示例表一致
 * （1,200 → 312 → 205，中位 2 分钟 / 6 分钟）；清单里没有的图只显示文字步骤。
 *
 * 原列表里的匹配规则（`*`、事件名区分大小写）与「一步是 0 多半是拼错了」挪进第 2、3 步的图说，正文不再重复；反过来，起步漏斗、
 * 保存即覆盖全部历史、Not counted 这几件正文后面已经写了，图说里不再说一遍。
 */
class SetUpSteps {
  static readonly STEPS: readonly HowToStep[] = [
    {
      key: 'open',
      text: (
        <>
          Open your site’s <Ui>Funnels</Ui> page and click <Ui>+ New funnel</Ui>.
        </>
      ),
      shot: {
        id: DocsFunnelsContent.FIRST_SHOT,
        strip: 'Funnels page',
        alt: 'The Funnels page of a sample site with one funnel, Blog to newsletter. The + New funnel button is at the top right, next to the period.',
        caption: (
          <>
            A site with one funnel already. <Ui caption>+ New funnel</Ui> is at the top right, next to the period.
          </>
        ),
      },
    },
    {
      key: 'steps',
      text: (
        <>
          Name the funnel, then add the steps in order: <Ui>Page</Ui> <code>/pricing</code>, <Ui>Event</Ui> <code>signup_started</code>,{' '}
          <Ui>Page</Ui> <code>/welcome</code>. Click <Ui>+ Add step</Ui> for each new row.
        </>
      ),
      shot: {
        id: 'steps',
        strip: 'New funnel · name and steps',
        alt: 'The New funnel dialog. Name: Pricing to signup. Steps in order: Page /pricing, Event signup_started, Page /welcome, each with up, down and remove buttons, and + Add step below.',
        caption: (
          <>
            A <Ui caption>Page</Ui> step matches a path; <code>*</code> matches anything, as in <code>/blog/*</code>. An{' '}
            <Ui caption>Event</Ui> step matches an event name exactly, upper and lower case included. ↑ ↓ reorder, ✕ removes.
          </>
        ),
      },
    },
    {
      key: 'scope',
      text: (
        <>
          Under <Ui>Steps happen</Ui>, choose <Ui>In one visit</Ui> or <Ui>Within 7 days</Ui>, then check the preview: how many human visitors
          made each step in the last 7 days.
        </>
      ),
      shot: {
        id: 'scope',
        strip: 'New funnel · steps happen and preview',
        alt: 'The lower half of the New funnel dialog. Steps happen: In one visit is selected, Within 7 days is the other choice. Preview, last 7 days, human visitors: 1,200, 312, 205. Buttons: Cancel and Add funnel.',
        caption: (
          <>
            In one visit: every step in the same visit, which ends after 30 minutes without activity. Sample preview 1,200 → 312 → 205. A step
            with 0 usually means a mistyped path or event name.
          </>
        ),
      },
    },
    {
      key: 'report',
      text: (
        <>
          Click <Ui>Add funnel</Ui>. The report shows each step’s human visitors, how many left before the next step, and the median time the
          others took to get there.
        </>
      ),
      shot: {
        id: 'report',
        strip: 'Funnels page · the saved funnel',
        alt: 'The Funnels page with Pricing to signup selected: 17.1%, 205 of 1,200 human visitors made it. Steps: /pricing 1,200; signup_started 312, 888 left before it; /welcome 205, 107 left before it; with the median time to each next step.',
        caption: (
          <>
            Sample data: 205 of 1,200 human visitors made it, about 17%. The same numbers as the sample report under “Where do visitors drop
            off?”.
          </>
        ),
      },
    },
  ];
}

/**
 * 「How do I set up a conversion funnel?」（#set-up，主词所在的一节）：在哪儿建、几步（W5 四步，见 `SetUpSteps`）、示例三步、事件代码、起步漏斗。
 * 事实：2–8 步、页面 / 事件两种步与目标同一套匹配规则、都可再改（源站 `modules/funnel`）；预览最近 7 天（M5「PREVIEW · LAST 7 DAYS」）；
 * 起步漏斗取热门页面 + 第一个目标（`pages/SiteFunnels/FunnelsEmpty`）；从已存的事件算，保存即覆盖全部历史（同一文件的说明）。
 *
 * 「脚本加载完再调用」那条注：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），`defer` 脚本跑完前 `uvmeter` 不存在，直接调用会抛错；
 * 这一页只在这里出现一次代码，所以注也只写这一次；话术与其它文档页共用 `ScriptReadyNote`。
 */
export const SetUpSection = () => (
  <DocSection id={DocsFunnelsContent.SETUP_ID} title="How do I set up a conversion funnel?">
    <p>
      Open your site’s <strong className="text-ink">Funnels</strong> page, click <strong className="text-ink">+ New funnel</strong> and list
      two to eight steps in the order you expect people to take them. Each step is either a page or a custom event. Here is the signup funnel
      from the example below, step by step:
    </p>
    {/* 包一层：`DocSection` 给直接子级的 <ol> 加了序号与缩进（`[&>ol]:list-decimal pl-5`），W5 自己画编号圆，不能吃到那套样式 */}
    <div>
      <HowToSteps page={DocsFunnelsContent.SHOTS_PAGE} steps={SetUpSteps.STEPS} label={`How to set up a conversion funnel in ${SiteConfig.NAME}`} />
    </div>
    <p>A simple signup funnel looks like this:</p>
    <DocsTable head={['STEP', 'TYPE', 'MATCHES']} rows={DocsFunnelsContent.EXAMPLE_STEPS} />
    <p>Step 2 is an event, so your site sends it when someone starts signing up:</p>
    <CodeSnippet code={DocsFunnelsContent.EXAMPLE_EVENT_CODE} showCopy={false} />
    <ScriptReadyNote method="track" />
    <p>
      Funnels are worked out from the events you have already sent, so a new funnel covers your whole history as soon as you save it, and you
      can change any part of it later. If your site has no funnels yet, the page suggests a starter funnel built from your top pages and your
      first goal; add it with one click or build your own.
    </p>
    <DocNote>
      Steps follow the same matching rules as <Link to={DocsCatalog.GOALS.path}>conversion goals</Link>. To send custom events in the first
      place, see the <Link to={DocsCatalog.INSTALL.path}>install guide</Link>.
    </DocNote>
  </DocSection>
);

/**
 * 「Should the steps happen in one visit or within 7 days?」（#scope）：两种范围（文案照 M5 的说明）+ 严格顺序、每步取上一步之后最早的一次。
 * 「Within 7 days」按浏览器认人（访客 ID 是一方 cookie `_hm_vid`），跨设备就断开 —— 如实写，免得人以为是按账号。
 */
export const ScopeSection = () => (
  <DocSection id={DocsFunnelsContent.SCOPE_ID} title="Should the steps happen in one visit or within 7 days?">
    <p>
      Choose <strong className="text-ink">In one visit</strong> when people usually finish the path in one sitting, and{' '}
      <strong className="text-ink">Within 7 days</strong> when the decision takes longer than that.
    </p>
    <DocsTable head={['STEPS HAPPEN', 'WHAT COUNTS', 'GOOD FOR']} rows={DocsFunnelsContent.SCOPES} />
    <p>
      The order is strict either way. A step counts only after the previous one, and {SiteConfig.NAME} takes the earliest match after it. Someone who
      lands on <code>/welcome</code> before ever seeing <code>/pricing</code> hasn’t completed the example funnel, and someone who opens{' '}
      <code>/pricing</code> three times is still one visitor at step 1.
    </p>
    <DocNote>
      Both options follow one browser. Someone who reads your pricing on their phone and signs up on their laptop is two visitors to {SiteConfig.NAME},
      so the phone shows up as a drop-off.
    </DocNote>
  </DocSection>
);

/**
 * 「Where do visitors drop off?」（#drop-off，长尾 funnel report analytics drop off）：每步人数、流失、到下一步的中位时间（16.2）；
 * 走掉超过九成标红（`funnel-view.ts` 的 `HEAVY_DROP`）；「Where they drop」按第 1 步那次访问的渠道 / 设备 / 国家，低于整体那一步 ¾ 标红
 * （`FunnelDropCard` 的说明原文）。示例数字一律标 Sample。
 */
export const DropOffSection = () => (
  <DocSection id={DocsFunnelsContent.DROP_OFF_ID} title="Where do visitors drop off?">
    <p>
      Look for the step with the biggest drop-off. For each step the funnel report shows how many human visitors reached it, how many of them
      left before the next step, and the median time the others took to get there. A step that loses more than 9 in 10 of its visitors is
      shown in red.
    </p>
    <p>Sample report for the example funnel (illustrative numbers, not real data):</p>
    <DocsTable head={['STEP', 'HUMAN VISITORS', 'LEFT BEFORE NEXT STEP', 'MEDIAN TIME TO NEXT STEP']} rows={DocsFunnelsContent.SAMPLE_REPORT} />
    <p>
      Below it, <strong className="text-ink">Where they drop</strong> splits the funnel by the <strong className="text-ink">Channel</strong>,{' '}
      <strong className="text-ink">Device</strong> or <strong className="text-ink">Country</strong> of the visit in which step 1 happened.
      Each column is the share of visitors on the step before who made this step. A cell is red when that share is under ¾ of the funnel’s
      own rate for the step: that group stalls there. Click a row to filter every report by it.
    </p>
    <DocNote>
      Sample: if 26% of all visitors get from step 1 to step 2 but only 15% of phone visitors do, the phone cell is red, because 15% is under
      ¾ of 26%. Groups with fewer than 30 human visitors are tagged FEW VISITS; read them with care.
    </DocNote>
  </DocSection>
);

/**
 * 「How is funnel conversion calculated?」（#calculation）：按真人访客去重、完成率与上一周期比、筛选只管第 1 步、
 * 后面的步须在周期结束前发生、bot / suspect 单列「Not counted」（源站 `modules/funnel`，文案照 `funnel-view.ts`）。
 * 「算不算」看匹配那条 pageview / 事件自己的判定（`funnel_report_repository.rs` 的 `FunnelAudience` 复用目标的 `is_clean` /
 * `is_bot_or_suspect`），不是「所在访问有没有 clean pageview」，所以不写「a visit is human when…」。
 */
export const CalculationSection = () => (
  <DocSection id={DocsFunnelsContent.CALCULATION_ID} title="How is funnel conversion calculated?">
    <p>
      Funnel conversion is the share of human visitors who made step 1 and went on to make every later step, in order. The funnel’s tile shows
      it as “x of y human visitors made it” (in the sample above, 205 of 1,200, about 17%) and compares this completion rate with the previous
      period of the same length.
    </p>
    <ul>
      <li>
        <strong className="text-ink">Visitors, not visits.</strong> Each browser counts once per step, however many times it repeats the step.
      </li>
      <li>
        <strong className="text-ink">Humans only.</strong> A step counts only when the matching pageview or event was itself labelled clean.
        Visitors who started or “finished” the funnel with pageviews or events labelled bot or suspect appear on a separate{' '}
        <strong className="text-ink">Not counted</strong> line and are in none of the numbers.
      </li>
      <li>
        <strong className="text-ink">The period decides who enters.</strong> Step 1 has to happen in the period you picked, and later steps
        have to happen before that period ends, so people who started near the end may still be on their way.
      </li>
      <li>
        <strong className="text-ink">Filters apply to step 1.</strong> A filter from the report header, such as one channel or country,
        chooses who enters the funnel; later steps count wherever they happen.
      </li>
    </ul>
  </DocSection>
);

/**
 * 「Why does a funnel say it’s computing?」（#computing）：整区间缓存、含今天的区间 5 分钟后重算、3 秒内算不完先显示同区间的旧数或「计算中」、
 * 页面每 3 秒自己再问（`modules/report/report_cache.rs` 的 `ReportCache`、`core/report/computing-poller.ts`）；「通常 20 秒内、可以走开」照 16c 原文。
 */
export const ComputingSection = () => (
  <DocSection id={DocsFunnelsContent.COMPUTING_ID} title="Why does a funnel say it’s computing?">
    <p>
      Because following every visitor through the steps takes a moment over long ranges, usually under 20 seconds. If the numbers aren’t ready
      within about 3 seconds, the page shows the last numbers it has for the same range, or a computing notice, and refreshes itself every 3
      seconds until they arrive. You can leave the page; the result is kept for when you come back.
    </p>
    <ul>
      <li>A range that includes today is worked out again after 5 minutes, so today’s visits keep coming in.</li>
      <li>Saving changes to a funnel works it out again from scratch, so expect the notice once after you edit it.</li>
    </ul>
  </DocSection>
);
