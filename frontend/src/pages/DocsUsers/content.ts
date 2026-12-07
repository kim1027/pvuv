import type { MessageDescriptor } from 'react-intl';
import type { DocsTocItem } from '@/core/docs/domain';
import { TrackSnippet } from '@/core/site/config';

/**
 * 文档「Signed-in users & retention」的固定文案数据（2026-12-07）。事实来源：
 * - `identify` / `reset`：`packages/sdk/src`（ID 截到 64 字符、存 localStorage `_hm_uid`、之后的事件都带 `user_id`，`reset` 清掉并开新会话、访客 ID 不变）；
 * - 留存：`crates/uvmeter-server/src/modules/report/retention_*` 与 `frontend/src/pages/SiteRetention`（同期群 = 首次真人访问所在的 UTC 周、
 *   周一起，固定最近 8 周、最后一行是本周，表头 FIRST CAME · VISITORS/USERS · W1–W8，第一行 All cohorts）。
 * SDK 或留存报表改了这里要跟着改。
 */
export class DocsUsersContent {
  static readonly IDENTIFY_ID = 'identify';
  static readonly COHORTS_ID = 'cohorts';
  static readonly WHO_ID = 'visitors-or-users';
  static readonly RETURNING_ID = 'returning';
  static readonly SOURCES_ID = 'sources';
  static readonly COMPUTING_ID = 'computing';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、同一顺序。 */
  static readonly TOC: readonly DocsTocItem[] = [
    { id: DocsUsersContent.IDENTIFY_ID, label: { id: 'docs.users.toc.identify' } },
    { id: DocsUsersContent.COHORTS_ID, label: { id: 'docs.users.toc.cohorts' } },
    { id: DocsUsersContent.WHO_ID, label: { id: 'docs.users.toc.who' } },
    { id: DocsUsersContent.RETURNING_ID, label: { id: 'docs.users.toc.returning' } },
    { id: DocsUsersContent.SOURCES_ID, label: { id: 'docs.users.toc.sources' } },
    { id: DocsUsersContent.COMPUTING_ID, label: { id: 'docs.users.toc.computing' } },
  ];

  /** 登录 / 登出两行：与控制台 17a 空状态同一份（`TrackSnippet.identify`），不各写一份。 */
  static readonly IDENTIFY_CODE = TrackSnippet.identify();

  /**
   * 同期群表格的各部分（列名照 `SiteRetention/CohortCard.tsx` 的表头，大写等宽；`DocsTable` 第一列作 key，须唯一）。
   *
   * W 列不能写成「第 1 … 8 周都有数」：表格固定 8 行同期群、最后一行是本周（`retention_service.rs` 的 `COHORT_WEEKS`），
   * 最老的同期群是 7 周前，只走到 W7 而 W7 就是本周、还在长；W8 列永远是空的（`retention-view.ts` 的 `WEEKS` 注释，与设计稿一致）。
   */
  static readonly COHORT_PARTS: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.users.cohorts.firstCame' }, { id: 'docs.users.cohorts.firstCame.text' }],
    [{ id: 'docs.users.cohorts.size' }, { id: 'docs.users.cohorts.size.text' }],
    [{ id: 'docs.users.cohorts.weeks' }, { id: 'docs.users.cohorts.weeks.text' }],
    [{ id: 'docs.users.cohorts.all' }, { id: 'docs.users.cohorts.all.text' }],
  ];

  /** 「Visitors」与「Signed-in users」两种口径的对照（`visit::domain::Who` 的两个值）；三列都在语言包 `docs.users.who.*`。 */
  static readonly WHO_ROWS: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.users.who.visitors' }, { id: 'docs.users.who.visitors.one' }, { id: 'docs.users.who.visitors.know' }],
    [{ id: 'docs.users.who.users' }, { id: 'docs.users.who.users.one' }, { id: 'docs.users.who.users.know' }],
  ];
}
