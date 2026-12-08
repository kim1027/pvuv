import type { Page } from 'playwright-core';
import { DemoBrowser } from '@root/scripts/docs-shots/demo-browser';
import type { ShotClip, ShotPage } from '@root/scripts/docs-shots/domain';
import { ShotArea } from '@root/scripts/docs-shots/shot-area';

/**
 * `/crawler-user-agents`「Where do I see crawlers in Uvmeter?」的三步（设计稿 T4 `#where`，页面 `WhereSection`）：
 * 14 Traffic quality 顶部的 Verdicts 卡 → Where the rest comes from 的 Crawlers 页签 → 同一张卡的 Why flagged 页签。
 * 演示数据里执行了脚本的具名爬虫是 Googlebot / Bingbot / Applebot / AhrefsBot（`DemoTrafficCatalog.PROFILES.crawler`；不用 GPTBot，
 * 2026-12-07 用户定），机器人与可疑访客带 webdriver / 数据中心信号，Why flagged 有内容。
 * 卡片按设计稿编号认（`ShotArea.section`），页签名从语言包取（`ShotText`）：英文、中文控制台同一套步骤。
 */
export class CrawlerAgentsShots {
  /** 截图上下留的空（同 `UtmBuilderShots.PAD`）：卡片外的一点底色，小于卡片间距 16，不带进相邻卡片的边。 */
  private static readonly PAD = 12;

  /** 设计稿编号：14.1 Verdicts · 14.4 Where the rest comes from（`ReportSections.quality`）。 */
  private static readonly VERDICTS = '14.1';
  private static readonly REST = '14.4';

  static readonly PAGE: ShotPage = {
    page: 'crawler-user-agents',
    start: (site) => `/sites/${site.siteId}/quality`,
    steps: [
      {
        id: 'verdicts',
        act: (page) => DemoBrowser.settle(page),
        // 页头（侧栏里打开的是哪一页、周期）+ 判定条与每天的柱：从内容区上沿截到 Verdicts 卡下沿
        clip: async (page) => {
          const verdicts = await ShotArea.box(ShotArea.section(page, CrawlerAgentsShots.VERDICTS));
          return ShotArea.band(ShotArea.main(page), 0, verdicts.y + verdicts.height + CrawlerAgentsShots.PAD);
        },
      },
      {
        id: 'crawlers',
        act: (page, text) => CrawlerAgentsShots.openTab(page, text.t('report.view.crawlers')),
        clip: (page) => CrawlerAgentsShots.restCard(page),
      },
      {
        id: 'reasons',
        act: (page, text) => CrawlerAgentsShots.openTab(page, text.t('report.view.reasons')),
        clip: (page) => CrawlerAgentsShots.restCard(page),
      },
    ],
  };

  /**
   * 照真实操作点卡上的页签（Crawlers 是默认页签，也点一下，确认停在它上面），再滚到卡片处等画面稳定。
   * @param tab 页签名（这一轮语言的 `report.view.*`，由 `ShotText` 取）
   */
  private static async openTab(page: Page, tab: string): Promise<void> {
    const card = ShotArea.section(page, CrawlerAgentsShots.REST);
    await card.scrollIntoViewIfNeeded();
    await card.getByRole('button', { name: tab, exact: true }).click();
    await DemoBrowser.settle(page);
  }

  /** 整张「Where the rest comes from」卡，上下各留一点。 */
  private static async restCard(page: Page): Promise<ShotClip> {
    const rest = await ShotArea.box(ShotArea.section(page, CrawlerAgentsShots.REST));
    return ShotArea.band(ShotArea.main(page), rest.y - CrawlerAgentsShots.PAD, rest.y + rest.height + CrawlerAgentsShots.PAD);
  }
}
