import { DocsClicksContent } from '@/pages/DocsClicks/content';
import type { TrafficProfile, VisitSource } from './domain';

/** 一个来源在两期各有多少真人访客：`current` = 近 7 天（截图里的数），`previous` = 之前 7 天（只为 CHANGE 列与漏斗磁贴的对比）。 */
export interface SourcePlan extends Omit<VisitSource, 'visitors'> {
  readonly current: number;
  readonly previous: number;
  /** 只从「今天往回第几天」开始有（邮件简报是某天发出去的）；缺省整期都有。 */
  readonly sinceDay?: number;
  /** 落地页地址上加一个随机的点击 id（`gclid` / `fbclid`），每次点击都不一样。 */
  readonly clickId?: 'gclid' | 'fbclid';
}

/**
 * 演示站点「Sample app」的流量构成（一个做菜谱的小应用）：数字是演示数据，页面上一律标 Sample。
 *
 * 与页面上的文字对得上（改这里要连页面一起看）：
 * - UTM 工具页 `/utm-builder`：场景 1 的邮件活动 `dec-newsletter` / `newsletter` / `email`；Campaigns 卡里 `bf-test` 只有 18 个
 *   真人访客，显示 FEW VISITS（< 30，`ReportTable` 的门槛）；渠道数照设计稿 T1 的截图说明（Search 3,360 · Direct 1,480 · Social 820 ·
 *   Referral 400 · Email 390 · Paid 136 · AI 80）。
 *   设计稿里那个活动叫 `bf-retarget-test`：1280 窗口下 Campaigns 卡的名字列约 140px，FEW VISITS 标签占去一半，长名字被截成「bf-ret…」，
 *   所以换成放得下的短名（2026-12-07 实测）。
 * - 漏斗文档：Pricing to signup 1,200 → 312 → 205，中位时间 2 分钟 / 6 分钟（文档示例表 `DocsFunnelsContent.SAMPLE_REPORT`，
 *   §4b「漏斗的中位时间按文档表 2 min / 6 min 灌，不用设计稿里写死的 1m 50s」）。
 *
 * 渠道怎么判只看源站 `ChannelClassifier`（`uvmeter-core`）：这里只给 referrer 与查询参数，不自己算渠道。每条后面的注释是按那份规则
 * 核对过的结果（2026-12-07）。地址一律在 `example.com` 系列（RFC 2606 保留域名）里；搜索、社交、AI 的 referrer 必须是真主机，
 * 渠道才认得出来。
 */
export class DemoTrafficCatalog {
  static readonly SITE_ORIGIN = 'https://example.com';

  static readonly SOURCES: readonly SourcePlan[] = [
    // Search 3,360（品牌主机 / 搜索表）
    { referrer: 'https://www.google.com/', current: 2790, previous: 2560 },
    { referrer: 'https://www.bing.com/', current: 390, previous: 371 },
    { referrer: 'https://duckduckgo.com/', current: 180, previous: 158 },
    // Direct 1,480（没有 referrer、没有 UTM）
    { current: 1480, previous: 1402 },
    // Social 820：两个带 UTM 的社交活动 + 不带 UTM 的社交站点
    {
      referrer: 'https://l.instagram.com/',
      query: 'utm_source=instagram&utm_medium=social&utm_campaign=holiday-cookbook',
      landings: ['/blog/holiday-baking-guide'],
      current: 210,
      previous: 0,
    },
    {
      referrer: 'https://www.pinterest.com/',
      query: 'utm_source=pinterest&utm_medium=social&utm_campaign=pins-december',
      landings: ['/recipes/gingerbread-cookies'],
      current: 140,
      previous: 0,
    },
    { referrer: 'https://t.co/', current: 160, previous: 151 },
    { referrer: 'https://www.reddit.com/', current: 130, previous: 142 },
    { referrer: 'https://www.linkedin.com/', current: 110, previous: 96 },
    { referrer: 'https://l.facebook.com/', current: 70, previous: 77 },
    // Referral 400（外部站点，不在任何表里）
    { referrer: 'https://blog.example.org/', current: 170, previous: 141 },
    { referrer: 'https://news.example.net/', current: 130, previous: 118 },
    { referrer: 'https://forum.example.org/', current: 100, previous: 99 },
    // Email 390：12 月 3 日发的简报（场景 1 的那条链接；utm_content 每个位置一个值）
    {
      query: 'utm_source=newsletter&utm_medium=email&utm_campaign=dec-newsletter&utm_content=header',
      landings: ['/blog/holiday-baking-guide', '/recipes/gingerbread-cookies', '/'],
      current: 390,
      previous: 0,
      sinceDay: 4,
    },
    // Paid 136：Google Ads 自动打标（gclid）+ 一个访问很少的再营销测试（paid_social）
    { referrer: 'https://www.google.com/', clickId: 'gclid', current: 118, previous: 104 },
    {
      referrer: 'https://l.facebook.com/',
      query: 'utm_source=facebook&utm_medium=paid_social&utm_campaign=bf-test',
      clickId: 'fbclid',
      current: 18,
      previous: 0,
    },
    // AI 80：ChatGPT（referrer + 它自己加的 utm_source）、Perplexity、referrer 被去掉只剩 utm_source 的 ChatGPT 点击
    { referrer: 'https://chatgpt.com/', query: 'utm_source=chatgpt.com', current: 46, previous: 30 },
    { referrer: 'https://www.perplexity.ai/', current: 20, previous: 15 },
    { query: 'utm_source=chatgpt.com', current: 14, previous: 9 },
  ];

  /** 不带 UTM 的访问落在哪（权重）；漏斗用的 `/pricing`、`/signup`、`/welcome` 不在里面，只由漏斗那一段安排。 */
  static readonly PAGES: ReadonlyArray<readonly [string, number]> = [
    ['/', 35],
    ['/features', 10],
    ['/blog/holiday-baking-guide', 12],
    ['/blog/meal-planning-basics', 10],
    ['/blog/weeknight-dinners', 8],
    ['/recipes/gingerbread-cookies', 10],
    ['/recipes/one-pot-chili', 7],
    ['/docs/getting-started', 8],
  ];

  /** 一次访问看几页（权重）。 */
  static readonly DEPTH: ReadonlyArray<readonly [number, number]> = [
    [1, 40],
    [2, 30],
    [3, 20],
    [4, 10],
  ];

  /**
   * 漏斗文档的两个演示漏斗。`pricing` 由截图脚本在控制台里一步步建（M5），`blog` 先建好（第 1 步截图里「已经有一个漏斗」）。
   * 中位时间（毫秒）照文档示例表：/pricing → signup_started 2 分钟，signup_started → /welcome 6 分钟。
   */
  static readonly PRICING_FUNNEL = {
    current: [1200, 312, 205],
    previous: [1050, 262, 168],
    medians: [120_000, 360_000],
  } as const;
  /** Blog to newsletter（7 天内）：看过 `/blog/*` 的访客里约 4% 订阅简报。 */
  static readonly NEWSLETTER_RATE = 0.04;

  /** 非真人访客的数量（两期）：让 Human share 不全是 100%、漏斗有 Not counted 一行、14 质量页有东西。 */
  static readonly NON_HUMAN = {
    bot: { current: 420, previous: 380 },
    suspect: { current: 180, previous: 160 },
    crawler: { current: 150, previous: 140 },
  } as const;
  /** 机器人从哪来（权重）：大多直接打，一部分伪造搜索来源，一部分来自刷量站。 */
  static readonly BOT_REFERRERS: ReadonlyArray<readonly [string | undefined, number]> = [
    [undefined, 60],
    ['https://www.google.com/', 25],
    ['https://traffic-boost.example/', 15],
  ];
  /** 机器人与可疑访客里有多少会打到 `/pricing`（漏斗的 Not counted）。 */
  static readonly BOT_PRICING_RATE = 0.15;

  /** 浏览器（权重）：UA 让 13 的浏览器 / 系统、设备有内容；屏幕宽决定设备类型（< 768 手机）。 */
  static readonly DEVICES: ReadonlyArray<readonly [{ ua: string; width: number; height: number }, number]> = [
    [
      {
        ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        width: 1512,
        height: 982,
      },
      30,
    ],
    [
      { ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', width: 1920, height: 1080 },
      25,
    ],
    [
      {
        ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
        width: 393,
        height: 852,
      },
      20,
    ],
    [
      { ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', width: 412, height: 915 },
      10,
    ],
    [{ ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0', width: 1536, height: 864 }, 7],
    [
      {
        ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
        width: 1366,
        height: 768,
      },
      5,
    ],
    [
      {
        ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
        width: 1440,
        height: 900,
      },
      3,
    ],
  ];

  /** 国家（权重）· 语言 · 当地一家住宅宽带的 ASN（不在 `AsnClassifier` 的数据中心表里）。 */
  static readonly COUNTRIES: ReadonlyArray<readonly [{ code: string; lang: string; asn: number }, number]> = [
    [{ code: 'US', lang: 'en-US', asn: 7922 }, 40],
    [{ code: 'GB', lang: 'en-GB', asn: 2856 }, 12],
    [{ code: 'DE', lang: 'de-DE', asn: 3320 }, 9],
    [{ code: 'CA', lang: 'en-CA', asn: 812 }, 7],
    [{ code: 'FR', lang: 'fr-FR', asn: 3215 }, 6],
    [{ code: 'IN', lang: 'en-IN', asn: 55836 }, 6],
    [{ code: 'AU', lang: 'en-AU', asn: 1221 }, 5],
    [{ code: 'NL', lang: 'nl-NL', asn: 1136 }, 4],
    [{ code: 'JP', lang: 'ja-JP', asn: 2516 }, 3],
    [{ code: 'BR', lang: 'pt-BR', asn: 28573 }, 3],
    [{ code: 'ES', lang: 'es-ES', asn: 3352 }, 3],
    [{ code: 'SE', lang: 'sv-SE', asn: 3301 }, 2],
  ];

  /**
   * 四种访客与边缘初审给它们的分数。分数是照 `uvmeter_core::score::scorer::Scorer::score_realtime` 与默认权重（`ScoreWeights::default`）
   * 算好的结果，写成常量而不是在这里再实现一遍打分（规则只在 core 里有一份）；位值见 `BotFlags`。改了 core 的规则或这几行的输入，
   * 要按那边重新核对：
   * - human：住宅 ASN、带 Sec-Fetch、有交互 → 没有信号，0 分，clean；
   * - bot：`navigator.webdriver`（硬信号 WEBDRIVER 0x1）+ AWS 的 ASN（DATACENTER_ASN 0x8）→ 硬信号直接 100 分，bot；
   * - suspect：DigitalOcean 的 ASN（0x8，权重 35）、无交互（没有 10 分信任减分）→ 35 分，≥ 30 判 suspect；
   * - crawler：UA 含 `bot`（`CrawlerMatcher`）→ 先于一切判 crawler、0 分；位图照收集到的写（Google 的 ASN 0x8 + 不带 Sec-Fetch 0x10）。
   */
  static readonly PROFILES: Readonly<Record<TrafficProfile['key'], TrafficProfile>> = {
    human: {
      key: 'human',
      webdriver: false,
      interacted: true,
      secFetch: true,
      asn: null,
      userAgents: null,
      score: { bot_score: 0, verdict: 'clean', bot_flags: 0, score_stage: 'realtime' },
    },
    bot: {
      key: 'bot',
      webdriver: true,
      interacted: false,
      secFetch: true,
      asn: 16509,
      userAgents: ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36'],
      score: { bot_score: 100, verdict: 'bot', bot_flags: 0x1 | 0x8, score_stage: 'realtime' },
    },
    suspect: {
      key: 'suspect',
      webdriver: false,
      interacted: false,
      secFetch: true,
      asn: 14061,
      userAgents: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'],
      score: { bot_score: 35, verdict: 'suspect', bot_flags: 0x8, score_stage: 'realtime' },
    },
    crawler: {
      key: 'crawler',
      webdriver: false,
      interacted: false,
      secFetch: false,
      asn: 15169,
      // 执行了脚本、进得了报表的具名爬虫。原来有一条 GPTBot：工具页 `/crawler-user-agents` 正说「多数 AI 爬虫不跑脚本、你多半看不到」，
      // 截图里却列着 GPTBot，自相矛盾；2026-12-07 用户定换成 Applebot（会渲染页面的搜索爬虫，设计稿 Notes OPEN 17）。
      // 工具页 T4 第 2 步截图的 alt 点了这四个名字（语言包 `tools.crawlers.where.crawlers.alt`），改这里要一起改。
      userAgents: [
        'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)',
        'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
      ],
      score: { bot_score: 0, verdict: 'crawler', bot_flags: 0x8 | 0x10, score_stage: 'realtime' },
    },
  };

  /**
   * 工具页 T2 / T3 截图用的「网店」一段（2026-12-07 追加；这个做菜谱的小应用也卖菜谱书）。由 `DemoTraffic.applyStore` 安排，
   * 用自己的随机种子：上面各段的随机序列一点不变，UTM 工具页与漏斗文档的截图数字不受影响。只加自定义事件与 `/products/*`、`/checkout`
   * 两种页，不新增访问，所以真人访客仍是 6,666（`SOURCES` 本期之和）。
   *
   * 与页面上的文字对得上（改这里要连页面一起看）：
   * - T3 `/conversion-rate-calculator`：网店示例 55 个买家 / 6,666 访客 / USD 1,653（`ToolConversionRateContent.EXAMPLES.shop`）=
   *   52 × 30 + 3 × 31；Signup 212 个访客（3.2%，`EXAMPLES.signup`）；还有 Newsletter signup（用现成的 `newsletter_signup`）与
   *   Contact form sent 两个目标凑成四张磁贴（设计稿 T3 W5）。
   * - T2 `/conversion-funnel-calculator`：结账漏斗（一次访问内）4,800 → 620 → 410 → 55（`ToolFunnelCalculatorContent.BUILD_SAMPLE`）。
   *   设计稿 W5 写的是正文示例的 236 个买家，但同一个演示站点上 `purchase` 只能有一个数，T3 的 55 与演示站点的 6,666 绑在一起，
   *   所以以 55 为准（2026-12-07，待用户确认）。
   */
  static readonly STORE = {
    products: ['/products/holiday-cookbook', '/products/weeknight-cookbook', '/products/baking-basics'],
    /** 看过商品页 → 加购（事件 `add_to_cart`）→ 结账页 → 付款（事件 `purchase`），每期的人数。只从没进价格页漏斗的真人访问里挑。 */
    checkout: { current: [4800, 620, 410, 55], previous: [4300, 540, 360, 48] },
    /** 每单金额（美元）与单数，按顺序发给付款的人：本期 52 × 30 + 3 × 31 = 1,653。 */
    orders: {
      current: [
        [52, 30],
        [3, 31],
      ],
      previous: [[48, 30]],
    },
    /** 注册完成（事件 `signup`）与联系表单发出（事件 `contact_form_sent`）的真人访客数。 */
    signup: { current: 212, previous: 190 },
    contact: { current: 31, previous: 27 },
    /** 机器人与可疑访客里有多少会打到商品页（漏斗的 Not counted）、多少会发假的 `signup`（目标的 Not counted）。 */
    botProductsRate: 0.12,
    botSignupRate: 0.03,
  } as const;

  /**
   * 第六篇文档 `/docs/track-button-clicks` 三步截图用的按钮点击（2026-12-08，设计稿 Notes OPEN 31）：首页的「Start free trial」按钮
   * 发 `cta_click`。由 `DemoTraffic.applyCta` 安排，用自己的随机种子（同 `STORE` 的理由：别的截图的数一个不变）；只加事件、不加访问，
   * 真人访客仍是 6,666。本期的次数与访客数取自页面（`DocsClicksContent.SAMPLE`）：41 个人点了 48 次，前 `conversions − visitors`
   * 个人各点两次。只挑看过 `/` 的真人访问（按钮在首页），事件记在 `/` 上。
   *
   * 15c 那一条按「近 7 天 clean 的事件次数」显示（`GoalReportRepository::seen_events`），所以第 1 步截图里是 `cta_click · 48`；
   * T3 的截图里 15c 也会多出这一枚胶囊（同一个演示站点），那几张图不因此重拍（数字不变，改动只在胶囊行）。
   */
  static readonly CTA = {
    event: DocsClicksContent.SAMPLE.event,
    path: '/',
    current: { visitors: DocsClicksContent.SAMPLE.visitors, clicks: DocsClicksContent.SAMPLE.conversions },
    previous: { visitors: 33, clicks: 38 },
  } as const;
}
