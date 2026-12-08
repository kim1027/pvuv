import type { DocsTocItem } from '@/core/docs/domain';
import { TrackSnippet } from '@/core/site/config';

/**
 * 文档「按钮点击与表单」`/docs/track-button-clicks` 的固定数据（2026-12-08，设计稿 06c `DocsButtonClicks` / `DocsButtonClicksZh`）。
 *
 * 每条产品事实的出处（2026-12-08 在代码里核过）：
 * - `uvmeter.track(name, props, { key })`：事件名 ≤ 64、属性 ≤ 20 个（`packages/sdk/src/tracker.ts` 的 `MAX_EVENT_LEN` / `MAX_PROPS`）；
 * - 事件攒在队列里，页面隐藏或离开时用 beacon 发出（`packages/sdk/src/transport.ts` 的 `flushOnExit`），所以点了会跳走的按钮也记得到；
 * - `outbound_click` 自动记：链到别的主机名的 http(s) 链接（`tracker.ts`），列在 11 Pages 的 Outbound links（只算真人）；
 * - 自动事件（pageview、page_leave、outbound_click）**不会**出现在「设为目标」的候选里（`goal_report_repository.rs` 的 `seen_events`、
 *   `pages/SiteGoals/goal-view.ts` 的 `AUTOMATIC`），所以「把一个外链算作转化」要另发一个自己的事件；
 * - 报表与目标按事件名分组，属性只喂收入：页面写「想比的东西写进名字」，不承诺按属性拆分。
 * 这些地方改了，这里与语言包 `docs.clicks.*` 要跟着改。
 */
export class DocsClicksContent {
  /** 各节的锚点：目录与 `<DocSection id>` 共用；发布后不改（已收录或被外链的 `#…` 不能落空）。 */
  static readonly BUTTONS_ID = 'button-clicks';
  static readonly FORMS_ID = 'forms';
  static readonly OUTBOUND_ID = 'outbound';
  static readonly GOAL_ID = 'goal';
  static readonly TROUBLESHOOTING_ID = 'troubleshooting';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、同序。 */
  static readonly TOC: readonly DocsTocItem[] = [
    { id: DocsClicksContent.BUTTONS_ID, label: { id: 'docs.clicks.toc.buttons' } },
    { id: DocsClicksContent.FORMS_ID, label: { id: 'docs.clicks.toc.forms' } },
    { id: DocsClicksContent.OUTBOUND_ID, label: { id: 'docs.clicks.toc.outbound' } },
    { id: DocsClicksContent.GOAL_ID, label: { id: 'docs.clicks.toc.goal' } },
    { id: DocsClicksContent.TROUBLESHOOTING_ID, label: { id: 'docs.clicks.toc.troubleshooting' } },
  ];

  /**
   * #goal 那组操作截图的目录（`public/docs/shots/<目录>/`，截图脚本 `scripts/docs-shots` 的 `ClickGoalShots` 同名）
   * 与第一张的步骤名（TechArticle 的 `image` 用它，§4b）。
   */
  static readonly SHOTS_PAGE = 'track-button-clicks';
  static readonly FIRST_SHOT = 'events';

  /**
   * 示例按钮的事件名与三步截图里的数（设计稿 Notes OPEN 31）。演示数据（`scripts/docs-shots` 的 `DemoTrafficCatalog.CTA`）照这里灌，
   * 截图前核对磁贴上的数，alt 也从这里取：图、alt、图说三处一个来源。
   *
   * `siteVisitors` 是演示站点「Sample app」本期的真人访客（`DemoTrafficCatalog.SOURCES` 本期之和）。设计稿写的转化率是 3.2%
   * （按 1,280 个访客算），但同一个演示站点上 T2 / T3 的截图已经把真人访客定在 6,666，转化率只能是 41 ÷ 6,666 = 0.6%；
   * 次数与访客数照设计稿，转化率照实算（2026-12-08）。
   */
  static readonly SAMPLE = { event: 'cta_click', conversions: 48, visitors: 41, siteVisitors: 6_666 } as const;

  /** #button-clicks 的示例：按钮 + 点击监听。代码不译（中文页同一段）。 */
  static readonly BUTTON_CODE = [
    '<button id="start-trial">Start free trial</button>',
    '',
    '<script>',
    "  document.getElementById('start-trial').addEventListener('click', () => {",
    `    uvmeter.track('${DocsClicksContent.SAMPLE.event}', { location: 'hero' });`,
    '  });',
    '</script>',
  ].join('\n');

  /** #forms 的示例：监听表单的 submit（按回车提交也只触发一次）。 */
  static readonly FORM_CODE = [
    "document.getElementById('newsletter-form').addEventListener('submit', () => {",
    "  uvmeter.track('form_submitted', { form: 'newsletter' });",
    '});',
  ].join('\n');

  /** #outbound 的示例：某一个外链单独发事件（自动的 outbound_click 不能设为目标）。 */
  static readonly OUTBOUND_CODE = [
    "document.getElementById('app-store-badge').addEventListener('click', () => {",
    `  ${TrackSnippet.event('app_store_click')}`,
    '});',
  ].join('\n');
}
