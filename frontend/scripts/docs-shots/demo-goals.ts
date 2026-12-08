import type { Page } from 'playwright-core';
import { DemoFunnels } from '@root/scripts/docs-shots/demo-funnels';
import type { DemoSite } from '@root/scripts/docs-shots/domain';

/** 目标接口的一条（只取用得到的字段；线上字段 snake_case，见 `frontend/src/repositories/goals/schema.ts`）。 */
interface GoalRow {
  readonly goal_id: string;
  readonly name: string;
  readonly kind: 'event' | 'page';
  readonly pattern: string;
}

/** 新建目标的请求体（`GoalInput`）。 */
interface GoalBody {
  readonly name: string;
  readonly kind: 'event' | 'page';
  readonly pattern: string;
  readonly revenue: boolean;
  readonly currency: string | null;
}

/**
 * 工具页 T3 截图前后的目标摆放（2026-12-07）：同 `DemoFunnels`，走控制台用的同一组接口（`/api/sites/:site/goals`），不直接写库。
 * 先建好三个目标（第 1 步截图里的磁贴），第 2 步在页面上真点出来的「Bought a cookbook」与这三个都在 `after` 里删掉（软删），
 * 不留给别的截图（漏斗文档的起步漏斗读「第一个目标」，留着会变）。数据见 `DemoTrafficCatalog.STORE`。
 */
export class DemoGoals {
  /** 第 1 步就有的三张磁贴（设计稿 T3 W5：Signup · Newsletter signup · Contact form sent）。 */
  static readonly EXISTING: readonly GoalBody[] = [
    { name: 'Signup', kind: 'event', pattern: 'signup', revenue: false, currency: null },
    { name: 'Newsletter signup', kind: 'event', pattern: 'newsletter_signup', revenue: false, currency: null },
    { name: 'Contact form sent', kind: 'event', pattern: 'contact_form_sent', revenue: false, currency: null },
  ];
  /** 截图里一步步建的那个（设计稿 T3 W5 第 2 步）。 */
  static readonly BUILT = 'Bought a cookbook';

  /** 先删干净（上一次中途失败留下的也删），再按顺序建 `EXISTING`：磁贴按建的先后排。 */
  static async prepare(page: Page, site: DemoSite): Promise<void> {
    await DemoGoals.removeAll(page, site);
    for (const goal of DemoGoals.EXISTING) await DemoFunnels.call(page, 'post', DemoGoals.path(site), goal);
  }

  /** 删掉这组截图用到的全部目标。 */
  static async removeAll(page: Page, site: DemoSite): Promise<void> {
    const names = new Set([...DemoGoals.EXISTING.map((goal) => goal.name), DemoGoals.BUILT]);
    await DemoGoals.removeWhere(page, site, (goal) => names.has(goal.name));
  }

  /**
   * 删掉按某个事件建的目标（不管叫什么名）。第六篇文档的截图在页面上建「把点击设为目标」，目标名随界面语言变
   * （语言包 `docs.clicks.howTo.sampleGoal`），按事件认比按名字认稳。
   * @param event 事件名
   */
  static async removeEvent(page: Page, site: DemoSite, event: string): Promise<void> {
    await DemoGoals.removeWhere(page, site, (goal) => goal.kind === 'event' && goal.pattern === event);
  }

  private static async removeWhere(page: Page, site: DemoSite, match: (goal: GoalRow) => boolean): Promise<void> {
    const goals = (await DemoFunnels.call(page, 'get', DemoGoals.path(site))) as GoalRow[];
    for (const goal of goals) {
      if (!match(goal)) continue;
      await DemoFunnels.call(page, 'delete', `${DemoGoals.path(site)}/${goal.goal_id}`);
    }
  }

  private static path(site: DemoSite): string {
    return `/api/sites/${site.siteId}/goals`;
  }
}
