import { inject, injectable } from '@uvmeter/ioc';
import { AuthStore } from '@/stores/auth';
import { BillingStore } from '@/stores/billing';
import { CrawlerCheckStore } from '@/stores/crawler-check';
import { DashboardStore } from '@/stores/dashboard';
import { EmailAuthStore } from '@/stores/email-auth';
import { FunnelCalcStore } from '@/stores/funnel-calc';
import { FunnelEditorStore } from '@/stores/funnel-editor';
import { FunnelsStore } from '@/stores/funnels';
import { GoalEditorStore } from '@/stores/goal-editor';
import { GoalsStore } from '@/stores/goals';
import { LiveStore } from '@/stores/live';
import { RateCalcStore } from '@/stores/rate-calc';
import { ReportStore } from '@/stores/report';
import { RetentionStore } from '@/stores/retention';
import { SiteSettingsStore } from '@/stores/site-settings';
import { SitesStore } from '@/stores/sites';
import { ThemeStore } from '@/stores/theme';
import { UIStore } from '@/stores/ui';
import { UtmBuilderStore } from '@/stores/utm-builder';

/**
 * mobx 状态树的根，由 DI 容器装配（照 meme 的 `RootStore`：构造器注入，token 显式传类本身）。
 *
 * 会话级的 store（`auth`、`emailAuth`、`ui`、`theme`、`sites`、`billing`）刻意不实现 `dispose`；页面级的（`dashboard`、`siteSettings`、`report`、`goals`、`goalEditor`、`funnels`、`funnelEditor`、`retention`、`utmBuilder`、`crawlerCheck`、`funnelCalc`、`rateCalc`；
 * `live` 是 `start` / `stop`）实现，
 * 由页面在卸载时调用。加 store 就是在构造参数里追加一个 `@inject(XxxStore) readonly xxx: XxxStore`。
 */
@injectable()
export class RootStore {
  constructor(
    /** 登录态与当前用户。 */
    @inject(AuthStore) readonly auth: AuthStore,
    /** 邮箱 + 密码登录（2026-12-05；登录态仍在 `auth`，这里只记着填过的邮箱）。 */
    @inject(EmailAuthStore) readonly emailAuth: EmailAuthStore,
    /** 全站通知。 */
    @inject(UIStore) readonly ui: UIStore,
    /** 浅色 / 深色。 */
    @inject(ThemeStore) readonly theme: ThemeStore,
    /** 站点列表与新建弹窗（侧栏常驻）。 */
    @inject(SitesStore) readonly sites: SitesStore,
    /** 套餐与用量（侧栏套餐块常驻，Plan & usage 页）。 */
    @inject(BillingStore) readonly billing: BillingStore,
    /** 站点看板（页面级）。 */
    @inject(DashboardStore) readonly dashboard: DashboardStore,
    /** 站点设置页（页面级）。 */
    @inject(SiteSettingsStore) readonly siteSettings: SiteSettingsStore,
    /** 站点报表 11–14（页面级）。 */
    @inject(ReportStore) readonly report: ReportStore,
    /** 04 顶部的最近 30 分钟（页面级，轮询）。 */
    @inject(LiveStore) readonly live: LiveStore,
    /** 15 Goals 整页（页面级）。 */
    @inject(GoalsStore) readonly goals: GoalsStore,
    /** 目标弹窗 M4（页面级）。 */
    @inject(GoalEditorStore) readonly goalEditor: GoalEditorStore,
    /** 16 Funnels 整页（页面级，计算中时轮询）。 */
    @inject(FunnelsStore) readonly funnels: FunnelsStore,
    /** 漏斗弹窗 M5（页面级）。 */
    @inject(FunnelEditorStore) readonly funnelEditor: FunnelEditorStore,
    /** 17 Retention 整页（页面级，计算中时轮询）。 */
    @inject(RetentionStore) readonly retention: RetentionStore,
    /** 公开工具页 `/utm-builder` 的生成器（页面级，2026-12-07）。 */
    @inject(UtmBuilderStore) readonly utmBuilder: UtmBuilderStore,
    /** 公开工具页 `/conversion-funnel-calculator` 的漏斗计算器（页面级，纯前端算术，2026-12-07）。 */
    @inject(FunnelCalcStore) readonly funnelCalc: FunnelCalcStore,
    /** 公开工具页 `/conversion-rate-calculator` 的转化率计算器（页面级，纯前端算术，2026-12-07）。 */
    @inject(RateCalcStore) readonly rateCalc: RateCalcStore,
    /** 公开工具页 `/crawler-user-agents` 的爬虫检查器（页面级，wasm 在浏览器里判，2026-12-07）。 */
    @inject(CrawlerCheckStore) readonly crawlerCheck: CrawlerCheckStore,
  ) {}
}
