/**
 * 文档「Signed-in users & retention」`/docs/track-logged-in-users`（`pages/DocsUsers`，2026-12-07）。
 * `identify` / `reset` 的事实取自 `packages/sdk/src`；留存报表的叫法（Retention、FIRST CAME、All cohorts、New and returning、
 * Not enough history yet…）取自控制台 `pages/SiteRetention`，那边改了这里要跟着改。`{brand}` 是品牌。
 */
export default {
  // 主词 track logged-in users 进 title 与 H1（`docs/seo/2026-12-07-docs-guides-serp.md`）
  'docs.users.seo.title': 'Track Logged-in Users and Retention — {brand}',
  'docs.users.seo.h1': 'Track logged-in users and retention in {brand}',
  'docs.users.seo.description':
    'Call identify after sign-in to follow people across devices, then read weekly cohorts to see who comes back. Humans only, no personal data.',
  'docs.users.lead':
    'In {brand}, you track logged-in users by calling <code>uvmeter.identify</code> after sign-in, and your site’s <b>Retention</b> page then shows, week by week, how many people come back after their first visit. Bots and crawlers are left out of every number, and you choose the ID, so no names or emails are needed.',

  'docs.users.toc.identify': 'Identify signed-in users',
  'docs.users.toc.cohorts': 'Read the cohort report',
  'docs.users.toc.who': 'Visitors or signed-in users',
  'docs.users.toc.returning': 'Returning visitors',
  'docs.users.toc.sources': 'Sources that bring people back',
  'docs.users.toc.computing': 'Computing',

  // ---- #identify（长尾 identify users web analytics javascript）；Callout 措辞照安装指南原来的 #users ----
  'docs.users.identify.title': 'How do I identify signed-in users with JavaScript?',
  'docs.users.identify.p1':
    'Call <code>uvmeter.identify</code> with your own ID for the person right after they sign in, and <code>uvmeter.reset</code> when they sign out. From then on, every pageview and event from that browser carries the ID, across visits, until reset is called.',
  'docs.users.identify.stored':
    'The ID is cut to 64 characters and kept in the browser’s local storage, so later visits on that device stay linked without calling identify again.',
  'docs.users.identify.devices':
    'Call it on each device the person signs in on: that is what joins their phone and their laptop into <b>one signed-in user</b>.',
  'docs.users.identify.reset':
    '<code>reset</code> forgets the ID and starts a new session, so the next person on a shared device starts fresh. The browser’s visitor ID stays the same.',
  'docs.users.identify.calloutTitle': 'Use an internal ID, never an email address',
  'docs.users.identify.callout':
    'Don’t send names, emails or other personal details in IDs, event properties or page addresses. The ID is stored as you send it, and our <link>Terms</link> don’t allow it.',

  // ---- #cohorts：固定最近 8 周、不跟周期走；最老的同期群只到 W7，W8 列一直空着 ----
  'docs.users.cohorts.title': 'How do I read the cohort retention report?',
  'docs.users.cohorts.p1':
    'Open your site’s <b>Retention</b> page: each row is a weekly cohort, the people whose first human visit fell in that week, and each cell shows what share of them came back in one of the weeks after it.',
  'docs.users.cohorts.headColumn': 'COLUMN',
  'docs.users.cohorts.headMeans': 'WHAT IT MEANS',
  // 表格各部分：左列照 `CohortCard.tsx` 的表头（大写），作表内行 key，须唯一
  'docs.users.cohorts.firstCame': 'FIRST CAME',
  'docs.users.cohorts.firstCame.text':
    'The cohort, shown as “Week of …”: everyone whose first human visit fell in that week. Weeks are UTC and start on Monday.',
  'docs.users.cohorts.size': 'VISITORS / USERS',
  'docs.users.cohorts.size.text': 'How many people are in the cohort.',
  'docs.users.cohorts.weeks': 'W1 … W8',
  'docs.users.cohorts.weeks.text':
    'The share of the cohort that made at least one human visit in each week after their first week: W1 is the week right after. The oldest cohort reaches W7, which is the current week, so the W8 column stays empty.',
  'docs.users.cohorts.all': 'All cohorts',
  'docs.users.cohorts.all.text': 'The top row: the average of every cohort that has finished that week, weighted by cohort size.',
  'docs.users.cohorts.grid':
    'The grid always covers the <b>last 8 weeks</b> of cohorts, the newest being this week. The period picker doesn’t change it.',
  'docs.users.cohorts.lastCell':
    'The last filled cell in each row is the current week, still filling in, so a row has data for weeks 1 to 7 at most. Blank cells haven’t happened yet.',
  'docs.users.cohorts.filters':
    'Filters apply to the <b>first visit</b>: with Channel is Search, you see people who first came from search, and a return counts whatever brought them back.',
  'docs.users.cohorts.humans': 'Only human visits count, both for the first visit and for coming back.',
  // 不写具体要几周：界面直接给出第一行填上的日期
  'docs.users.cohorts.note':
    'On a new site the grid says <b>Not enough history yet</b> and gives the date the first row fills in. <b>New and returning</b>, further down, works from the first day.',

  // ---- #visitors-or-users：报表右上的切换；Safari 一句照 `CohortCard.tsx` 的琥珀条 ----
  'docs.users.who.title': 'Visitors or signed-in users: which should I look at?',
  'docs.users.who.p1':
    'Use <b>Visitors</b> until you’ve added identify, then switch to <b>Signed-in users</b>: it follows one person across browsers and devices instead of one browser.',
  'docs.users.who.headView': 'VIEW',
  'docs.users.who.headOne': 'ONE PERSON IS',
  'docs.users.who.headKnow': 'GOOD TO KNOW',
  'docs.users.who.visitors': 'Visitors',
  'docs.users.who.visitors.one': 'One browser, recognised by the _hm_vid cookie.',
  'docs.users.who.visitors.know': 'Works with no code. The same person on a phone and a laptop counts twice.',
  'docs.users.who.users': 'Signed-in users',
  'docs.users.who.users.one': 'One user ID you sent with identify, across browsers and devices.',
  'docs.users.who.users.know': 'Needs identify. Only counts visits where the person was signed in.',
  'docs.users.who.safari':
    'Safari and every iPhone browser forget a visitor after 7 days away, so from week 2 on, visitor retention reads lower than it really is when many of your readers use them. The report says so under the grid. Signed-in users don’t have this limit.',
  'docs.users.who.note': 'If your site hasn’t sent any IDs yet, the Signed-in users view shows the two lines of code above instead of a grid.',

  // ---- #returning：不说 cookieless（确实有一个一方 cookie `_hm_vid`）----
  'docs.users.returning.title': 'What counts as a returning visitor?',
  'docs.users.returning.p1':
    'A returning visitor is a browser that had already made a human visit on an earlier day (UTC days). The <b>New and returning</b> card on the <b>Retention</b> page shows both for each day, and follows the period you pick.',
  'docs.users.returning.p2':
    '{brand} recognises a browser by one first-party cookie, <code>_hm_vid</code>, a random ID kept for about 13 months. Cleared cookies, a private window or a new device make the same person new again; for people who sign in, identify closes that gap. What else is stored is in <link>the install guide</link>.',

  // ---- #sources：第 4 周已过完的同期群按首访渠道 ----
  'docs.users.sources.title': 'Which sources bring people back?',
  'docs.users.sources.p1':
    'The <b>Which sources bring people who come back</b> card answers it: for the newest cohorts that have finished their fourth week, it lists the channel of each person’s first visit, how many came, and how many returned in week 4.',
  'docs.users.sources.filter': 'Click a row to filter the whole page to people who first came from that channel.',
  'docs.users.sources.channels': 'Channels follow the same rules as every report: see <link>traffic sources</link>.',
  'docs.users.sources.goals':
    'To see which sources bring people who sign up or buy, not only come back, use <link>conversion goals</link> with first-visit credit.',
  'docs.users.sources.note': 'Until a cohort has finished week 4, the card says so instead of showing a table.',

  // ---- #computing：「usually under 20 seconds」照界面原话 ----
  'docs.users.computing.title': 'Why does the retention report say it’s computing?',
  'docs.users.computing.p1':
    'Because it works out who came back from every human visit in the last 8 weeks, which can take a moment the first time: usually under 20 seconds. You can leave the page; it checks again every few seconds on its own, and the result is ready when you’re back.',
  'docs.users.computing.note':
    'Results are kept. When the grid includes today it is worked out again after 5 minutes, and while that runs you see the previous numbers.',
};
