/**
 * 文档「Button clicks & forms」`/docs/track-button-clicks`（`pages/DocsClicks`，2026-12-08，设计稿 06c `DocsButtonClicks`，正文逐字）。
 * 界面上的叫法（Goals、Make it a goal、Custom event、Add goal、What brings、Pages、Outbound links、Not counted）取自
 * `locales/en/goals.ts` 与 11 Pages，控制台那边改了名，这里要跟着改。`{brand}` 是品牌；`{event}` 是示例事件名（`DocsClicksContent.SAMPLE`）。
 */
export default {
  // 主词 how to track button clicks 进 title 与 H1；description 157 字符（`docs/seo/2026-12-07-en-home-longtail-serp.md` §4.4）
  'docs.clicks.seo.title': 'How to Track Button Clicks and Form Submissions — {brand}',
  'docs.clicks.seo.h1': 'Track button clicks and form submissions in {brand}',
  'docs.clicks.seo.description':
    'Send an event when someone clicks a button or submits a form, see outbound link clicks without code, and turn any click into a goal counted from humans only.',
  // 首句直接回答（GEO）
  'docs.clicks.lead':
    'To track button clicks in {brand}, call <code>uvmeter.track</code> with an event name in the button’s click handler; form submissions work the same way from the form’s <code>submit</code> event. Each click becomes an event you can make a conversion goal, counted from human visitors only, and clicks on links to other sites are recorded without any code.',

  'docs.clicks.toc.buttons': 'Button clicks',
  'docs.clicks.toc.forms': 'Form submissions',
  'docs.clicks.toc.outbound': 'Links to other sites',
  'docs.clicks.toc.goal': 'Make a click a goal',
  'docs.clicks.toc.troubleshooting': 'Clicks not showing',

  // #button-clicks：报表与目标按事件名分组、属性只喂收入，所以说「想比的写进名字」，不承诺按属性拆分
  'docs.clicks.buttons.title': 'How do I track button clicks?',
  'docs.clicks.buttons.p1':
    'Give the click a name and send it with <code>uvmeter.track</code> when the button is clicked. Use one name for each button you want to compare, such as <code>{event}</code> for the main call to action.',
  'docs.clicks.buttons.names':
    'Reports and goals count events by name, so put what you want to compare in the name. A name is up to 64 characters and matches exactly, upper and lower case included. You can add up to 20 properties, each a string, number, true/false or null.',
  // 事件在页面隐藏或离开时用 beacon 发出（`packages/sdk/src/transport.ts`）
  'docs.clicks.buttons.leave': 'A button that opens another page is still counted: the script sends waiting events as the page is left.',

  // #forms（长尾 track form submissions）
  'docs.clicks.forms.title': 'How do I track form submissions?',
  'docs.clicks.forms.p1':
    'Listen for the form’s <code>submit</code> event and send an event there. It fires once per send, whether people press Enter or click the button, which a click handler on the button would miss.',
  'docs.clicks.forms.js':
    'If the form is sent with JavaScript and the send can fail, call <code>uvmeter.track</code> after your server says yes, so failed sends aren’t counted.',
  'docs.clicks.forms.thankYou': 'If the form opens a thank-you page, you need no code at all: make that page a <link>page goal</link>, such as <code>/thank-you</code>.',
  'docs.clicks.forms.bots':
    'Submissions from bots get the verdict of their visit and stay out of your numbers. On the <b>Goals</b> page they are listed under <b>Not counted</b>, so you can see how much form spam you get.',

  // #outbound：换个问法答一句，`track outbound link clicks` 归来源报表文档的 #outbound（设计稿 Notes OPEN 30）
  'docs.clicks.outbound.title': 'Are clicks on links to other sites tracked?',
  'docs.clicks.outbound.p1':
    'Yes, without any code. A click on a link to another domain is recorded as an outbound click, and the <b>Pages</b> report lists them under <b>Outbound links</b>, with clicks, human visitors and the page most of them came from. See <link>how to read outbound link clicks</link>.',
  // 自动的 outbound_click 不在「设为目标」的候选里，所以要另发一个事件
  'docs.clicks.outbound.oneLink': 'To count one particular link as a conversion, such as your app store badge, give it its own event:',

  // #goal（长尾 click as a conversion goal）：W5 三步，截图由 docs:shots 拍
  'docs.clicks.goal.title': 'How do I turn a click into a conversion goal?',
  'docs.clicks.goal.p1':
    'Once your site has sent the event, make it a goal on the site’s <b>Goals</b> page. You get conversions, a conversion rate over human visitors, and the sources that bring them.',
  'docs.clicks.goal.next':
    'A click can also be a step in a funnel, for example <code>/pricing</code> → <code>{event}</code> → <code>/welcome</code>: see <funnels>how to set up a conversion funnel</funnels>. For revenue and which sources bring the clicks, see <goals>conversion goals and revenue</goals>.',

  // W5 三步（设计稿 06c 的 STEPS）。alt 的数是参数（`DocsClicksContent.SAMPLE`，截图脚本核对同一组）；示例目标名截图脚本在 M4 里照填
  'docs.clicks.howTo.label': 'How to turn a click into a conversion goal in {brand}',
  'docs.clicks.howTo.sampleGoal': 'Trial button clicks',
  'docs.clicks.howTo.events':
    'Click the button once on your site, then open the site’s <b>Goals</b> page. Your event is listed among the events your site sends that aren’t goals yet, with how many times it was sent.',
  'docs.clicks.howTo.events.strip': 'Goals · events not yet goals',
  'docs.clicks.howTo.events.alt':
    'The Goals page of a sample site. Below the goal tiles, a line reads “Your site also sends events that aren’t goals yet”, with the chip {event} · {conversions} · Make it a goal.',
  'docs.clicks.howTo.events.caption': 'Sample data. The list covers the period you’re viewing and counts only clicks labelled clean.',
  'docs.clicks.howTo.goal':
    'Click <b>Make it a goal</b>. The editor opens with <b>Custom event</b> and <code>{event}</code> already chosen; give the goal a name and click <b>Add goal</b>.',
  'docs.clicks.howTo.goal.strip': 'Add a goal · custom event',
  // 设计稿 alt 写「Goal kind」，弹窗上看得见的标签是 `goals.modal.counts`（Counts / 统计方式），照截图里的字写
  'docs.clicks.howTo.goal.alt':
    'The Add a goal dialog. Counts: Custom event. Event name: {event}, picked from the events the site sent in the last 7 days. Name: {goal}. Buttons: Cancel and Add goal.',
  'docs.clicks.howTo.goal.caption': 'The event list shows what your site sent in the last 7 days; you can also type a name it doesn’t send yet.',
  'docs.clicks.howTo.tile':
    'Read the goal’s tile: conversions, the human visitors who clicked and the conversion rate. Below it, <b>What brings</b> the goal breaks the clicks down by channel, source, campaign or landing page.',
  'docs.clicks.howTo.tile.strip': 'Goals · the new goal',
  'docs.clicks.howTo.tile.alt':
    'The Goals page with {goal} selected: {conversions} conversions, {visitors} visitors, {rate} conversion rate. Below, What brings {goal} lists channels with human visitors, conversions and conversion rate.',
  'docs.clicks.howTo.tile.caption': 'Sample data. Someone who clicks twice counts twice in conversions and once in the rate.',

  // #troubleshooting：按排查顺序
  'docs.clicks.troubleshooting.title': 'Why don’t I see my clicks?',
  'docs.clicks.troubleshooting.p1': 'Check these, in order:',
  'docs.clicks.troubleshooting.name': 'The name doesn’t match. <code>CTA_click</code> and <code>{event}</code> are two different events.',
  'docs.clicks.troubleshooting.early':
    'The script hadn’t loaded yet. Call <code>uvmeter</code> from a click handler, or write <code>window.uvmeter?.track(…)</code> in code that runs early.',
  'docs.clicks.troubleshooting.bot':
    'Your test was counted as a bot. Clicks from automated browsers and testing tools appear only under <b>Not counted</b>.',
  'docs.clicks.troubleshooting.blocker': 'An ad blocker or privacy extension blocked the script. Try a window without extensions.',
  'docs.clicks.troubleshooting.excluded': 'The page is excluded. Nothing is sent from paths listed in <link><code>data-exclude</code></link>.',
};
