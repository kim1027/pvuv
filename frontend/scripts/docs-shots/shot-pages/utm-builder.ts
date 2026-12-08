import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import type { ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';

/**
 * `/utm-builder`「Where do I see UTM campaigns in Uvmeter?」的三步（设计稿 T1 `#where`，页面 `WhereSection`）：
 * 12 Sources 顶部的 Channels → Campaigns 卡（Campaign 页签）→ 点 `dec-newsletter` 加上筛选后的页头。
 * 示例活动就是工具页场景 1 的那条（`DemoTrafficCatalog`）。
 * 卡片按设计稿编号认（`ShotArea.section`），页签名与筛选标签的字从语言包取（`ShotText`）：英文、中文控制台同一套步骤。
 */
export class UtmBuilderShots {
  /** 截图上下留的空：卡片外的一点底色，框里不显得顶天立地；小于卡片间距 16，不带进相邻卡片的边。 */
  private static readonly PAD = 12;
  /**
   * 第 3 步从 Channels 卡上沿再往下带多少：卡片标题 + 表头 + 筛过之后剩下的那一行（Email），裁在脚注之前（实测 1280 窗口下
   * 那一行的下沿在卡片上沿往下约 123）。看得出报表已按活动筛过，又不带半行脚注。
   */
  private static readonly FILTERED_TAIL = 132;
  /** 设计稿编号：12.1 Channels · 12.2 Referring sites · 12.3 Campaigns（`ReportSections.sources`）。 */
  private static readonly CHANNELS = '12.1';
  private static readonly REFERRERS = '12.2';
  private static readonly CAMPAIGNS = '12.3';
  /** 截图里点的那条活动（演示数据，不译）。 */
  private static readonly CAMPAIGN = 'dec-newsletter';

  static readonly PAGE: ShotPage = {
    page: 'utm-builder',
    start: (site) => `/sites/${site.siteId}/sources`,
    steps: [
      {
        id: 'channels',
        act: (page) => DemoBrowser.settle(page),
        clip: async (page) => {
          const main = ShotArea.main(page);
          const channels = await ShotArea.box(ShotArea.section(page, UtmBuilderShots.CHANNELS));
          return ShotArea.band(main, 0, channels.y + channels.height + UtmBuilderShots.PAD);
        },
      },
      {
        id: 'campaigns',
        act: async (page, text) => {
          // Campaign 是默认页签；照真实操作点一下，确认停在它上面
          await ShotArea.section(page, UtmBuilderShots.CAMPAIGNS)
            .getByRole('button', { name: text.t('report.view.campaign'), exact: true })
            .click();
        },
        // 两张卡并排（12.2 · 12.3）：从上沿截到 Campaigns 的下沿，左边更长的 Referring sites 从下面裁掉（步骤指的是 Campaigns）
        clip: async (page) => {
          const referrers = await ShotArea.box(ShotArea.section(page, UtmBuilderShots.REFERRERS));
          const campaigns = await ShotArea.box(ShotArea.section(page, UtmBuilderShots.CAMPAIGNS));
          const top = Math.min(referrers.y, campaigns.y) - UtmBuilderShots.PAD;
          return ShotArea.band(ShotArea.main(page), top, campaigns.y + campaigns.height + UtmBuilderShots.PAD);
        },
      },
      {
        id: 'filtered',
        act: async (page, text) => {
          await ShotArea.section(page, UtmBuilderShots.CAMPAIGNS)
            .getByRole('button', { name: UtmBuilderShots.CAMPAIGN, exact: true })
            .click();
          // 页头的筛选标签出现了才算筛上：✕ 的无障碍名称是「Remove filter {标签}」，标签同 `ReportLabels.chip`
          const chip = text.t('report.chip.utm_campaign', { value: UtmBuilderShots.CAMPAIGN });
          await page.getByRole('button', { name: text.t('report.header.removeFilter', { label: chip }) }).waitFor();
          await DemoBrowser.settle(page);
          await page.evaluate(() => window.scrollTo(0, 0));
        },
        clip: async (page) => {
          const channels = await ShotArea.box(ShotArea.section(page, UtmBuilderShots.CHANNELS));
          return ShotArea.band(ShotArea.main(page), 0, channels.y + UtmBuilderShots.FILTERED_TAIL);
        },
      },
    ],
  };
}
