import type { Page } from 'playwright-core';
import { type DemoSite, DocsShotsSettings } from './domain';

/** 漏斗接口的一条（只取用得到的字段；线上字段 snake_case，见 `frontend/src/repositories/funnels/schema.ts`）。 */
interface FunnelRow {
  readonly funnel_id: string;
  readonly name: string;
}

/** 新建漏斗的请求体（`FunnelInput`）。 */
interface FunnelBody {
  readonly name: string;
  readonly within: 'visit' | '7d';
  readonly steps: ReadonlyArray<{ readonly kind: 'page' | 'event'; readonly pattern: string }>;
}

/**
 * 漏斗文档截图前后的摆放：走控制台用的同一组接口（`/api/sites/:site/funnels`，经前端的同源 `/api` 代理，带演示账号的会话 cookie），
 * 不直接写库。只做「先有一个已建好的漏斗」与「拍完删掉刚建的那个」；截图里看到的新建过程本身是在页面上真点出来的。
 */
export class DemoFunnels {
  /** 第 1 步截图里「已经有一个漏斗」（设计稿 06 样张：Blog to newsletter）。数据见 `DemoTrafficCatalog.NEWSLETTER_RATE`。 */
  static readonly EXISTING: FunnelBody = {
    name: 'Blog to newsletter',
    within: '7d',
    steps: [
      { kind: 'page', pattern: '/blog/*' },
      { kind: 'event', pattern: 'newsletter_signup' },
    ],
  };
  /** 截图里一步步建的那个：文档的示例漏斗（`DocsFunnelsContent.EXAMPLE_STEPS`）。 */
  static readonly BUILT = 'Pricing to signup';

  /**
   * 有 `EXISTING`、没有截图里要建的那个（上一次中途失败留下的也删掉）。
   * @param built 截图里要建的漏斗名；缺省是文档的 `BUILT`（2026-12-07 工具页 T2 建的是 Checkout）
   */
  static async prepare(page: Page, site: DemoSite, built: string = DemoFunnels.BUILT): Promise<void> {
    const funnels = await DemoFunnels.list(page, site);
    if (!funnels.some((funnel) => funnel.name === DemoFunnels.EXISTING.name)) {
      await DemoFunnels.call(page, 'post', DemoFunnels.path(site), DemoFunnels.EXISTING);
    }
    await DemoFunnels.removeBuilt(page, site, built);
  }

  /** 删掉截图里建的那个漏斗（软删），下一种主题从同样的起点重拍。 */
  static async removeBuilt(page: Page, site: DemoSite, built: string = DemoFunnels.BUILT): Promise<void> {
    for (const funnel of await DemoFunnels.list(page, site)) {
      if (funnel.name !== built) continue;
      await DemoFunnels.call(page, 'delete', `${DemoFunnels.path(site)}/${funnel.funnel_id}`);
    }
  }

  private static async list(page: Page, site: DemoSite): Promise<FunnelRow[]> {
    return (await DemoFunnels.call(page, 'get', DemoFunnels.path(site))) as FunnelRow[];
  }

  private static path(site: DemoSite): string {
    return `/api/sites/${site.siteId}/funnels`;
  }

  /**
   * 发一个请求并拆信封（`{ code, data, message }`，code 0 = 成功）。2026-12-07 起目标的摆放（`DemoGoals`）也走它：同一套信封与会话。
   */
  static async call(page: Page, method: 'get' | 'post' | 'delete', path: string, body?: object): Promise<unknown> {
    const res = await page.request[method](`${DocsShotsSettings.FRONTEND_ORIGIN}${path}`, body ? { data: body } : undefined);
    const envelope = (await res.json()) as { code: number; data: unknown; message: string };
    if (envelope.code !== 0) throw new Error(`${method.toUpperCase()} ${path}: ${envelope.message}`);
    return envelope.data;
  }
}
