import { LinkToken } from '@/core/auth/link-token';

/**
 * 站点级常量与构建期变量的唯一读取处。
 *
 * 构建期变量由 `vite.config.ts` 的 `define` 编进 JS；这里给出缺省值，让本地开发不配也能跑。
 * 正式站的地址不在这里：它是写死的事实，在无依赖的 `core/site/domain.ts`（`SiteDomain`），Worker 与构建脚本也要读。
 * - `INGEST_ORIGIN`：嵌入代码里 insight.js 的源（边缘 Worker 的域名）。上报域名已定（2026-12-03），缺省即正式值
 *   `https://in.uvmeter.ai`，与边缘 `wrangler.toml` 的 routes 一致；本地联调开发版边缘时用构建期变量覆盖。
 * - `GOOGLE_CLIENT_ID`：空串表示没配，登录页直接显示「Google 登录未配置」（设计稿 02e）。
 * - `SELF_SITE_ID`：本站自己在 Uvmeter 里的站点 ID（2026-12-03 起本站也用自己统计）。**缺省为空 = 不挂统计脚本**：
 *   只有发布构建（`docker/.env.deploy`）给值，本地开发与预览不会把 localhost 的访问记进线上统计。
 */
export class SiteConfig {
  /**
   * 产品名（2026-12-02 由 Humanmeter 改名，2026-12-03 定为 Uvmeter）。界面、title、结构化数据一律引用这里，不要写死字面量。
   * 显示写法是「Uvmeter」；技术标识符（域名、Worker 名、`window.uvmeter`）一律全小写 `uvmeter`。
   */
  static readonly NAME = 'Uvmeter';
  /** 对外联系邮箱（2026-12-03 产品负责人定，条款与隐私的联系方式、页脚、各处「出问题时找我们」都用它）。 */
  static readonly SUPPORT_EMAIL = 'support@uvmeter.ai';
  static readonly INGEST_ORIGIN = process.env.UVMETER_APP_INGEST_ORIGIN || 'https://in.uvmeter.ai';
  static readonly GOOGLE_CLIENT_ID = process.env.UVMETER_APP_GOOGLE_CLIENT_ID || '';
  /**
   * Cloudflare Turnstile 的站点密钥（公开值），邮箱注册 / 登录 / 忘记密码表单用。空串表示没配：邮箱表单照常显示，
   * 提交时后端回「暂不可用」（后端的服务端密钥同样没配时），与 Google 没配的处理一致。
   */
  static readonly TURNSTILE_SITE_KEY = process.env.UVMETER_APP_TURNSTILE_SITE_KEY || '';
  static readonly SELF_SITE_ID = process.env.UVMETER_APP_SELF_SITE_ID || '';
}

/** 站点的嵌入代码：一行 script，上报地址由 insight.js 取自己的源（设计稿 03g 的决定，SDK 照此实现）。 */
export class EmbedSnippet {
  /** insight.js 的地址：给用户的嵌入代码与本站自己挂的脚本共用，保证两边一致。 */
  static readonly SRC = `${SiteConfig.INGEST_ORIGIN}/insight.js`;

  static forSite(siteId: string): string {
    return `<script defer src="${EmbedSnippet.SRC}" data-site="${siteId}"></script>`;
  }

  /**
   * 本站自己的统计脚本（根路由 `head()` 的 `scripts`，每页的 `<head>` 里都有，含预渲染的首页与 SPA 外壳）。
   * 没配 `SELF_SITE_ID` 时返回空数组，不挂。控制台里切页由 insight.js 自己跟 history 变化记 pageview。
   *
   * `data-exclude` 排除带邮件链接令牌的页面（`LinkToken.PATHS`），令牌不能进统计数据。只在本站挂的这份上排除，
   * 不改 insight.js 也不改后端入库：那两处动了会影响所有客户站点（2026-12-06 用户选「本站排除这两页」）。
   */
  static selfScripts(): Array<{ src: string; defer: boolean; 'data-site': string; 'data-exclude': string }> {
    if (!SiteConfig.SELF_SITE_ID) return [];
    return [
      {
        src: EmbedSnippet.SRC,
        defer: true,
        'data-site': SiteConfig.SELF_SITE_ID,
        'data-exclude': LinkToken.PATHS.join(','),
      },
    ];
  }
}

/**
 * 给用户看的 `uvmeter.track` / `identify` 示例代码：各文档页、15a / 17a 空状态、M4 收入设置同一种写法，
 * 收入属性名 `revenue` / `currency` 与后端目标报表读的键一致（`modules/goal`，金额须是 JSON 数字）。
 */
export class TrackSnippet {
  /** 示例金额：只是演示，写成整数让人一眼看出要传数字而不是字符串。 */
  private static readonly SAMPLE_AMOUNT = 29;

  /**
   * 不带属性的事件。
   * @param name 事件名
   */
  static event(name: string): string {
    return `uvmeter.track('${name}');`;
  }

  /**
   * 带收入的事件。
   * @param name 事件名，缺省 `purchase`
   * @param currency 三位币种代码，缺省 `USD`
   */
  static revenue(name = 'purchase', currency = 'USD'): string {
    return `uvmeter.track('${name}', { revenue: ${TrackSnippet.SAMPLE_AMOUNT}, currency: '${currency}' });`;
  }

  /**
   * 带收入、带去重键的购买（文档「Goals & revenue」#counting，2026-12-07 去重键上线）：第三个参数 `{ key }`，
   * SDK `Tracker.track` / 边缘 `IngestEvent::key`。示例键写成订单号的样子 —— 去重键最常见的就是订单号。
   *
   * 控制台 M4 / 15 空状态仍用不带键的 {@link revenue}：那两处改文案要先过设计稿，这次只改文档。
   */
  static revenueWithKey(): string {
    return `uvmeter.track('purchase', { revenue: ${TrackSnippet.SAMPLE_AMOUNT}, currency: 'USD' }, { key: 'order_1042' });`;
  }

  /** 带一个普通属性的事件（安装指南 #events 的示例）。 */
  static withProps(): string {
    return "uvmeter.track('signup', { plan: 'free' });";
  }

  /**
   * 登录 / 登出时的两行（文档「Signed-in users & retention」与 17a 空状态同一份）。示例 ID 用内部 ID 的样子，
   * 不写邮箱：条款不许传个人信息（设计稿 17a 的样例是 `u_8421`，以文档的 `user_8213` 为准，两处不各写一份）。
   */
  static identify(): string {
    return "uvmeter.identify('user_8213');   // after sign-in\nuvmeter.reset();                 // after sign-out";
  }
}
