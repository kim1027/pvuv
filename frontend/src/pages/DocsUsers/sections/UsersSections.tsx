import { Link } from '@tanstack/react-router';
import { Callout } from '@/components/Callout';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsUsersContent } from '@/pages/DocsUsers/content';

/**
 * 「How do I identify signed-in users with JavaScript?」（#identify，长尾 identify users web analytics javascript）。
 * 由安装指南原来的 #users 一节搬来（2026-12-07），Callout 措辞照旧；补了 SDK 的几条事实（`packages/sdk/src`）：
 * ID 截到 64 字符、存在 localStorage 直到 `reset`，`reset` 开新会话但访客 ID 不变。
 *
 * 「defer」小注：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），脚本跑完前 `uvmeter` 不存在，直接调用会抛错；
 * 一页只说一次，放在第一次出现代码的这一节；话术与其它文档页共用 `ScriptReadyNote`。
 */
export const IdentifySection = () => (
  <DocSection id={DocsUsersContent.IDENTIFY_ID} title="How do I identify signed-in users with JavaScript?">
    <p>
      Call <code>uvmeter.identify</code> with your own ID for the person right after they sign in, and <code>uvmeter.reset</code> when they
      sign out. From then on, every pageview and event from that browser carries the ID, across visits, until reset is called.
    </p>
    <CodeSnippet code={DocsUsersContent.IDENTIFY_CODE} showCopy={false} />
    <ul>
      <li>
        The ID is cut to 64 characters and kept in the browser’s local storage, so later visits on that device stay linked without calling
        identify again.
      </li>
      <li>
        Call it on each device the person signs in on: that is what joins their phone and their laptop into{' '}
        <strong className="text-ink">one signed-in user</strong>.
      </li>
      <li>
        <code>reset</code> forgets the ID and starts a new session, so the next person on a shared device starts fresh. The browser’s visitor
        ID stays the same.
      </li>
    </ul>
    <ScriptReadyNote method="identify" />
    <Callout title="Use an internal ID, never an email address">
      Don’t send names, emails or other personal details in IDs, event properties or page addresses. The ID is stored as you send it, and our{' '}
      <Link to="/terms">Terms</Link> don’t allow it.
    </Callout>
  </DocSection>
);

/**
 * 「How do I read the cohort retention report?」（#cohorts，长尾 retention report returning visitors cohort）。
 * 事实照 `modules/report/retention_*` 与 `pages/SiteRetention/CohortCard.tsx`：固定最近 8 周、不跟周期走；筛选只作用于首访，回访不筛；
 * 每行最后一格有数的是本周、还在长；最老的同期群也只到 W7，W8 列一直空着（`retention-view.ts` 的 `WEEKS`），所以不写「1st … 8th week」。
 * 「Not enough history yet」不写具体要几周：界面直接给出第一行填上的日期，这里照它说，免得两处口径不一。
 */
export const CohortsSection = () => (
  <DocSection id={DocsUsersContent.COHORTS_ID} title="How do I read the cohort retention report?">
    <p>
      Open your site’s <strong className="text-ink">Retention</strong> page: each row is a weekly cohort, the people whose first human visit
      fell in that week, and each cell shows what share of them came back in one of the weeks after it.
    </p>
    <DocsTable head={['COLUMN', 'WHAT IT MEANS']} rows={DocsUsersContent.COHORT_PARTS} />
    <ul>
      <li>
        The grid always covers the <strong className="text-ink">last 8 weeks</strong> of cohorts, the newest being this week. The period
        picker doesn’t change it.
      </li>
      <li>
        The last filled cell in each row is the current week, still filling in, so a row has data for weeks 1 to 7 at most. Blank cells
        haven’t happened yet.
      </li>
      <li>
        Filters apply to the <strong className="text-ink">first visit</strong>: with Channel is Search, you see people who first came from
        search, and a return counts whatever brought them back.
      </li>
      <li>Only human visits count, both for the first visit and for coming back.</li>
    </ul>
    <DocNote>
      On a new site the grid says <strong className="text-ink">Not enough history yet</strong> and gives the date the first row fills in.{' '}
      <strong className="text-ink">New and returning</strong>, further down, works from the first day.
    </DocNote>
  </DocSection>
);

/**
 * 「Visitors or signed-in users: which should I look at?」（#visitors-or-users）：报表右上的切换（`visit::domain::Who`）。
 * Safari 一句照 `CohortCard.tsx` 的琥珀条（系统设计 §6.5 的已知限制）：界面只在用这些浏览器的人不到 1% 时不提，所以这里写「says so」。
 */
export const WhoSection = () => (
  <DocSection id={DocsUsersContent.WHO_ID} title="Visitors or signed-in users: which should I look at?">
    <p>
      Use <strong className="text-ink">Visitors</strong> until you’ve added identify, then switch to{' '}
      <strong className="text-ink">Signed-in users</strong>: it follows one person across browsers and devices instead of one browser.
    </p>
    <DocsTable head={['VIEW', 'ONE PERSON IS', 'GOOD TO KNOW']} rows={DocsUsersContent.WHO_ROWS} />
    <p>
      Safari and every iPhone browser forget a visitor after 7 days away, so from week 2 on, visitor retention reads lower than it really is
      when many of your readers use them. The report says so under the grid. Signed-in users don’t have this limit.
    </p>
    <DocNote>If your site hasn’t sent any IDs yet, the Signed-in users view shows the two lines of code above instead of a grid.</DocNote>
  </DocSection>
);

/**
 * 「What counts as a returning visitor?」（#returning）：17.2「New and returning」= 之前某个 UTC 日已见过；跟周期走。
 * 不说 cookieless：确实有一个一方 cookie `_hm_vid`（约 13 个月，`packages/sdk/src/identity.ts`），详情链安装指南 #cookies。
 */
export const ReturningSection = () => (
  <DocSection id={DocsUsersContent.RETURNING_ID} title="What counts as a returning visitor?">
    <p>
      A returning visitor is a browser that had already made a human visit on an earlier day (UTC days). The{' '}
      <strong className="text-ink">New and returning</strong> card on the <strong className="text-ink">Retention</strong> page shows both
      for each day, and follows the period you pick.
    </p>
    <p>
      {SiteConfig.NAME} recognises a browser by one first-party cookie, <code>_hm_vid</code>, a random ID kept for about 13 months. Cleared cookies, a
      private window or a new device make the same person new again; for people who sign in, identify closes that gap. What else is stored
      is in <Link to={DocsCatalog.INSTALL.path} hash="cookies">the install guide</Link>.
    </p>
  </DocSection>
);

/**
 * 「Which sources bring people back?」（#sources）：17.3「Which sources bring people who come back」，第 4 周已过完的同期群按首访渠道。
 * 渠道怎么判链 Traffic 一页；想看哪个来源带来转化（而不只是回访），链 Goals 的「First visit」归因。
 */
export const SourcesSection = () => (
  <DocSection id={DocsUsersContent.SOURCES_ID} title="Which sources bring people back?">
    <p>
      The <strong className="text-ink">Which sources bring people who come back</strong> card answers it: for the newest cohorts that have
      finished their fourth week, it lists the channel of each person’s first visit, how many came, and how many returned in week 4.
    </p>
    <ul>
      <li>Click a row to filter the whole page to people who first came from that channel.</li>
      <li>
        Channels follow the same rules as every report: see <Link to={DocsCatalog.TRAFFIC.path}>traffic sources</Link>.
      </li>
      <li>
        To see which sources bring people who sign up or buy, not only come back, use{' '}
        <Link to={DocsCatalog.GOALS.path}>conversion goals</Link> with first-visit credit.
      </li>
    </ul>
    <DocNote>Until a cohort has finished week 4, the card says so instead of showing a table.</DocNote>
  </DocSection>
);

/**
 * 「Why does the retention report say it’s computing?」（#computing）：与漏斗同一套 `ReportCache`
 * （`modules/report/report_cache.rs`：整区间缓存、含今天的 5 分钟后算新、等 3 秒算不完回「计算中」，前端每 3 秒再问）。
 * 「usually under 20 seconds」照界面原话（`CohortCard.tsx`）。
 */
export const ComputingSection = () => (
  <DocSection id={DocsUsersContent.COMPUTING_ID} title="Why does the retention report say it’s computing?">
    <p>
      Because it works out who came back from every human visit in the last 8 weeks, which can take a moment the first time: usually under 20
      seconds. You can leave the page; it checks again every few seconds on its own, and the result is ready when you’re back.
    </p>
    <DocNote>
      Results are kept. When the grid includes today it is worked out again after 5 minutes, and while that runs you see the previous
      numbers.
    </DocNote>
  </DocSection>
);
