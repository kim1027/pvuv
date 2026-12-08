import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import type { ShotPage } from '@root/scripts/docs-shots/domain';
import { FunnelDocShots } from '@root/scripts/docs-shots/shot-pages/set-up-conversion-funnel';

/**
 * `/conversion-funnel-calculator`「How do I build this funnel in Uvmeter?」的四步（设计稿 T2 `#build` 的 W5，页面 `BuildSection`）：
 * 与漏斗文档同一套动作（16 Funnels 页 → M5 名字与步骤 →「Steps happen」与预览 → 保存后的报表），建的是正文第一个配方 Checkout。
 * 截法、等待与 M5 的操作都复用 `FunnelDocShots.plan`，这里只换漏斗与核对的数。数据见 `DemoTrafficCatalog.STORE`。
 */
export class FunnelCalculatorShots {
  static readonly PAGE: ShotPage = FunnelDocShots.plan({
    page: 'conversion-funnel-calculator',
    first: 'open',
    // 设计稿：Checkout，四步。漏斗名是演示数据，中文截图里也是 Checkout（中文页的 alt 照这个写）
    built: 'Checkout',
    steps: [
      { kind: 'page', pattern: '/products/*' },
      { kind: 'event', pattern: 'add_to_cart' },
      { kind: 'page', pattern: '/checkout' },
      { kind: 'event', pattern: 'purchase' },
    ],
    // 与页面图说、alt 里的数（`BUILD_SAMPLE`）一致才拍
    preview: ToolFunnelCalculatorContent.BUILD_SAMPLE,
  });
}
