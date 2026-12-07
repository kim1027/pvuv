import { Link } from '@tanstack/react-router';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsContent } from '@/pages/Docs/content';

/**
 * 「How do I know it’s working?」（设计稿 06 #check）：按顺序排查的五条。第 5 条是订阅的 200% 上限（2026-12-03「设置上限」），
 * 上限在 Phase 4 才在边缘实现；这一页与条款同版上线（见 `pages/Legal/content.ts` 文件头的 ⚠）。
 */
export const CheckSection = () => (
  <DocSection id="check" title="How do I know it’s working?">
    <p>Open your site in an ordinary browser window, then open the site’s dashboard. The visit appears within about a minute. Nothing yet? Check these, in order:</p>
    <ol>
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
 * 「How do I track signups, purchases and other events?」（#events，长尾 track custom events javascript 留在这一页）。
 * 原来末尾有一条 SOON（看板还没有事件报表），2026-12-05 15 Goals 上线后换成指向下一节；2026-12-07「Goals & revenue」「Signed-in users」
 * 两节搬到各自的文档页（`docs/seo/2026-12-07-docs-guides-serp.md` §2），这里各留一句链接。
 *
 * 「脚本加载完再调用」一句是 2026-12-07 补的：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts`），`defer` 脚本跑完前
 * `uvmeter` 还不存在，直接调用会抛错；那句话与其它三篇文档共用 `ScriptReadyNote`。
 */
export const EventsSection = () => (
  <DocSection id="events" title="How do I track signups, purchases and other events?">
    <p>
      Call <code>uvmeter.track</code> with an event name and, if you like, a few properties. Pageviews, time on page and clicks on links to
      other sites are recorded without any code.
    </p>
    <CodeSnippet code={DocsContent.TRACK_CODE} showCopy={false} />
    <ScriptReadyNote method="track" />
    <DocNote>
      Event names are up to 64 characters; properties up to 20, each a string, number, true/false or null. Events carry the same verdict as the
      visit they came from.
    </DocNote>
    {/* 两个 span 留着搬走的两节的旧锚点（设计稿 06，2026-12-07）：已收录或被外链的 #goals-and-events / #users 落到这两句上，不落空 */}
    <DocNote>
      <span id="goals-and-events">
        To count an event as a conversion, with revenue, see <Link to={DocsCatalog.GOALS.path}>conversion goals and revenue</Link>.
      </span>{' '}
      <span id="users">
        To tie visits to the people signed in to your site, see <Link to={DocsCatalog.USERS.path}>signed-in users and retention</Link>.
      </span>
    </DocNote>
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
    <DocNote>Keep it out of keyboard and screen-reader reach as shown, so no real reader lands on it.</DocNote>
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
    <DocsTable head={['OPTION', 'WHAT IT DOES']} rows={DocsContent.REFERENCE.map((row) => [row.option, row.does] as const)} />
  </DocSection>
);
