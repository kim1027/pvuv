import type en from '@/locales/en/docs-clicks';

/**
 * 中文 docs-clicks 模块（与 `@/locales/en/docs-clicks` 一一对应，2026-12-08；正文照设计稿 06c 中文版 `DocsButtonClicksZh` 逐字）。
 *
 * - SEO（`docs/seo/2026-12-07-zh-serp.md` §8）：title 正文「如何统计网站按钮点击和表单提交」15 字；H1「用 {brand} 统计按钮点击和表单提交」；
 *   主词「按钮点击 统计」，长尾 追踪表单提交 · 出站链接点击 · 把点击设为转化目标 ·「埋点」（正文只出现一次，作同义词）；
 *   description 80 字以内、前 60 字讲完做法；首句以动作开头（不写「在 Uvmeter 中，……」，`docs/l10n/BRIEF.md`）。
 * - 用词照 `docs/l10n/zh-glossary.md`：自定义事件、转化目标、出站链接、未计入、设为目标、添加目标；判定名不译（clean）。
 *   控制台上的叫法取自 `locales/zh/goals.ts`（设为目标 · 添加目标 · 自定义事件 · 未计入 · 带来 {目标} 的来源），界面名外面加「」。
 * - 首段开头设计稿写「要统计按钮点击，……」，这里改成「用 {brand} 统计按钮点击，……」：首段要带品牌（`docs/standards/seo-geo.md`），
 *   且与英文 `{brand}` 占位一一对应（`locales:check`）。
 * - 设计稿第 3 步写「带来转化的来源」，与控制台的卡片名「带来 {目标} 的来源」不一致，这里照控制台写（截图里看到的就是它）。
 */
export default {
  'docs.clicks.seo.title': '如何统计网站按钮点击和表单提交 — {brand}',
  'docs.clicks.seo.h1': '用 {brand} 统计按钮点击和表单提交',
  'docs.clicks.seo.description':
    '在按钮的点击回调或表单的 submit 事件里调用 uvmeter.track，即可统计按钮点击和表单提交；出站链接点击自动记录，点击可设为转化目标，只算真人。',
  'docs.clicks.lead':
    '用 {brand} 统计按钮点击，在按钮的点击回调里调用 <code>uvmeter.track</code> 并传入事件名；表单提交同理，写在表单的 <code>submit</code> 事件里。每次点击都记为一个事件，可以设为转化目标，只按真人访客计算；指向其他网站的链接点击不用写代码，自动记录。',

  'docs.clicks.toc.buttons': '按钮点击',
  'docs.clicks.toc.forms': '表单提交',
  'docs.clicks.toc.outbound': '外部链接',
  'docs.clicks.toc.goal': '把点击设为目标',
  'docs.clicks.toc.troubleshooting': '看不到点击事件',

  'docs.clicks.buttons.title': '如何统计按钮点击？',
  'docs.clicks.buttons.p1':
    '给这次点击起一个事件名，在按钮被点击时用 <code>uvmeter.track</code> 发送（也就是常说的「埋点」）。想对比的每个按钮各用一个名字，比如主按钮用 <code>{event}</code>。',
  'docs.clicks.buttons.names':
    '报表和目标都按事件名统计，想对比什么就写进名字里。事件名最长 64 个字符，必须完全一致，区分大小写。每个事件最多带 20 个属性，值可以是字符串、数字、true / false 或 null。',
  'docs.clicks.buttons.leave': '点击后会跳到另一个页面的按钮也能统计到：离开页面时，脚本会把还没发出的事件一并发出。',

  'docs.clicks.forms.title': '如何追踪表单提交？',
  'docs.clicks.forms.p1':
    '监听表单的 <code>submit</code> 事件，在里面发送事件。不管访客是按回车还是点按钮，每次提交都只触发一次；只监听按钮点击会漏掉按回车提交的情况。',
  'docs.clicks.forms.js': '表单用 JavaScript 提交、可能失败时，等服务器返回成功后再调用 <code>uvmeter.track</code>，失败的提交就不会算进去。',
  'docs.clicks.forms.thankYou': '提交后会打开感谢页的表单不用写代码：把那个页面设为<link>页面目标</link>即可，比如 <code>/thank-you</code>。',
  'docs.clicks.forms.bots':
    '机器人提交的表单沿用那次访问的判定，不计入你的数据；它们列在「<b>目标</b>」页的「<b>未计入</b>」里，垃圾表单提交有多少一看便知。',

  'docs.clicks.outbound.title': '点击外部链接会自动记录吗？',
  'docs.clicks.outbound.p1':
    '会，不用写代码。访客点击指向其他域名的链接，会记为一次出站点击；「<b>页面</b>」报表的「<b>出站链接</b>」卡片列出这些链接的点击次数、真人访客数，以及大多数点击来自哪个页面。详见<link>如何统计出站链接点击</link>。',
  'docs.clicks.outbound.oneLink': '想把某一个链接单独算作转化（比如应用商店的下载按钮），就给它发一个自己的事件：',

  'docs.clicks.goal.title': '怎么把点击设为转化目标？',
  'docs.clicks.goal.p1':
    '网站发送过这个事件之后，到站点的「<b>目标</b>」页把它设为目标，就能看到转化次数、按真人访客计算的转化率，以及带来转化的来源。',
  'docs.clicks.goal.next':
    '点击也可以作为漏斗的一步，比如 <code>/pricing</code> → <code>{event}</code> → <code>/welcome</code>，见<funnels>如何设置转化漏斗</funnels>。想看收入、哪些来源带来了点击，见<goals>转化目标与收入</goals>。',

  'docs.clicks.howTo.label': '如何在 {brand} 里把点击设为转化目标',
  'docs.clicks.howTo.sampleGoal': '试用按钮点击',
  'docs.clicks.howTo.events':
    '先在网站上点一次这个按钮，再打开站点的「<b>目标</b>」页：这个事件会出现在「尚未设为目标的事件」里，旁边是发送次数。',
  'docs.clicks.howTo.events.strip': '目标 · 尚未设为目标的事件',
  'docs.clicks.howTo.events.alt':
    '示例站点的「目标」页。目标卡片下方一行写着「你的网站还发送了以下尚未设为目标的事件」，后面是 {event} · {conversions} · 设为目标。',
  'docs.clicks.howTo.events.caption': '示例数据。列表按你正在查看的时间范围统计，只算判定为 clean 的点击。',
  'docs.clicks.howTo.goal':
    '点击「<b>设为目标</b>」。编辑窗口打开时已经选好「<b>自定义事件</b>」和 <code>{event}</code>，填上目标名称，点击「<b>添加目标</b>」。',
  'docs.clicks.howTo.goal.strip': '添加目标 · 自定义事件',
  'docs.clicks.howTo.goal.alt':
    '「添加目标」弹窗。统计方式：自定义事件。事件名：{event}，从网站最近 7 天发送过的事件里选出。名称：{goal}。按钮：取消、添加目标。',
  'docs.clicks.howTo.goal.caption': '事件列表显示网站最近 7 天发送过的事件；网站还没发送过的事件名也可以直接输入。',
  'docs.clicks.howTo.tile':
    '看目标卡片：转化次数、点击过的真人访客数和转化率。下方的「<b>带来 … 的来源</b>」卡片按渠道、来源、活动或进入页细分这些点击。',
  'docs.clicks.howTo.tile.strip': '目标 · 新建的目标',
  'docs.clicks.howTo.tile.alt':
    '「目标」页选中「{goal}」：{conversions} 次转化，{visitors} 名访客，转化率 {rate}。下方「带来 {goal} 的来源」按渠道列出真人访客、转化次数和转化率。',
  'docs.clicks.howTo.tile.caption': '示例数据。同一个人点两次，转化次数算两次，转化率里只算一次。',

  'docs.clicks.troubleshooting.title': '为什么看不到我的点击事件？',
  'docs.clicks.troubleshooting.p1': '按顺序排查：',
  'docs.clicks.troubleshooting.name': '事件名对不上。<code>CTA_click</code> 和 <code>{event}</code> 是两个不同的事件。',
  'docs.clicks.troubleshooting.early': '脚本还没加载好。请在点击回调里调用 <code>uvmeter</code>，或在较早执行的代码里写 <code>window.uvmeter?.track(…)</code>。',
  'docs.clicks.troubleshooting.bot': '测试的点击算成了机器人。自动化浏览器和测试工具产生的点击只出现在「<b>未计入</b>」里。',
  'docs.clicks.troubleshooting.blocker': '广告拦截或隐私插件拦下了脚本。换一个没有装插件的窗口试试。',
  'docs.clicks.troubleshooting.excluded': '这个页面被排除了。<link><code>data-exclude</code></link> 里列出的路径不会上报任何数据。',
} satisfies Record<keyof typeof en, string>;
