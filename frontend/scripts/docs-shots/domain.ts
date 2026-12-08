import type { Page } from 'playwright-core';
import type { DocShotFile, DocShotLang, DocShotTheme } from '@/core/docs/doc-shots';
import type { ShotText } from '@root/scripts/docs-shots/shot-text';

/**
 * 文档截图脚本（`bun run docs:shots`，入口 `index.ts`）的类型与常量。系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b「操作图」。
 */
export class DocsShotsSettings {
  /** 本地开发环境（docker compose 项目 `uvmeter-dev`，端口见 `docs/dev/commands.md`）。`LocalGuard` 只放行这几个 localhost 地址。 */
  static readonly FRONTEND_ORIGIN = 'http://localhost:5393';
  static readonly BACKEND_ORIGIN = 'http://localhost:15200';
  static readonly COMPOSE_PROJECT = 'uvmeter-dev';
  static readonly DB_CONTAINER = 'uvmeter-dev-db-1';
  static readonly BACKEND_CONTAINER = 'uvmeter-dev-backend-1';
  /** 开发库的账号与库名：与 `docker/docker-compose.yml` 的 db 服务、`Makefile` 的 `DB_USER` / `DB_DATABASE` 一致。 */
  static readonly DB_USER = 'uvmeter';
  static readonly DB_NAME = 'uvmeter';

  /**
   * 演示账号与站点（§4b：截图里不出现真实邮箱与站点）。`example.com` 是 RFC 2606 保留给示例的域名，不会是谁的真邮箱、真网站。
   * 站点名照设计稿样张「Sample app」。
   */
  static readonly DEMO_EMAIL = 'demo@example.com';
  static readonly DEMO_NAME = 'Demo';
  static readonly SITE_NAME = 'Sample app';
  static readonly SITE_DOMAIN = 'example.com';

  /**
   * 视口 1280 宽：控制台侧栏 280 固定，内容区正好 1000 —— 设计稿 06 / T1 的截图框就是按「1280 窗口里 280 侧栏旁的 1000 内容区」
   * 画、再缩到 758 宽的文档栏（缩小不放大）。高 1000：M5 弹窗（上下各留 80、最高 100vh − 48）整个放得下，不用滚着截。
   */
  static readonly VIEWPORT = { width: 1280, height: 1000 } as const;
  /**
   * 设备像素比 1.5：文档栏里图显示 758 CSS 宽，1000 宽的内容区出 1500 像素宽的图 ≈ 视网膜屏上 2 倍密度，字是清楚的；
   * 再高（2 倍出 2000 宽）多出的像素在 758 宽里看不出来，只让文件变大（单张目标 ~150 KB 以内，图会入库）。
   */
  static readonly DEVICE_SCALE = 1.5;
  /** WebP 质量从高往低试，第一档不超过 `MAX_BYTES` 的就用；都超过就用最后一档并报警告。 */
  static readonly WEBP_QUALITIES = [0.92, 0.86, 0.8, 0.72] as const;
  static readonly MAX_BYTES = 150 * 1024;

  /**
   * 这次出哪些语言。2026-12-08 中文控制台（i18n 第 3 期）上线后加了 `zh`：每种语言开拍前把演示账号的语言设成它
   * （`DemoAccount.setLocale`），浏览器的语言与 localStorage 也给同一种（`DemoBrowser.open`），首屏就是这种语言；跑完恢复账号原来的语言。
   * 脚本按界面文字找的元素从这种语言的语言包取字（`ShotText`）。
   */
  static readonly LANGS: readonly DocShotLang[] = ['en', 'zh'];
  static readonly THEMES: readonly DocShotTheme[] = ['dark', 'light'];

  /** 图片输出根目录（相对 `frontend/`）：`public/docs/shots/<page>/<step>-<lang>-<theme>.webp`，原样发布在 `/docs/shots/…`。 */
  static readonly PUBLIC_DIR = 'public';
  /** 清单（相对 `frontend/`）：`DocShots` 只认清单里的图。 */
  static readonly MANIFEST = 'src/core/docs/doc-shots.json';
}

/** 一次运行里演示站点的身份：截图时用它的地址，灌数据时用它的 `site_id`。 */
export interface DemoSite {
  readonly siteId: string;
  /** 会话 cookie（`uvmeter_session`）的明文令牌；库里只存它的 SHA-256。 */
  readonly sessionToken: string;
}

/** 截图范围：页面坐标系里的一块（CSS 像素，`fullPage` 截图的 clip）。 */
export interface ShotClip {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * 一步截图：先在页面上做完 `act`（真实的点击、输入，不改 DOM），再按 `clip` 截下内容区的一块。
 * 一页文档的各步按顺序共用同一个页面（后一步接着前一步的状态，例如先开弹窗、再填、再保存）。
 * `text` 是这一轮语言的界面文字（按钮名、标签名从语言包取，不在脚本里写死某一种语言）。
 */
export interface ShotStep {
  /** 文件名第一段，与页面里 `HowToShot.id` 一致。 */
  readonly id: string;
  readonly act: (page: Page, text: ShotText) => Promise<void>;
  readonly clip: (page: Page, text: ShotText) => Promise<ShotClip>;
}

/** 一页文档（或工具页）的一组截图：目录名 = 页面里 `HowToSteps` 的 `page`。 */
export interface ShotPage {
  readonly page: string;
  /** 打开哪一页开始（站内路径，含演示站点 id）。 */
  readonly start: (site: DemoSite) => string;
  readonly steps: readonly ShotStep[];
  /** 每种主题开拍前把站点摆成第 1 步的样子（幂等），例如先有一个已建好的漏斗。 */
  readonly before?: (page: Page, site: DemoSite) => Promise<void>;
  /** 每种主题拍完后撤掉这一组步骤造出来的东西，下一种主题从同样的起点重拍。 */
  readonly after?: (page: Page, site: DemoSite) => Promise<void>;
}

/**
 * 一组漏斗截图（16 Funnels 页 → M5 名字与步骤 →「Steps happen」与预览 → 保存后的报表）的参数。漏斗文档与工具页 T2 是同一套动作，
 * 只差这几样（`FunnelDocShots.plan`）。
 */
export interface FunnelShotSpec {
  /** 截图目录（= 页面里 `HowToSteps` 的 `page`）。 */
  readonly page: string;
  /** 第 1 步的步骤名：文档叫 `new-funnel`、工具页叫 `open`（与各页的 `HowToShot.id` 一致，已发布的图名不改）。 */
  readonly first: string;
  /** 截图里一步步建的漏斗名（演示数据，不译）。 */
  readonly built: string;
  readonly steps: ReadonlyArray<{ readonly kind: 'page' | 'event'; readonly pattern: string }>;
  /** 预览出的各步人数：与页面图说、alt 里的示例数一致才拍。 */
  readonly preview: readonly number[];
}

/** 写好的一张图：清单里的一条。 */
export type WrittenShot = DocShotFile;

/**
 * jsonl 的一行：`uvmeter_core::wire::queued_event::QueuedEvent` 的线上形态（serde 默认字段名，snake_case）。
 * 只写演示数据用得到的字段；其余可选字段缺省即可（`#[serde(default)]`）。
 */
export interface QueuedEventLine {
  readonly schema_version: number;
  readonly event: {
    readonly site_id: string;
    readonly event: string;
    readonly url: string;
    readonly referrer?: string;
    readonly visitor_id: string;
    readonly session_id: string;
    readonly screen_width: number;
    readonly screen_height: number;
    readonly lang: string;
    readonly props?: Record<string, string | number>;
    readonly signals: { readonly webdriver: boolean; readonly interacted: boolean };
    readonly client_ts: number;
  };
  readonly edge: {
    readonly received_at_ms: number;
    readonly country: string;
    readonly asn: number;
    readonly user_agent: string;
    readonly ip_hash: string;
    readonly ip_prefix_hash: string;
    readonly sec_fetch_present: boolean;
    readonly http_protocol: string;
    readonly tls_version: string;
  };
  readonly score: { readonly bot_score: number; readonly verdict: string; readonly bot_flags: number; readonly score_stage: 'realtime' };
}

/** 一种访客：边缘看到的事实 + 边缘初审的结果（`TrafficProfiles` 里四种）。 */
export interface TrafficProfile {
  readonly key: 'human' | 'bot' | 'suspect' | 'crawler';
  readonly webdriver: boolean;
  readonly interacted: boolean;
  readonly secFetch: boolean;
  /** 固定 ASN（数据中心）；`null` = 按国家取住宅宽带的 ASN。 */
  readonly asn: number | null;
  /** 固定 UA；`null` = 按设备取浏览器 UA。 */
  readonly userAgents: readonly string[] | null;
  readonly score: QueuedEventLine['score'];
}

/** 一次访问的来源：第一条 pageview 的 referrer 与落地页上的查询参数（渠道由源站按它们判）。 */
export interface VisitSource {
  readonly referrer?: string;
  /** 落地页地址上的查询串（不带 `?`），如 `utm_source=newsletter&…`、`gclid=…`。 */
  readonly query?: string;
  /** 落地页候选（站内路径）；缺省按通用落地页随机取。 */
  readonly landings?: readonly string[];
  /** 当期的真人访客数（上一期按渠道的系数缩放，见 `DemoTraffic`）。 */
  readonly visitors: number;
}

/** 一次访问里的一条事件（还没展开成 jsonl 行）。 */
export interface PlannedEvent {
  readonly name: string;
  readonly path: string;
  readonly at: number;
  /** 事件属性（2026-12-07 工具页 T3 的购买带收入：`{ revenue, currency }`，同 `TrackSnippet.revenue` 的键）；没有就不写进 jsonl。 */
  readonly props?: Readonly<Record<string, string | number>>;
}

/** 一次访问（一个访客、一个会话）：事件按时间排；第一条一定是落地页的 pageview（源站按它判渠道）。 */
export interface PlannedVisit {
  readonly profile: TrafficProfile;
  readonly visitorId: string;
  readonly sessionId: string;
  readonly userAgent: string;
  readonly screen: { readonly width: number; readonly height: number };
  readonly country: { readonly code: string; readonly lang: string; readonly asn: number };
  readonly referrer?: string;
  /** 落地页地址上的查询串（不带 `?`）。 */
  readonly query?: string;
  events: PlannedEvent[];
}

/** 一期的时间范围（Unix 毫秒，含头不含尾）。 */
export interface TimeWindow {
  readonly start: number;
  readonly end: number;
}
