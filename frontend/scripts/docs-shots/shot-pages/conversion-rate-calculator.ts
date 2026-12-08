import type { Locator, Page } from 'playwright-core';
import { NumberFormat } from '@/core/format/number-format';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import { DemoGoals } from '@root/scripts/docs-shots/demo-goals';
import { DocsShotsSettings, type ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';
import { FunnelDocShots } from '@root/scripts/docs-shots/shot-pages/set-up-conversion-funnel';
import type { ShotText } from '@root/scripts/docs-shots/shot-text';

/**
 * `/conversion-rate-calculator`「How do I see my conversion rate in Uvmeter?」的三步（设计稿 T3 `#in-uvmeter` 的 W5，页面 `InUvmeterSection`）：
 * ① 15 Goals 页（已有 Signup · Newsletter signup · Contact form sent 三张磁贴）与「+ New goal」→ ② M4 建「Bought a cookbook」
 * （事件 purchase、带收入、USD）→ ③ 保存后点它的磁贴：转化访客、转化率、收入，下面是带来转化的来源。
 * 数据见 `DemoTrafficCatalog.STORE`（网店示例：55 个买家 / 6,666 真人访客 / USD 1,653），第 3 步拍之前核对磁贴上的数。
 * 按钮名、标签名从这一轮语言的语言包取（`ShotText`）；目标名是演示数据，中英文截图里都是英文原名。
 */
export class ConversionRateShots {
  /** 截图上下留的空（同 `FunnelDocShots.PAD`）。 */
  private static readonly PAD = FunnelDocShots.PAD;

  static readonly PAGE: ShotPage = {
    page: 'conversion-rate-calculator',
    start: (site) => `/sites/${site.siteId}/goals`,
    before: (page, site) => DemoGoals.prepare(page, site),
    after: (page, site) => DemoGoals.removeAll(page, site),
    steps: [
      {
        id: 'open',
        act: async (page, text) => {
          await DemoBrowser.settle(page);
          await ConversionRateShots.tiles(page, text).waitFor();
        },
        // 页头（「+ New goal」在右上）到磁贴下沿
        clip: async (page, text) => {
          const tiles = await ShotArea.box(ConversionRateShots.tiles(page, text));
          return ShotArea.band(ShotArea.main(page), 0, tiles.y + tiles.height + ConversionRateShots.PAD);
        },
      },
      {
        id: 'goal',
        act: async (page, text) => {
          await page.getByRole('button', { name: text.t('console.sitePage.goals.action'), exact: true }).click();
          const dialog = FunnelDocShots.dialog(page);
          await dialog.getByLabel(text.t('goals.modal.name'), { exact: true }).fill(DemoGoals.BUILT);
          // 事件从「近 7 天发过的事件」里选（单选框藏起来、画的是圆点：直接选中真的那个）
          await dialog.locator('input[type="radio"][value="purchase"]').check({ force: true });
          await dialog.getByRole('checkbox', { name: text.t('goals.modal.revenue') }).check();
          await dialog.getByLabel(text.t('goals.modal.revenue.currency')).selectOption('USD');
          await ConversionRateShots.fitDialog(page);
        },
        clip: async (page) => {
          const dialog = FunnelDocShots.dialog(page);
          const box = await ShotArea.box(dialog);
          return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, box.y - ConversionRateShots.PAD, box.y + box.height + ConversionRateShots.PAD);
        },
      },
      {
        id: 'tile',
        act: async (page, text) => {
          await FunnelDocShots.dialog(page).getByRole('button', { name: text.t('goals.modal.add'), exact: true }).click();
          await FunnelDocShots.dialog(page).waitFor({ state: 'detached' });
          await page.setViewportSize(DocsShotsSettings.VIEWPORT);
          await DemoBrowser.closeToast(page, text, 'goals.toast.added');
          await page.getByRole('button', { name: text.t('goals.tile.select', { goal: DemoGoals.BUILT }) }).click();
          await DemoBrowser.settle(page);
          // 磁贴上的数与页面图说一致才拍（英文「55 visitors · 0.8% conversion rate」、中文「55 位访客 · 转化率 0.8%」）：
          // 与磁贴同一条 ICU（`goals.tile.rate`）、同一个占比写法（`NumberFormat.percent`）
          const shop = ToolConversionRateContent.EXAMPLES.shop;
          const rate = text.t('goals.tile.rate', { count: shop.conversions, rate: NumberFormat.percent(shop.conversions, shop.visitors) });
          await ConversionRateShots.tiles(page, text).getByText(rate, { exact: true }).waitFor({ timeout: 30_000 });
        },
        // 磁贴到「什么带来转化」卡的下沿（设计稿：下面是哪些渠道与页面带来的）；页头第 1 步已拍过，从磁贴上沿起，图短一截
        clip: async (page, text) => {
          const tiles = await ShotArea.box(ConversionRateShots.tiles(page, text));
          const sources = await ShotArea.box(page.locator('section[aria-labelledby="uv-goal-why"]'));
          return ShotArea.band(ShotArea.main(page), tiles.y - ConversionRateShots.PAD, sources.y + sources.height + ConversionRateShots.PAD);
        },
      },
    ],
  };

  /**
   * 让 M4 整个露出来：勾上收入后弹窗比 1000 高的视口还高，`Dialog` 是 `max-h-[calc(100vh-48px)] overflow-auto`，
   * 底下的「Cancel / Add goal」藏在弹窗自己的滚动里，截出来是半截（2026-12-07 自测）。按溢出的高度把视口加高
   * （再加弹窗顶上的 `py-20` 80），第 3 步一开头改回 `DocsShotsSettings.VIEWPORT`。
   */
  private static async fitDialog(page: Page): Promise<void> {
    const overflow = await FunnelDocShots.dialog(page).evaluate((el) => el.scrollHeight - el.clientHeight);
    if (overflow <= 0) return;
    await page.setViewportSize({ width: DocsShotsSettings.VIEWPORT.width, height: DocsShotsSettings.VIEWPORT.height + overflow + 80 });
  }

  /** 15 的磁贴区（`GoalTiles`，`aria-label` 是语言包 `goals.tiles.label`，中文界面是「目标」）。 */
  private static tiles(page: Page, text: ShotText): Locator {
    return ShotArea.main(page).locator(`section[aria-label="${text.t('goals.tiles.label')}"]`);
  }
}
