import type { MessageDescriptor } from 'react-intl';
import type { DocsTocItem } from '@/core/docs/domain';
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
  static readonly TOC: readonly DocsTocItem[] = [
    { id: DocsGoalsContent.SETUP_ID, label: { id: 'docs.goals.toc.setup' } },
    { id: DocsGoalsContent.REVENUE_ID, label: { id: 'docs.goals.toc.revenue' } },
    { id: DocsGoalsContent.COUNTING_ID, label: { id: 'docs.goals.toc.counting' } },
    { id: DocsGoalsContent.SOURCES_ID, label: { id: 'docs.goals.toc.sources' } },
    { id: DocsGoalsContent.BOTS_ID, label: { id: 'docs.goals.toc.bots' } },
    { id: DocsGoalsContent.RULES_ID, label: { id: 'docs.goals.toc.rules' } },
  ];

  /**
   * 带收入的事件示例：与控制台 M4 弹窗、15 空状态同一份写法（`TrackSnippet.revenue`），不在这里另写一份，
   * 免得金额写成字符串之类的错法在两处各自漂移。
   */
  static readonly REVENUE_CODE = TrackSnippet.revenue();

  /** #counting 的去重示例（2026-12-07，`IngestEvent::key`；去重规则在 `GoalReportRepository::first_of_key`）。 */
  static readonly KEY_CODE = TrackSnippet.revenueWithKey();

  /**
   * 正文里两段带 ASCII 单引号的行内代码：作参数传进文案（ICU 里 `'` 是转义符，写进消息会吃掉引号），是代码不译。
   * `QUOTED_AMOUNT` 是「金额写成字符串」的错法示例。
   */
  static readonly SIGNUP_CALL = "uvmeter.track('signup')";
  static readonly QUOTED_AMOUNT = "'29'";

  /** 末节「规则一览」：每行「规则名 · 说明」，都在语言包 `docs.goals.rules.*`；规则名作行 key（表内唯一）。 */
  static readonly RULES: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.goals.rules.page' }, { id: 'docs.goals.rules.page.text' }],
    [{ id: 'docs.goals.rules.event' }, { id: 'docs.goals.rules.event.text' }],
    [{ id: 'docs.goals.rules.kind' }, { id: 'docs.goals.rules.kind.text' }],
    [{ id: 'docs.goals.rules.name' }, { id: 'docs.goals.rules.name.text' }],
    [{ id: 'docs.goals.rules.revenue' }, { id: 'docs.goals.rules.revenue.text' }],
    [{ id: 'docs.goals.rules.repeats' }, { id: 'docs.goals.rules.repeats.text' }],
    [{ id: 'docs.goals.rules.history' }, { id: 'docs.goals.rules.history.text' }],
    [{ id: 'docs.goals.rules.who' }, { id: 'docs.goals.rules.who.text' }],
  ];
}
