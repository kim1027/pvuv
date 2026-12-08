import type { Locator, Page } from 'playwright-core';
import { NumberFormat } from '@/core/format/number-format';
import { DocsClicksContent } from '@/pages/DocsClicks/content';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import { DemoGoals } from '@root/scripts/docs-shots/demo-goals';
import { DocsShotsSettings, type ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';
import { FunnelDocShots } from '@root/scripts/docs-shots/shot-pages/set-up-conversion-funnel';
import type { ShotText } from '@root/scripts/docs-shots/shot-text';

/**
 * `/docs/track-button-clicks`「How do I turn a click into a conversion goal?」的三步（设计稿 06c 的 W5，页面 `GoalSection`，2026-12-08）：
 * ① 15 Goals 页：已有的三张磁贴，下面 15c「还没设为目标的事件」里有 `cta_click · 48` → ② 点那枚胶囊打开 M4（已选好自定义事件
 * 与 `cta_click`），填目标名 → ③ 添加后选中它的磁贴：转化次数、访客数、转化率，下面是「带来 … 的来源」。
 *
 * 数据见 `DemoTrafficCatalog.CTA`（41 个真人点了 48 次），第 3 步拍之前核对磁贴上的转化率（与页面 alt 同一个算法）。
 * 起点沿用 T3 的三个目标（`DemoGoals.prepare`）：第 1 步的磁贴不空，15c 才会出现（站点没有目标时显示的是 15a 空状态）。
 * 目标名用这一轮语言的 `docs.clicks.howTo.sampleGoal`：图里的名字与同语言页面的 alt、正文一致（T3 的「Bought a cookbook」不译，
 * 这里译，是因为第六篇的正文与 alt 里写着这个名字）。
 */
export class ClickGoalShots {
  /** 截图上下留的空（同 `FunnelDocShots.PAD`）。 */
  private static readonly PAD = FunnelDocShots.PAD;

  static readonly PAGE: ShotPage = {
    page: DocsClicksContent.SHOTS_PAGE,
    start: (site) => `/sites/${site.siteId}/goals`,
    // 上一次中途失败留下的点击目标也删掉，否则 15c 里没有 cta_click
    before: async (page, site) => {
      await DemoGoals.removeEvent(page, site, DocsClicksContent.SAMPLE.event);
      await DemoGoals.prepare(page, site);
    },
    after: async (page, site) => {
      await DemoGoals.removeEvent(page, site, DocsClicksContent.SAMPLE.event);
      await DemoGoals.removeAll(page, site);
    },
    steps: [
      {
        id: DocsClicksContent.FIRST_SHOT,
        act: async (page, text) => {
          await DemoBrowser.settle(page);
          await ClickGoalShots.chip(page, text).waitFor({ timeout: 30_000 });
        },
        // 磁贴上沿到 15c 下沿：要点的是那枚胶囊，页头不入镜
        clip: async (page, text) => {
          const tiles = await ShotArea.box(ClickGoalShots.tiles(page, text));
          const suggested = await ShotArea.box(ClickGoalShots.suggested(page));
          return ShotArea.band(ShotArea.main(page), tiles.y - ClickGoalShots.PAD, suggested.y + suggested.height + ClickGoalShots.PAD);
        },
      },
      {
        id: 'goal',
        act: async (page, text) => {
          await ClickGoalShots.chip(page, text).click();
          const dialog = FunnelDocShots.dialog(page);
          await dialog.getByLabel(text.t('goals.modal.name'), { exact: true }).fill(text.t('docs.clicks.howTo.sampleGoal'));
          // 胶囊打开的 M4 已经选好了这个事件：不再点，核对一下（选错了说明 15c → M4 的预选坏了，截图会骗人）
          await dialog.locator(`input[type="radio"][value="${DocsClicksContent.SAMPLE.event}"]:checked`).waitFor({ state: 'attached' });
        },
        clip: async (page) => {
          const dialog = FunnelDocShots.dialog(page);
          const box = await ShotArea.box(dialog);
          return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, box.y - ClickGoalShots.PAD, box.y + box.height + ClickGoalShots.PAD);
        },
      },
      {
        id: 'tile',
        act: async (page, text) => {
          const goal = text.t('docs.clicks.howTo.sampleGoal');
          await FunnelDocShots.dialog(page).getByRole('button', { name: text.t('goals.modal.add'), exact: true }).click();
          await FunnelDocShots.dialog(page).waitFor({ state: 'detached' });
          await page.setViewportSize(DocsShotsSettings.VIEWPORT);
          await DemoBrowser.closeToast(page, text, 'goals.toast.added');
          await page.getByRole('button', { name: text.t('goals.tile.select', { goal }) }).click();
          await DemoBrowser.settle(page);
          // 磁贴上的数与页面 alt 一致才拍：同一条 ICU（`goals.tile.rate`）、同一个占比写法（`NumberFormat.percent`）
          const sample = DocsClicksContent.SAMPLE;
          const rate = text.t('goals.tile.rate', { count: sample.visitors, rate: NumberFormat.percent(sample.visitors, sample.siteVisitors) });
          await ClickGoalShots.tiles(page, text).getByText(rate, { exact: true }).waitFor({ timeout: 30_000 });
        },
        // 磁贴到「带来 … 的来源」卡的下沿（同 T3 第 3 步）
        clip: async (page, text) => {
          const tiles = await ShotArea.box(ClickGoalShots.tiles(page, text));
          const sources = await ShotArea.box(page.locator('section[aria-labelledby="uv-goal-why"]'));
          return ShotArea.band(ShotArea.main(page), tiles.y - ClickGoalShots.PAD, sources.y + sources.height + ClickGoalShots.PAD);
        },
      },
    ],
  };

  /** 15c 里 `cta_click` 那枚胶囊（按钮名就是胶囊上的字：事件名 · 次数 · 设为目标）。 */
  private static chip(page: Page, text: ShotText): Locator {
    const sample = DocsClicksContent.SAMPLE;
    const name = text.t('goals.suggested.chip', { name: sample.event, count: text.int(sample.conversions) });
    return ClickGoalShots.suggested(page).getByRole('button', { name, exact: true });
  }

  /** 15c「还没设为目标的事件」那一条（按设计稿编号认，标题随语言变）。 */
  private static suggested(page: Page): Locator {
    return ShotArea.main(page).locator('[data-screen-label^="15c "]');
  }

  /** 15 的磁贴区（`GoalTiles`，`aria-label` 是语言包 `goals.tiles.label`）。 */
  private static tiles(page: Page, text: ShotText): Locator {
    return ShotArea.main(page).locator(`section[aria-label="${text.t('goals.tiles.label')}"]`);
  }
}
