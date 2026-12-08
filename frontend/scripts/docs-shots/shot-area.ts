import type { Locator, Page } from 'playwright-core';
import type { ShotClip } from '@root/scripts/docs-shots/domain';

/**
 * 截图范围的算法：元素在**整页坐标**（含滚动）里的框，以及「从某处到某处、宽度取内容区」的一块。
 * 只裁掉与这一步无关的那一头（设计稿 KitV2 08：从步骤指向的东西的远端裁，不裁掉要点的那个控件）。
 */
export class ShotArea {
  /** 元素在整页坐标里的框（CSS 像素）。 */
  static async box(locator: Locator): Promise<ShotClip> {
    return locator.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY, width: r.width, height: r.height };
    });
  }

  /**
   * 内容区（`frame`，即控制台的 `<main>`）里从 `top` 到 `bottom` 的一条，左右取内容区的全宽。
   * @param top 整页坐标的上沿
   * @param bottom 整页坐标的下沿
   */
  static async band(frame: Locator, top: number, bottom: number): Promise<ShotClip> {
    const area = await ShotArea.box(frame);
    const y = Math.max(area.y, Math.floor(top));
    return { x: Math.floor(area.x), y, width: Math.round(area.width), height: Math.ceil(Math.min(bottom, area.y + area.height) - y) };
  }

  /**
   * 以 `target` 为中心、宽 `width` 的一块（弹窗用：弹窗 620 宽，截 758 宽带一点遮罩，放进 758 宽的文档栏不用放大）。
   * @param top 上沿（整页坐标）
   * @param bottom 下沿（整页坐标）
   */
  static async centered(target: Locator, width: number, top: number, bottom: number): Promise<ShotClip> {
    const box = await ShotArea.box(target);
    const x = Math.round(box.x + box.width / 2 - width / 2);
    return { x, y: Math.floor(top), width, height: Math.ceil(bottom - top) };
  }

  /** 内容区：控制台页面的 `<main>`（不含侧栏与顶条，§4b「只截内容区」）。 */
  static main(page: Page): Locator {
    return page.locator('main[data-screen-label]');
  }

  /**
   * 报表页（11–14）的一张卡，按设计稿编号认（`ReportCard` 的 `data-screen-label` 是「编号 标题」，如 `12.3 Campaigns`）。
   * 只认编号这一段：标题随界面语言变（中文是「12.3 活动」），编号不译（2026-12-08 中文截图上线前按英文标题认，中文界面上找不到）。
   * @param id 设计稿编号（`ReportSections` 里的 `12.1`、`14.4`…）
   */
  static section(page: Page, id: string): Locator {
    return ShotArea.main(page).locator(`section[data-screen-label^="${id} "]`);
  }
}
