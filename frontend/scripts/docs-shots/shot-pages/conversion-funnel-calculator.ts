import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import { DemoFunnels } from '@root/scripts/docs-shots/demo-funnels';
import type { ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';
import { FunnelDocShots } from '@root/scripts/docs-shots/shot-pages/set-up-conversion-funnel';

/**
 * `/conversion-funnel-calculator`「How do I build this funnel in Uvmeter?」的四步（设计稿 T2 `#build` 的 W5，页面 `BuildSection`）：
 * 与漏斗文档同一套动作（16 Funnels 页 → M5 名字与步骤 →「Steps happen」与预览 → 保存后的报表），建的是正文第一个配方 Checkout。
 * 截法、等待与 M5 的操作都复用 `FunnelDocShots`，这里只换漏斗与核对的数。数据见 `DemoTrafficCatalog.STORE`。
 */
export class FunnelCalculatorShots {
  /** 截图里一步步建的那个漏斗（设计稿：Checkout，四步）。 */
  private static readonly BUILT = 'Checkout';

  static readonly PAGE: ShotPage = {
    page: 'conversion-funnel-calculator',
    start: (site) => `/sites/${site.siteId}/funnels`,
    before: (page, site) => DemoFunnels.prepare(page, site, FunnelCalculatorShots.BUILT),
    after: (page, site) => DemoFunnels.removeBuilt(page, site, FunnelCalculatorShots.BUILT),
    steps: [
      {
        id: 'open',
        act: (page) => FunnelDocShots.ready(page),
        // 同漏斗文档第 1 步：页头与「+ New funnel」，再带一点下面的报表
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
          await dialog.getByLabel('Name', { exact: true }).fill(FunnelCalculatorShots.BUILT);
          await FunnelDocShots.setStep(dialog, 0, 'Page', '/products/*');
          await FunnelDocShots.setStep(dialog, 1, 'Event', 'add_to_cart');
          await dialog.getByRole('button', { name: '+ Add step' }).click();
          await FunnelDocShots.setStep(dialog, 2, 'Page', '/checkout');
          await dialog.getByRole('button', { name: '+ Add step' }).click();
          await FunnelDocShots.setStep(dialog, 3, 'Event', 'purchase');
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
          // 预览出数后核对：与页面图说、alt 里的数（`BUILD_SAMPLE`）一致才拍
          const expected = ToolFunnelCalculatorContent.BUILD_SAMPLE.map((n) => n.toLocaleString('en-US')).join('  →  ');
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
          await page.getByRole('status').filter({ hasText: 'Funnel added' }).getByRole('button', { name: 'Close' }).click();
          await page.locator('#uv-funnel-steps').filter({ hasText: FunnelCalculatorShots.BUILT }).waitFor();
          await FunnelDocShots.ready(page);
        },
        clip: async (page) => {
          const steps = await ShotArea.box(FunnelDocShots.stepsCard(page));
          return ShotArea.band(ShotArea.main(page), 0, steps.y + steps.height + FunnelDocShots.PAD);
        },
      },
    ],
  };
}
