import { Link } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { Callout } from '@/components/Callout';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsContent } from '@/pages/Docs/content';
import { DocsSeo } from '@/pages/Docs/seo';
import DocSection from '@/pages/Docs/sections/DocSection';
import { useStores } from '@/stores';

/**
 * 「How do I know it’s working?」（设计稿 06 #check）：按顺序排查的五条。第 5 条是订阅的 200% 上限（2026-12-03「设置上限」），
 * 上限在 Phase 4 才在边缘实现；这一页与条款同版上线（见 `pages/Legal/content.ts` 文件头的 ⚠）。
 */
export const CheckSection = () => (
  <DocSection id="check" title="How do I know it’s working?">
    <p>Open your site in an ordinary browser window, then open the site’s dashboard. The visit appears within about a minute. Nothing yet? Check these, in order:</p>
    <ol className="m-0 list-decimal pl-5 text-[15px] leading-[1.8]">
      <li>
        The tag is on the page: in your browser’s developer tools, the Network tab shows <code>insight.js</code> loading.
      </li>
      <li>
        The page’s domain is on the site’s list in <strong className="text-ink">Settings &amp; code</strong>. Visits from other domains are dropped.
      </li>
      <li>An ad blocker or privacy extension isn’t blocking the script. Try a window without extensions.</li>
      <li>You aren’t testing with an automated browser. Those visits are counted as bots, so they won’t appear in the human numbers.</li>
      <li>
        Your account hasn’t reached twice its plan this month. At 200% collection pauses until the 1st;{' '}
        <strong className="text-ink">Plan &amp; usage</strong> says so.
      </li>
    </ol>
  </DocSection>
);

/**
 * 「How do I track signups, purchases and other events?」（#events）。原来末尾有一条 SOON（看板还没有事件报表），
 * 2026-12-05 15 Goals 上线后不再属实，换成指向下一节的一句。
 */
export const EventsSection = () => (
  <DocSection id="events" title="How do I track signups, purchases and other events?">
    <p>
      Call <code>uvmeter.track</code> with an event name and, if you like, a few properties. Pageviews, time on page and clicks on links to
      other sites are recorded without any code.
    </p>
    <CodeSnippet code={DocsContent.TRACK_CODE} showCopy={false} />
    <p className="text-sm! leading-relaxed! text-muted">Event names are up to 64 characters. Events carry the same verdict as the visit they came from.</p>
    <p className="text-sm! leading-relaxed! text-muted">
      To count an event as a conversion, make it a goal: see <a href={`#${DocsContent.GOALS_ID}`}>how to count conversions and revenue</a>.
    </p>
  </DocSection>
);

/**
 * 「How do I count conversions and revenue?」（#goals-and-events，设计稿 06 Goals & revenue，2026-12-05 与 15 同版上线；
 * 选词见 `docs/seo/2026-12-05-goals-serp.md`：conversion goals 与 revenue tracking 两个长尾放在这一个 H2）。
 * 不写目标数量上限（内测期间不限、之后未定）；identify 有自己的一节（#users），这里只链过去。
 * 「sign in」只给访客：已登录的状态只在浏览器确认身份后出现，预渲染的是访客版（与 #paste 同一条约定）。
 */
export const GoalsSection = observer(() => {
  const { auth } = useStores();

  return (
    <DocSection id={DocsContent.GOALS_ID} title="How do I count conversions and revenue?">
      <p>
        Make a page or an event a goal on your site’s <strong className="text-ink">Goals</strong> page: a thank-you page, a signup, a
        purchase. Each goal shows how many human visitors converted, the conversion rate, and which sources brought them. To see money as
        well, send the amount and currency with the event:
      </p>
      <CodeSnippet code={DocsContent.REVENUE_CODE} showCopy={false} />
      <ul className="m-0 list-disc pl-5 text-[15px] leading-[1.8]">
        <li>
          <strong className="text-ink">Events</strong> match by exact name, case included: <code>Signup</code> and <code>signup</code> are
          different events.
        </li>
        <li>
          <strong className="text-ink">Pages</strong> match by path, without the domain or the query string. <code>*</code> matches anything,
          so <code>/thank-you*</code> also counts <code>/thank-you/pro</code>.
        </li>
        <li>
          <strong className="text-ink">Revenue</strong> is added only in the goal’s currency, and only when <code>revenue</code> is a number.
          A purchase in another currency still counts as a conversion.
        </li>
        <li>
          A new goal counts your <strong className="text-ink">whole history</strong> straight away. Conversions from bot or suspect visits
          are listed apart and never added to your numbers.
        </li>
      </ul>
      <p className="text-sm! leading-relaxed! text-muted">
        Goals are under each site in the dashboard
        {auth.isLoggedIn ? null : (
          <>
            :{' '}
            <Link to="/login" search={{ redirect: DocsSeo.PATH }}>
              sign in
            </Link>{' '}
            to add one
          </>
        )}
        . To tie conversions to signed-in users, see <a href="#users">signed-in users</a>.
      </p>
    </DocSection>
  );
});

/** 「How do I connect visits to signed-in users?」（#users）：条款不允许传个人信息，在这里就提醒。 */
export const UsersSection = () => (
  <DocSection id={DocsContent.USERS_ID} title="How do I connect visits to signed-in users?">
    <p>
      After a user signs in, call <code>uvmeter.identify</code> with your own ID for them. When they sign out, call{' '}
      <code>uvmeter.reset</code> so the next person on that device starts fresh.
    </p>
    <CodeSnippet code={DocsContent.IDENTIFY_CODE} showCopy={false} />
    <Callout title="Use an internal ID, never an email address">
      Don’t send names, emails or other personal details in IDs, event properties or page addresses. Our <Link to="/terms">Terms</Link>{' '}
      don’t allow it.
    </Callout>
  </DocSection>
);

/** 「Does it count pageviews in single-page apps?」（#spa）：默认开；关掉的写法带上当前站点 ID。 */
export const SpaSection = ({ siteId }: { siteId: string }) => (
  <DocSection id="spa" title="Does it count pageviews in single-page apps?">
    <p>
      Yes, by default. When your app changes the address without reloading, that counts as a new pageview, and time on the previous page is
      closed off. If your router already reloads pages, or you want to count views yourself, turn it off:
    </p>
    <CodeSnippet code={DocsContent.embedNoSpa(siteId)} showCopy={false} />
  </DocSection>
);

/** 「How do I keep pages out of my stats?」（#exclude）。 */
export const ExcludeSection = () => (
  <DocSection id="exclude" title="How do I keep pages out of my stats?">
    <p>
      List their paths in <code>data-exclude</code>, separated by commas. <code>*</code> matches anything, and nothing is sent from those
      pages.
    </p>
    <CodeSnippet code={DocsContent.EXCLUDE_CODE} showCopy={false} />
  </DocSection>
);

/** 「How do I exclude bot traffic with a honeypot link?」（#honeypot，长尾 exclude bot traffic 放在这里）。 */
export const HoneypotSection = () => (
  <DocSection id="honeypot" title="How do I exclude bot traffic with a honeypot link?">
    <p>
      Bot traffic is labelled and kept out of your numbers without any setup. A honeypot adds one more trap: a link people can’t see or
      reach, so anything that clicks it is a script, and that visit is counted as a bot.
    </p>
    <CodeSnippet code={DocsContent.HONEYPOT_CODE} showCopy={false} />
    <p className="text-sm! leading-relaxed! text-muted">Keep it out of keyboard and screen-reader reach as shown, so no real reader lands on it.</p>
  </DocSection>
);

/**
 * 「Can I serve the script from my own domain?」（#domain，SOON）：`data-api` 能用，但经代理后边缘看到的是代理的网络，
 * 抓机房机器人的网络检查就失效了 —— 所以不推荐，如实写。首页 FAQ「Will ad blockers stop it?」与这里保持一致。
 */
export const DomainSection = () => (
  <DocSection id="domain" title="Can I serve the script from my own domain?" soon>
    <p>
      Not yet in a way we recommend. <code>data-api</code> can send visits through your own domain, but through a proxy every visit seems to
      come from the proxy’s network, so the network checks that catch datacenter bots stop working. A supported setup that keeps them is
      planned.
    </p>
  </DocSection>
);

/**
 * 「Does Uvmeter use cookies?」（#cookies）：不说 cookieless。比设计稿多写了一句访客 ID 在 localStorage 也有一份
 * （`packages/sdk/src/identity.ts` 确实这样存，隐私政策也这么写），两页说法一致。
 */
export const CookiesSection = () => (
  <DocSection id="cookies" title="Does Uvmeter use cookies?">
    <p>
      Yes, one. The script sets a first-party cookie, <code>_hm_vid</code>, holding a random visitor ID for 13 months, with a copy in local
      storage, and keeps the current session in local storage too. Nothing is shared across other websites, and no fingerprint is taken.
      Whether you need your visitors’ consent depends on where they live; the <Link to="/privacy">Privacy Policy</Link> lists exactly what is
      stored.
    </p>
  </DocSection>
);

/** 「Reference」（#reference）：选项一览表，窄屏横向滚动。 */
export const ReferenceSection = () => (
  <DocSection id="reference" title="Reference">
    <div className="overflow-x-auto rounded-[14px] border border-line">
      <table className="w-full min-w-[520px] border-collapse text-[13px]">
        <thead>
          <tr className="bg-surface text-left">
            <th className="px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">OPTION</th>
            <th className="px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">WHAT IT DOES</th>
          </tr>
        </thead>
        <tbody>
          {DocsContent.REFERENCE.map((row) => (
            <tr key={row.option} className="border-t border-line">
              <td className="px-3.5 py-2.5 font-mono whitespace-nowrap text-ink">{row.option}</td>
              <td className="px-3.5 py-2.5 leading-normal">{row.does}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </DocSection>
);
