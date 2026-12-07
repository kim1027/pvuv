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
  static readonly TOC: ReadonlyArray<{ id: string; label: string }> = [
    { id: DocsUsersContent.IDENTIFY_ID, label: 'Identify signed-in users' },
    { id: DocsUsersContent.COHORTS_ID, label: 'Read the cohort report' },
    { id: DocsUsersContent.WHO_ID, label: 'Visitors or signed-in users' },
    { id: DocsUsersContent.RETURNING_ID, label: 'Returning visitors' },
    { id: DocsUsersContent.SOURCES_ID, label: 'Sources that bring people back' },
    { id: DocsUsersContent.COMPUTING_ID, label: 'Computing' },
  ];

  /** 登录 / 登出两行：与控制台 17a 空状态同一份（`TrackSnippet.identify`），不各写一份。 */
  static readonly IDENTIFY_CODE = TrackSnippet.identify();

  /**
   * 同期群表格的各部分（列名照 `SiteRetention/CohortCard.tsx` 的表头，大写等宽；`DocsTable` 第一列作 key，须唯一）。
   *
   * W 列不能写成「第 1 … 8 周都有数」：表格固定 8 行同期群、最后一行是本周（`retention_service.rs` 的 `COHORT_WEEKS`），
   * 最老的同期群是 7 周前，只走到 W7 而 W7 就是本周、还在长；W8 列永远是空的（`retention-view.ts` 的 `WEEKS` 注释，与设计稿一致）。
   */
  static readonly COHORT_PARTS: ReadonlyArray<readonly [string, string]> = [
    ['FIRST CAME', 'The cohort, shown as “Week of …”: everyone whose first human visit fell in that week. Weeks are UTC and start on Monday.'],
    ['VISITORS / USERS', 'How many people are in the cohort.'],
    [
      'W1 … W8',
      'The share of the cohort that made at least one human visit in each week after their first week: W1 is the week right after. The oldest cohort reaches W7, which is the current week, so the W8 column stays empty.',
    ],
    ['All cohorts', 'The top row: the average of every cohort that has finished that week, weighted by cohort size.'],
  ];

  /** 「Visitors」与「Signed-in users」两种口径的对照（`visit::domain::Who` 的两个值）。 */
  static readonly WHO_ROWS: ReadonlyArray<readonly [string, string, string]> = [
    [
      'Visitors',
      'One browser, recognised by the _hm_vid cookie.',
      'Works with no code. The same person on a phone and a laptop counts twice.',
    ],
    [
      'Signed-in users',
      'One user ID you sent with identify, across browsers and devices.',
      'Needs identify. Only counts visits where the person was signed in.',
    ],
  ];
}
