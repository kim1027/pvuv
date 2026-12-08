import { writeFileSync } from 'node:fs';
import { DemoTrafficCatalog, type SourcePlan } from './demo-traffic-catalog';
import type { PlannedEvent, PlannedVisit, QueuedEventLine, TimeWindow, TrafficProfile } from './domain';
import { SeededRandom } from './seeded-random';

/** 两期：近 7 天（报表默认周期，截图里的数）与之前 7 天（CHANGE 列、漏斗磁贴的对比）。 */
type Period = 'current' | 'previous';

/**
 * 演示数据：按 `DemoTrafficCatalog` 生成两期的访问，写成 `uvmeter consume --from-file` 读的 jsonl（每行一条 `QueuedEvent`）。
 * 不另造写库逻辑：落库、判渠道、算访问都走源站同一条消费代码。
 *
 * 时间：报表的「近 7 天」是含今天在内往回 7 个 UTC 日（`ReportScope::last_days`），所以本期从 6 天前的 UTC 零点到现在前 10 分钟；
 * 一次访问不跨 UTC 日（访问表按天算，`VisitKey`），开头离午夜不到 `VISIT_SPAN_MS` 的就往前挪。
 */
export class DemoTraffic {
  private static readonly DAY_MS = 86_400_000;
  /** 一次访问最长多久（漏斗访问最长约 14 分钟）：留够余量，保证同一访问的事件在同一个 UTC 日里。 */
  private static readonly VISIT_SPAN_MS = 20 * 60_000;
  /** 本期截到现在之前多久：刚灌进去的最后几分钟不会因为时钟差落到「将来」。 */
  private static readonly TAIL_MS = 10 * 60_000;
  /** 固定种子：同一天重跑，数字一模一样。 */
  private static readonly SEED = 20261207;
  private static readonly SCHEMA_VERSION = 2;

  private readonly rng = new SeededRandom(DemoTraffic.SEED);
  /**
   * 网店一段（`applyStore`，2026-12-07 工具页 T2 / T3 追加）自己的随机序列：与 `rng` 分开，加这一段前后 `rng` 抽到的每一个数都不变，
   * 原有截图（UTM 工具页、漏斗文档）的数字一个不变。
   */
  private readonly storeRng = new SeededRandom(DemoTraffic.SEED + 1);
  /** 按钮点击一段（`applyCta`，2026-12-08 第六篇文档）自己的随机序列，理由同 `storeRng`：`rng` 与 `storeRng` 抽到的数都不变。 */
  private readonly ctaRng = new SeededRandom(DemoTraffic.SEED + 2);
  private readonly today: number;

  /**
   * @param siteId 演示站点 id
   * @param now 生成时刻（Unix 毫秒）
   */
  constructor(
    private readonly siteId: string,
    private readonly now: number,
  ) {
    this.today = Math.floor(now / DemoTraffic.DAY_MS) * DemoTraffic.DAY_MS;
  }

  /**
   * 生成两期全部事件并写进 `file`。
   * @returns 行数与几项核对用的数（打印出来与截图对照）
   */
  write(file: string): { lines: number; humans: number } {
    const lines: string[] = [];
    let humans = 0;
    for (const period of ['current', 'previous'] as const) {
      const visits = this.humans(period);
      if (period === 'current') humans = visits.length;
      this.applyPricingFunnel(visits, period);
      this.applyNewsletter(visits);
      visits.push(...this.nonHumans(period));
      this.applyStore(visits, period);
      this.applyCta(visits, period);
      for (const visit of visits) lines.push(...this.emit(visit));
    }
    writeFileSync(file, `${lines.join('\n')}\n`);
    return { lines: lines.length, humans };
  }

  private window(period: Period): TimeWindow {
    const day = DemoTraffic.DAY_MS;
    if (period === 'current') return { start: this.today - 6 * day, end: this.now - DemoTraffic.TAIL_MS };
    return { start: this.today - 13 * day, end: this.today - 6 * day };
  }

  /** 一次访问的开始时刻：期内均匀取，离 UTC 午夜太近就往前挪，整个访问落在同一天。 */
  private visitStart(window: TimeWindow, sinceDay?: number): number {
    const from = sinceDay === undefined ? window.start : Math.max(window.start, this.today - sinceDay * DemoTraffic.DAY_MS);
    const at = from + Math.floor(this.rng.next() * Math.max(0, window.end - from - DemoTraffic.VISIT_SPAN_MS));
    const dayEnd = (Math.floor(at / DemoTraffic.DAY_MS) + 1) * DemoTraffic.DAY_MS;
    if (dayEnd - at >= DemoTraffic.VISIT_SPAN_MS) return at;
    return dayEnd - DemoTraffic.VISIT_SPAN_MS - this.rng.int(0, 3_600_000);
  }

  private humans(period: Period): PlannedVisit[] {
    const window = this.window(period);
    const visits: PlannedVisit[] = [];
    for (const plan of DemoTrafficCatalog.SOURCES) {
      for (let i = 0; i < plan[period]; i++) visits.push(this.humanVisit(plan, window));
    }
    return visits;
  }

  private humanVisit(plan: SourcePlan, window: TimeWindow): PlannedVisit {
    const device = this.rng.weighted(DemoTrafficCatalog.DEVICES);
    const start = this.visitStart(window, plan.sinceDay);
    const landing = plan.landings ? this.rng.pick(plan.landings) : this.rng.weighted(DemoTrafficCatalog.PAGES);
    const events: PlannedEvent[] = [{ name: 'pageview', path: landing, at: start }];
    const depth = this.rng.weighted(DemoTrafficCatalog.DEPTH);
    for (let i = 1; i < depth; i++) {
      const prev = events[events.length - 1];
      events.push({ name: 'pageview', path: this.nextPage(prev.path), at: prev.at + this.rng.int(20, 150) * 1000 });
    }
    return {
      ...this.identity(DemoTrafficCatalog.PROFILES.human),
      userAgent: device.ua,
      screen: { width: device.width, height: device.height },
      country: this.rng.weighted(DemoTrafficCatalog.COUNTRIES),
      referrer: plan.referrer,
      query: this.query(plan),
      events,
    };
  }

  /** 落地页查询串：计划里的 UTM + 每次点击各不相同的点击 id。 */
  private query(plan: SourcePlan): string | undefined {
    const click = plan.clickId ? `${plan.clickId}=Cj0KCQ${this.rng.hex(20)}` : undefined;
    const parts = [plan.query, click].filter((part): part is string => Boolean(part));
    return parts.length > 0 ? parts.join('&') : undefined;
  }

  private nextPage(current: string): string {
    for (;;) {
      const next = this.rng.weighted(DemoTrafficCatalog.PAGES);
      if (next !== current) return next;
    }
  }

  private identity(profile: TrafficProfile): Pick<PlannedVisit, 'profile' | 'visitorId' | 'sessionId'> {
    return { profile, visitorId: this.rng.hex(16), sessionId: this.rng.hex(16) };
  }

  /**
   * Pricing to signup（一次访问内）：随机挑出 `n1` 个真人访问，第 2 页换成 `/pricing`；其中前 `n2` 个接着发 `signup_started`、
   * 前 `n3` 个最后到 `/welcome`。到下一步的用时取一组以目标为中位数的对称值（中位数正好 2 分钟 / 6 分钟，源站用
   * `percentile_cont(0.5)`），打乱后分给各人。
   */
  private applyPricingFunnel(visits: PlannedVisit[], period: Period): void {
    const [n1, n2, n3] = DemoTrafficCatalog.PRICING_FUNNEL[period];
    const [toSignup, toWelcome] = DemoTrafficCatalog.PRICING_FUNNEL.medians;
    const chosen = this.rng.shuffle([...visits]).slice(0, n1);
    const signupDelays = this.rng.shuffle(this.spread(n2, toSignup, 40_000));
    const welcomeDelays = this.rng.shuffle(this.spread(n3, toWelcome, 200_000));
    chosen.forEach((visit, k) => {
      const landing = visit.events[0];
      const pricing: PlannedEvent = { name: 'pageview', path: '/pricing', at: landing.at + this.rng.int(20, 90) * 1000 };
      visit.events = [landing, pricing];
      if (k >= n2) {
        // 没往下走的：有一半再看一页就走
        if (this.rng.next() < 0.5) visit.events.push({ name: 'pageview', path: '/features', at: pricing.at + this.rng.int(30, 120) * 1000 });
        return;
      }
      const signup = pricing.at + signupDelays[k];
      // 「Start signup」按钮在价格页上：事件记在 /pricing，随后跳到注册页
      visit.events.push({ name: 'signup_started', path: '/pricing', at: signup }, { name: 'pageview', path: '/signup', at: signup + 4000 });
      if (k >= n3) return;
      visit.events.push({ name: 'pageview', path: '/welcome', at: signup + welcomeDelays[k] });
    });
  }

  /**
   * `count` 个以 `median` 为中位数的用时（毫秒），从 `min` 到 `2 × median − min` 均匀铺开；中间那一个（偶数时中间两个）正好是 `median`。
   */
  private spread(count: number, median: number, min: number): number[] {
    const step = count > 1 ? (2 * (median - min)) / (count - 1) : 0;
    const values = Array.from({ length: count }, (_, i) => Math.round(min + i * step));
    values[Math.floor((count - 1) / 2)] = median;
    values[Math.ceil((count - 1) / 2)] = median;
    return values;
  }

  /** Blog to newsletter（7 天内）：看过 `/blog/*` 的真人访问里约 4% 在那页订阅简报（事件 `newsletter_signup`）。 */
  private applyNewsletter(visits: PlannedVisit[]): void {
    for (const visit of visits) {
      const blog = visit.events.find((event) => event.name === 'pageview' && event.path.startsWith('/blog/'));
      if (!blog || this.rng.next() >= DemoTrafficCatalog.NEWSLETTER_RATE) continue;
      visit.events.push({ name: 'newsletter_signup', path: blog.path, at: blog.at + this.rng.int(30, 100) * 1000 });
      visit.events.sort((a, b) => a.at - b.at);
    }
  }

  /**
   * 网店一段（`DemoTrafficCatalog.STORE`，工具页 T2 / T3 的截图）：都接在一次访问的末尾，访问只变长几分钟（不进价格页漏斗的访问最长
   * 约 7.5 分钟，加上这一段仍远小于 `VISIT_SPAN_MS`，不会跨 UTC 日、也不会被 30 分钟不活动切成两次访问）。
   * - 结账漏斗：从没进价格页漏斗的真人访问里挑 `n1` 个看商品页，前 `n2` 个加购、前 `n3` 个到结账页、前 `n4` 个付款（带收入）；
   * - 注册完成 / 联系表单：各挑一批真人访问发一个事件；
   * - 机器人与可疑访客：一部分看商品页、一部分发假的 `signup`（两份报表的 Not counted 有内容）。
   */
  private applyStore(visits: PlannedVisit[], period: Period): void {
    const store = DemoTrafficCatalog.STORE;
    const rng = this.storeRng;
    const humans = visits.filter((visit) => visit.profile.key === 'human');
    const outsidePricing = humans.filter((visit) => !visit.events.some((event) => event.path === '/pricing'));
    const [n1, n2, n3, n4] = store.checkout[period];
    const amounts = store.orders[period].flatMap(([count, amount]) => Array.from({ length: count }, () => amount));
    rng.shuffle([...outsidePricing])
      .slice(0, n1)
      .forEach((visit, k) => {
        const product = rng.pick(store.products);
        this.append(visit, { name: 'pageview', path: product }, 20, 60);
        if (k >= n2) return;
        this.append(visit, { name: 'add_to_cart', path: product }, 15, 60);
        if (k >= n3) return;
        this.append(visit, { name: 'pageview', path: '/checkout' }, 10, 40);
        if (k >= n4) return;
        this.append(visit, { name: 'purchase', path: '/checkout', props: { revenue: amounts[k], currency: 'USD' } }, 60, 150);
      });
    for (const visit of rng.shuffle([...humans]).slice(0, store.signup[period])) this.appendHere(visit, 'signup');
    for (const visit of rng.shuffle([...humans]).slice(0, store.contact[period])) this.appendHere(visit, 'contact_form_sent');
    for (const visit of visits) {
      if (visit.profile.key !== 'bot' && visit.profile.key !== 'suspect') continue;
      if (rng.next() < store.botProductsRate) this.append(visit, { name: 'pageview', path: rng.pick(store.products) }, 1, 6);
      if (rng.next() < store.botSignupRate) this.appendHere(visit, 'signup');
    }
  }

  /**
   * 首页按钮的点击（`DemoTrafficCatalog.CTA`，第六篇文档的截图）：从看过 `/` 的真人访问里挑 `visitors` 个，各在访问末尾点一次；
   * 前 `clicks − visitors` 个再点一次（同一个人点两次：转化次数算两次、转化访客算一次，第 3 步截图的图说讲的就是这个）。
   * 接在网店一段之后、用自己的随机序列，网店与更早各段的数一个不变。
   */
  private applyCta(visits: PlannedVisit[], period: Period): void {
    const cta = DemoTrafficCatalog.CTA;
    const { visitors, clicks } = cta[period];
    const onHome = visits.filter((visit) => visit.profile.key === 'human' && visit.events.some((event) => event.path === cta.path));
    this.ctaRng
      .shuffle([...onHome])
      .slice(0, visitors)
      .forEach((visit, k) => {
        this.append(visit, { name: cta.event, path: cta.path }, 5, 40, this.ctaRng);
        if (k < clicks - visitors) this.append(visit, { name: cta.event, path: cta.path }, 30, 90, this.ctaRng);
      });
  }

  /**
   * 在访问末尾接一条事件，离上一条 `min`–`max` 秒。
   * @param rng 抽间隔用哪条随机序列：默认网店那条（原有调用不变），按钮点击一段传自己的
   */
  private append(visit: PlannedVisit, event: Omit<PlannedEvent, 'at'>, min: number, max: number, rng: SeededRandom = this.storeRng): void {
    const last = visit.events[visit.events.length - 1];
    visit.events.push({ ...event, at: last.at + rng.int(min, max) * 1000 });
  }

  /** 在访问末尾、最后看的那一页上发一个自定义事件（10–60 秒后）。 */
  private appendHere(visit: PlannedVisit, name: string): void {
    const page = [...visit.events].reverse().find((event) => event.name === 'pageview');
    this.append(visit, { name, path: page?.path ?? '/' }, 10, 60);
  }

  /** 机器人、可疑访客、爬虫：几页、间隔很机械（1–6 秒），一部分打到 `/pricing`（漏斗的 Not counted）。 */
  private nonHumans(period: Period): PlannedVisit[] {
    const window = this.window(period);
    const visits: PlannedVisit[] = [];
    for (const key of ['bot', 'suspect', 'crawler'] as const) {
      const profile = DemoTrafficCatalog.PROFILES[key];
      for (let i = 0; i < DemoTrafficCatalog.NON_HUMAN[key][period]; i++) {
        const start = this.visitStart(window);
        const pages = Array.from({ length: this.rng.int(1, 3) }, () => this.rng.weighted(DemoTrafficCatalog.PAGES));
        if (key !== 'crawler' && this.rng.next() < DemoTrafficCatalog.BOT_PRICING_RATE) pages.push('/pricing');
        let at = start;
        const events = pages.map((path) => {
          at += this.rng.int(1, 6) * 1000;
          return { name: 'pageview', path, at };
        });
        visits.push({
          ...this.identity(profile),
          userAgent: this.rng.pick(profile.userAgents ?? []),
          screen: { width: 1280, height: 720 },
          country: { code: key === 'suspect' ? 'DE' : 'US', lang: 'en-US', asn: profile.asn ?? 0 },
          referrer: key === 'crawler' ? undefined : this.rng.weighted(DemoTrafficCatalog.BOT_REFERRERS),
          events,
        });
      }
    }
    return visits;
  }

  /**
   * 一次访问展开成 jsonl 行：落地页带查询串与外部 referrer，之后的 pageview 以上一页为 referrer（站内跳转，源站认成无来源）；
   * 自定义事件记在它发生的那一页上。
   */
  private emit(visit: PlannedVisit): string[] {
    const ipHash = this.rng.hex(16);
    const prefixHash = this.rng.hex(16);
    let lastPage: string | undefined;
    return visit.events.map((planned, i) => {
      const pageview = planned.name === 'pageview';
      const url = `${DemoTrafficCatalog.SITE_ORIGIN}${planned.path}${i === 0 && visit.query ? `?${visit.query}` : ''}`;
      const referrer = i === 0 ? visit.referrer : pageview ? lastPage : undefined;
      if (pageview) lastPage = url;
      const line: QueuedEventLine = {
        schema_version: DemoTraffic.SCHEMA_VERSION,
        event: {
          site_id: this.siteId,
          event: planned.name,
          url,
          ...(referrer ? { referrer } : {}),
          visitor_id: visit.visitorId,
          session_id: visit.sessionId,
          screen_width: visit.screen.width,
          screen_height: visit.screen.height,
          lang: visit.country.lang,
          ...(planned.props ? { props: planned.props } : {}),
          signals: { webdriver: visit.profile.webdriver, interacted: visit.profile.interacted },
          client_ts: planned.at - 250,
        },
        edge: {
          received_at_ms: planned.at,
          country: visit.country.code,
          asn: visit.profile.asn ?? visit.country.asn,
          user_agent: visit.userAgent,
          ip_hash: ipHash,
          ip_prefix_hash: prefixHash,
          sec_fetch_present: visit.profile.secFetch,
          http_protocol: 'HTTP/2',
          tls_version: 'TLSv1.3',
        },
        score: visit.profile.score,
      };
      return JSON.stringify(line);
    });
  }
}
