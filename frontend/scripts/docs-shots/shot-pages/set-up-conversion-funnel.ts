import type { Locator, Page } from 'playwright-core';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import { DemoFunnels } from '@root/scripts/docs-shots/demo-funnels';
import { DemoTrafficCatalog } from '@root/scripts/docs-shots/demo-traffic-catalog';
import type { ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';

/**
 * 漏斗文档 `/docs/set-up-conversion-funnel`「How do I set up a conversion funnel?」的四步（设计稿样张「06 Docs · how-to steps (funnel)」）：
 * ① 16 Funnels 页（已有 Blog to newsletter）与右上角「+ New funnel」→ ② M5 填名字与三步 → ③「Steps happen」与预览 →
 * ④ 保存后的报表。② ③ 是同一个弹窗的上下两半（§4b「弹窗单独截」）。
 */
export class FunnelDocShots {
  /** 上下留的空：小于卡片与弹窗各段之间的 16，不带进相邻那段的边或字。 */
  private static readonly PAD = 12;
  /** 弹窗截图的宽：弹窗 620 宽，截 758 宽（文档栏的宽）带一点两侧遮罩，放进文档栏是原大、不放大（KitV2 08）。 */
  private static readonly DIALOG_WIDTH = 758;
  /** 第 1 步在 16.2 卡片顶上再带多少：看得出选中漏斗的报表在下面，又不抢「+ New funnel」的戏。 */
  private static readonly REPORT_PEEK = 100;

  static readonly PAGE: ShotPage = {
    page: 'set-up-conversion-funnel',
    start: (site) => `/sites/${site.siteId}/funnels`,
    before: (page, site) => DemoFunnels.prepare(page, site),
    after: (page, site) => DemoFunnels.removeBuilt(page, site),
    steps: [
      {
        id: 'new-funnel',
        act: (page) => FunnelDocShots.ready(page),
        clip: async (page) => {
          const steps = await ShotArea.box(FunnelDocShots.stepsCard(page));
          return ShotArea.band(ShotArea.main(page), 0, steps.y + FunnelDocShots.REPORT_PEEK);
        },
      },
      {
        id: 'steps',
        act: async (page) => {
          await page.getByRole('button', { name: '+ New funnel' }).click();
          const dialog = FunnelDocShots.dialog(page);
          await dialog.getByLabel('Name', { exact: true }).fill(DemoFunnels.BUILT);
          await FunnelDocShots.setStep(dialog, 0, 'Page', '/pricing');
          await FunnelDocShots.setStep(dialog, 1, 'Event', 'signup_started');
          await dialog.getByRole('button', { name: '+ Add step' }).click();
          await FunnelDocShots.setStep(dialog, 2, 'Page', '/welcome');
        },
        clip: async (page) => {
          const dialog = FunnelDocShots.dialog(page);
          const box = await ShotArea.box(dialog);
          const hint = await ShotArea.box(dialog.getByText('Page: the path without the domain'));
          return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, box.y - FunnelDocShots.PAD, hint.y + hint.height + FunnelDocShots.PAD);
        },
      },
      {
        id: 'scope',
        act: async (page) => {
          const dialog = FunnelDocShots.dialog(page);
          await dialog.getByRole('button', { name: 'In one visit', exact: true }).click();
          // 预览按草稿算（停顿后才请求）：等到出数，并核对与文档、图说里的示例数字一致，不一致就别拍
          const expected = DemoTrafficCatalog.PRICING_FUNNEL.current.map((n) => n.toLocaleString('en-US')).join('  →  ');
          await dialog.getByText(expected, { exact: true }).waitFor({ timeout: 30_000 });
        },
        clip: async (page) => {
          const dialog = FunnelDocShots.dialog(page);
          const box = await ShotArea.box(dialog);
          const scope = await ShotArea.box(dialog.getByText('Steps happen', { exact: true }).first());
          return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, scope.y - FunnelDocShots.PAD, box.y + box.height + FunnelDocShots.PAD);
        },
      },
      {
        id: 'report',
        act: async (page) => {
          await FunnelDocShots.dialog(page).getByRole('button', { name: 'Add funnel' }).click();
          await FunnelDocShots.dialog(page).waitFor({ state: 'detached' });
          // 「Funnel added…」的通知压在页头上方：照用户的做法点 ✕ 关掉，不等它自己消失
          await page.getByRole('status').filter({ hasText: 'Funnel added' }).getByRole('button', { name: 'Close' }).click();
          await page.locator('#uv-funnel-steps').filter({ hasText: DemoFunnels.BUILT }).waitFor();
          await FunnelDocShots.ready(page);
        },
        clip: async (page) => {
          const steps = await ShotArea.box(FunnelDocShots.stepsCard(page));
          return ShotArea.band(ShotArea.main(page), 0, steps.y + steps.height + FunnelDocShots.PAD);
        },
      },
    ],
  };

  /**
   * 等 16 整页算完：磁贴里还在算的数字与对比都显示「…」（`FunnelView.tiles`），后台算完前 `FunnelsStore` 每 3 秒静默重拉，
   * 两次重拉之间网络是空闲的，所以光等网络空闲不够，要等「…」都不见了。
   */
  private static async ready(page: Page): Promise<void> {
    await DemoBrowser.settle(page);
    await page.waitForFunction(() => !document.querySelector('section[aria-label="Funnels"]')?.textContent?.includes('…'), undefined, {
      timeout: 60_000,
    });
  }

  private static dialog(page: Page): Locator {
    return page.getByRole('dialog');
  }

  /** 16.2 选中漏斗每一步的卡。 */
  private static stepsCard(page: Page): Locator {
    return page.locator('section[aria-labelledby="uv-funnel-steps"]');
  }

  /** M5 的第 `index` 步：先点类型（Page / Event），再填路径或事件名。 */
  private static async setStep(dialog: Locator, index: number, kind: 'Page' | 'Event', pattern: string): Promise<void> {
    const row = dialog.locator('ol > li').nth(index);
    await row.getByRole('button', { name: kind, exact: true }).click();
    await row.getByRole('textbox').fill(pattern);
  }
}
