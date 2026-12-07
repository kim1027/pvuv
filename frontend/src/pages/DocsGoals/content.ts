import { TrackSnippet } from '@/core/site/config';

/**
 * 「Goals & revenue」文档页的固定文案数据（2026-12-07 从安装指南的 #goals-and-events 一节拆出来成页）。
 * 每条事实的出处：目标的匹配与收入规则 `crates/uvmeter-server/src/modules/goal`（`domain.rs` 的 `GoalDraft::new`、
 * `goal_report_repository.rs` 的 `revenue_amount`）；控制台里的叫法取自 `pages/SiteGoals`（`goal-view.ts`、`GoalModal.tsx`、
 * `NotCountedCard.tsx`）。这些地方改了，这里要跟着改。
 */
export class DocsGoalsContent {
  /** 各节的锚点：发布后不改（已收录或被外链的 `#…` 不能落空）。 */
  static readonly SETUP_ID = 'set-up';
  static readonly REVENUE_ID = 'revenue';
  static readonly COUNTING_ID = 'counting';
  static readonly SOURCES_ID = 'sources';
  static readonly BOTS_ID = 'bots';
  static readonly RULES_ID = 'rules';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、同序。 */
  static readonly TOC: ReadonlyArray<{ id: string; label: string }> = [
    { id: DocsGoalsContent.SETUP_ID, label: 'Add a goal' },
    { id: DocsGoalsContent.REVENUE_ID, label: 'Send revenue' },
    { id: DocsGoalsContent.COUNTING_ID, label: 'How goals count' },
    { id: DocsGoalsContent.SOURCES_ID, label: 'Sources of conversions' },
    { id: DocsGoalsContent.BOTS_ID, label: 'Bot conversions' },
    { id: DocsGoalsContent.RULES_ID, label: 'Goal rules' },
  ];

  /**
   * 带收入的事件示例：与控制台 M4 弹窗、15 空状态同一份写法（`TrackSnippet.revenue`），不在这里另写一份，
   * 免得金额写成字符串之类的错法在两处各自漂移。
   */
  static readonly REVENUE_CODE = TrackSnippet.revenue();

  /** #counting 的去重示例（2026-12-07，`IngestEvent::key`；去重规则在 `GoalReportRepository::first_of_key`）。 */
  static readonly KEY_CODE = TrackSnippet.revenueWithKey();

  /** 末节「规则一览」：第一列是行 key（表内唯一）。 */
  static readonly RULES: ReadonlyArray<readonly [string, string]> = [
    [
      'Page goal',
      'Matches the path only, without the domain or the query string. * matches anything, so /thank-you* also counts /thank-you/pro. A pasted full URL is cut down to its path.',
    ],
    ['Event goal', 'Matches the event name exactly, case included, 1 to 64 characters. Signup and signup are different events.'],
    ['Goal kind', 'Chosen when you add the goal and can’t change later. For the other kind, add a new goal.'],
    ['Goal name', 'Unique within a site.'],
    [
      'Revenue',
      'Event goals only. One 3-letter currency per goal (USD by default). The amount is added when revenue is a number and currency equals the goal’s currency.',
    ],
    [
      'Repeats',
      'Events sent with the same key, under the same event name, count once: the first one recorded. Events without a key all count.',
    ],
    ['History', 'A new or edited goal is worked out from the events you already have, so it covers your whole history straight away.'],
    [
      'Who counts',
      'Only matching pageviews and events labelled clean. Those labelled bot or suspect go to Not counted; crawlers are left out entirely.',
    ],
  ];
}
