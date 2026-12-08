import type { Locator, Page } from 'playwright-core';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import { DemoFunnels } from '@root/scripts/docs-shots/demo-funnels';
import { DemoTrafficCatalog } from '@root/scripts/docs-shots/demo-traffic-catalog';
import type { FunnelShotSpec, ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';
import type { ShotText } from '@root/scripts/docs-shots/shot-text';

/**
 * 漏斗文档 `/docs/set-up-conversion-funnel`「How do I set up a conversion funnel?」的四步（设计稿样张「06 Docs · how-to steps (funnel)」）：
 * ① 16 Funnels 页（已有 Blog to newsletter）与右上角「+ New funnel」→ ② M5 填名字与三步 → ③「Steps happen」与预览 →
 * ④ 保存后的报表。② ③ 是同一个弹窗的上下两半（§4b「弹窗单独截」）。
 *
 * 这一套动作工具页 T2（`FunnelCalculatorShots`）也用，只换漏斗与核对的数，所以写成 {@link plan}。
 * 按钮名、标签名、提示从这一轮语言的语言包取（`ShotText`），弹窗与步骤行按 role / 结构认：英文、中文控制台同一套步骤。
 */
export class FunnelDocShots {
  /** 上下留的空：小于卡片与弹窗各段之间的 16，不带进相邻那段的边或字。 */
  static readonly PAD = 12;
  /** 弹窗截图的宽：弹窗 620 宽，截 758 宽（文档栏的宽）带一点两侧遮罩，放进文档栏是原大、不放大（KitV2 08）。 */
  static readonly DIALOG_WIDTH = 758;
  /** 第 1 步在 16.2 卡片顶上再带多少：看得出选中漏斗的报表在下面，又不抢「+ New funnel」的戏。 */
  static readonly REPORT_PEEK = 100;
  /** 新建弹窗一开始就有的步骤行数（`FunnelEditorStore.blank`：一步页面、一步事件，空着）；多出来的步要先点「+ Add step」。 */
  private static readonly INITIAL_ROWS = 2;

  static readonly PAGE: ShotPage = FunnelDocShots.plan({
    page: 'set-up-conversion-funnel',
    first: 'new-funnel',
    built: DemoFunnels.BUILT,
    steps: [
      { kind: 'page', pattern: '/pricing' },
      { kind: 'event', pattern: 'signup_started' },
      { kind: 'page', pattern: '/welcome' },
    ],
    // 与文档、图说里的示例数字一致（1,200 → 312 → 205）
    preview: DemoTrafficCatalog.PRICING_FUNNEL.current,
  });

  /**
   * 一组漏斗截图的四步。`before` 摆好「已有 Blog to newsletter、没有要建的那个」，`after` 删掉刚建的，下一轮从同样的起点重拍。
   * @param spec 这一组的目录、第 1 步的名字、要建的漏斗与核对的数
   */
  static plan(spec: FunnelShotSpec): ShotPage {
    return {
      page: spec.page,
      start: (site) => `/sites/${site.siteId}/funnels`,
      before: (page, site) => DemoFunnels.prepare(page, site, spec.built),
      after: (page, site) => DemoFunnels.removeBuilt(page, site, spec.built),
      steps: [
        {
          id: spec.first,
          act: (page, text) => FunnelDocShots.ready(page, text),
          // 页头与「+ New funnel」，再带一点下面的报表
          clip: async (page) => {
            const steps = await ShotArea.box(FunnelDocShots.stepsCard(page));
            return ShotArea.band(ShotArea.main(page), 0, steps.y + FunnelDocShots.REPORT_PEEK);
          },
        },
        {
          id: 'steps',
          act: (page, text) => FunnelDocShots.fill(page, text, spec),
          // 弹窗上沿到步骤下面那行写法提示
          clip: async (page, text) => {
            const dialog = FunnelDocShots.dialog(page);
            const box = await ShotArea.box(dialog);
            const hint = await ShotArea.box(dialog.getByText(text.t('funnels.modal.stepsHint', { any: '*' }), { exact: true }));
            return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, box.y - FunnelDocShots.PAD, hint.y + hint.height + FunnelDocShots.PAD);
          },
        },
        {
          id: 'scope',
          act: async (page, text) => {
            const dialog = FunnelDocShots.dialog(page);
            await dialog.getByRole('button', { name: text.t('funnels.within.visit'), exact: true }).click();
            // 预览按草稿算（停顿后才请求）：等到出数，并核对与页面图说、alt 里的示例数字一致，不一致就别拍。
            // 数字按这一轮语言的千分位写（与预览框的 `NumberFormat.int` 同一个 locale），箭头两边各两个空格同 `FunnelPreviewBox`
            const expected = spec.preview.map((n) => text.int(n)).join('  →  ');
            await dialog.getByText(expected, { exact: true }).waitFor({ timeout: 30_000 });
          },
          // 「Steps happen」到弹窗下沿（预览与按钮）
          clip: async (page, text) => {
            const dialog = FunnelDocShots.dialog(page);
            const box = await ShotArea.box(dialog);
            const scope = await ShotArea.box(dialog.getByText(text.t('funnels.modal.within'), { exact: true }).first());
            return ShotArea.centered(dialog, FunnelDocShots.DIALOG_WIDTH, scope.y - FunnelDocShots.PAD, box.y + box.height + FunnelDocShots.PAD);
          },
        },
        {
          id: 'report',
          act: async (page, text) => {
            await FunnelDocShots.dialog(page).getByRole('button', { name: text.t('funnels.modal.add'), exact: true }).click();
            await FunnelDocShots.dialog(page).waitFor({ state: 'detached' });
            await DemoBrowser.closeToast(page, text, 'funnels.toast.added');
            await page.locator('#uv-funnel-steps').filter({ hasText: spec.built }).waitFor();
            await FunnelDocShots.ready(page, text);
          },
          clip: async (page) => {
            const steps = await ShotArea.box(FunnelDocShots.stepsCard(page));
            return ShotArea.band(ShotArea.main(page), 0, steps.y + steps.height + FunnelDocShots.PAD);
          },
        },
      ],
    };
  }

  /**
   * 等 16 整页算完：磁贴里还在算的数字与对比都显示「…」（`FunnelView.tiles`），后台算完前 `FunnelsStore` 每 3 秒静默重拉，
   * 两次重拉之间网络是空闲的，所以光等网络空闲不够，要等「…」都不见了。磁贴区按它的无障碍名称认（`funnels.tiles.label`）。
   */
  static async ready(page: Page, text: ShotText): Promise<void> {
    await DemoBrowser.settle(page);
    const tiles = `section[aria-label="${text.t('funnels.tiles.label')}"]`;
    await page.waitForFunction((selector) => !document.querySelector(selector)?.textContent?.includes('…'), tiles, { timeout: 60_000 });
  }

  /** 打开的弹窗（M5 漏斗、M4 目标都是 `Dialog`）。 */
  static dialog(page: Page): Locator {
    return page.getByRole('dialog');
  }

  /** 16.2 选中漏斗每一步的卡。 */
  static stepsCard(page: Page): Locator {
    return page.locator('section[aria-labelledby="uv-funnel-steps"]');
  }

  /** 点「+ New funnel」，在 M5 里填名字与各步：新弹窗自带两行空步骤，多出来的每一步先点「+ Add step」。 */
  private static async fill(page: Page, text: ShotText, spec: FunnelShotSpec): Promise<void> {
    await page.getByRole('button', { name: text.t('console.sitePage.funnels.action'), exact: true }).click();
    const dialog = FunnelDocShots.dialog(page);
    await dialog.getByLabel(text.t('funnels.modal.name'), { exact: true }).fill(spec.built);
    for (const [index, step] of spec.steps.entries()) {
      if (index >= FunnelDocShots.INITIAL_ROWS) {
        await dialog.getByRole('button', { name: text.t('funnels.modal.addStep'), exact: true }).click();
      }
      await FunnelDocShots.setStep(dialog, text, index, step);
    }
  }

  /** M5 的第 `index` 步（`ol > li` 的第几行）：先点类型（Page / Event），再填路径或事件名。 */
  private static async setStep(dialog: Locator, text: ShotText, index: number, step: FunnelShotSpec['steps'][number]): Promise<void> {
    const row = dialog.locator('ol > li').nth(index);
    const kind = text.t(step.kind === 'page' ? 'funnels.modal.step.page' : 'funnels.modal.step.event');
    await row.getByRole('button', { name: kind, exact: true }).click();
    await row.getByRole('textbox').fill(step.pattern);
  }
}
