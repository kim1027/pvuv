import type { IntlShape, MessageDescriptor } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';
import { CrawlerCategories } from '@/core/tools/crawler-category';
import { CrawlerCheck } from '@/core/tools/crawler-check';
import type { CrawlerCatalogRow, CrawlerCategory, ToolQuestion } from '@/core/tools/domain';
import { ToolQuestions } from '@/core/tools/tool-questions';

/** 名录表的一组（设计稿 T4 `#list` 的 GROUPS）：一个类别一张表。 */
export interface CrawlerGroup {
  readonly category: CrawlerCategory;
  readonly title: MessageDescriptor;
  readonly note: MessageDescriptor;
  readonly rows: readonly CrawlerCatalogRow[];
}

/** 示例里的一条 User-Agent：小标题（语言包）+ 原文（代码值，不译）。 */
export interface CaseUserAgent {
  readonly label: MessageDescriptor;
  readonly ua: string;
}

/** 正文的一个示例（设计稿 T4 的 CASES）：H2 问法 · 一段 · 「In Uvmeter:」胶囊与理由 · 示例 User-Agent（第一条就是「Check this user agent ↑」载入的那条）。 */
export interface CrawlerCase {
  /** 节的锚点；发布后不改。 */
  readonly id: string;
  readonly h2: MessageDescriptor;
  readonly lead: MessageDescriptor;
  /** 胶囊：`crawler` 时写「Crawler · {detail}」（detail 是爬虫名或一个短语），否则写「Bot or Suspect」。 */
  readonly chip: { readonly crawler: true; readonly detail: string | MessageDescriptor } | { readonly crawler: false };
  readonly reason: MessageDescriptor;
  readonly uas: readonly [CaseUserAgent, ...CaseUserAgent[]];
}

/**
 * `/crawler-user-agents` 的固定内容（设计稿 T4 `ToolCrawlerAgents` / `CrawlerCheckCard`，版本 `1796634678-b5fd`，画板里的文案就是上线文案）。
 * 只放数据；排版在 `sections/*` 与 `checker/*`。字在语言包 `tools.crawlers.*`。
 *
 * **关键词与名录一律来自 core**（`CrawlerMatcher` / `CrawlerCatalog`，经 wasm 快照 `CrawlerCheck.NEEDLES` / `CATALOG`）：
 * 设计稿里手抄的两张表在这里不再出现（用户 2026-12-07「只有一份名单，绝不手抄第三份」）。示例 User-Agent 是各家公开文档里的写法
 * （版本会变），是要原样粘贴的代码值，不译。
 */
export class ToolCrawlerAgentsContent {
  /** 检查器在页面上的锚点（「Check this user agent ↑」跳回这里）。 */
  static readonly TOOL_ID = 'tool';

  /** 名录全表的条数（27），文案里的数字都从这里来。 */
  static readonly NAMED = CrawlerCheck.CATALOG.length;

  /** 首段点了名的三个（Googlebot、GPTBot、ClaudeBot），「and {others} others」= 总数减去它们。 */
  private static readonly NAMED_IN_LEAD = 3;
  static readonly OTHERS_IN_LEAD = ToolCrawlerAgentsContent.NAMED - ToolCrawlerAgentsContent.NAMED_IN_LEAD;

  /**
   * 公开页上运营方的说法（2026-12-07 用户定，设计稿 Notes OPEN 14）：`Mediapartners-Google` 在 core 里写的是「Google AdSense」，
   * 公开页在 AdSense 上线前一律不提（`docs/product.md`），所以这里只显示「Google」；控制台照 core 原文。只改展示，core 不改。
   */
  private static readonly PUBLIC_OPERATOR: Readonly<Record<string, string>> = { 'Mediapartners-Google': 'Google' };

  /**
   * 公开页上显示的运营方。
   * @param crawler 名录里的一个爬虫（按名字查映射）
   */
  static operator(intl: IntlShape, crawler: { name: string; operator: string }): string {
    const operator = ToolCrawlerAgentsContent.PUBLIC_OPERATOR[crawler.name] ?? crawler.operator;
    if (!operator.endsWith(ToolCrawlerAgentsContent.LINK_PREVIEW_SUFFIX)) return operator;
    const brand = operator.slice(0, -ToolCrawlerAgentsContent.LINK_PREVIEW_SUFFIX.length);
    return intl.formatMessage({ id: 'tools.crawlers.operator.linkPreview' }, { brand });
  }

  /**
   * core 名录里链接预览类的运营方写成「Meta link previews」这种「品牌 + link previews」（只有一份名录，是英文、不进语言包）。
   * 中文页上品牌照原样、后半句要译（2026-12-07 i18n 第 2 期：公开页不露英文），所以按这个固定后缀拆开、经语言包
   * `tools.crawlers.operator.linkPreview` 拼回——英文那句与 core 原文逐字相同。core 改了写法时这里认不出，原样显示，不会出错。
   */
  private static readonly LINK_PREVIEW_SUFFIX = ' link previews';

  /** 各类别的单数名（检查器「运营方 · 类别」那句）。 */
  static readonly CATEGORY: Readonly<Record<CrawlerCategory, MessageDescriptor>> = {
    search_engine: { id: 'tools.crawlers.category.search_engine' },
    ai: { id: 'tools.crawlers.category.ai' },
    seo_tool: { id: 'tools.crawlers.category.seo_tool' },
    link_preview: { id: 'tools.crawlers.category.link_preview' },
    other: { id: 'tools.crawlers.category.other' },
  };

  /** 各组的标题与说明（设计稿 GROUPS 的 title / note）。 */
  private static readonly GROUP_TEXT: Readonly<Record<CrawlerCategory, { title: MessageDescriptor; note: MessageDescriptor }>> = {
    search_engine: { title: { id: 'tools.crawlers.group.search_engine' }, note: { id: 'tools.crawlers.group.search_engine.note' } },
    ai: { title: { id: 'tools.crawlers.group.ai' }, note: { id: 'tools.crawlers.group.ai.note' } },
    seo_tool: { title: { id: 'tools.crawlers.group.seo_tool' }, note: { id: 'tools.crawlers.group.seo_tool.note' } },
    link_preview: { title: { id: 'tools.crawlers.group.link_preview' }, note: { id: 'tools.crawlers.group.link_preview.note' } },
    other: { title: { id: 'tools.crawlers.group.other' }, note: { id: 'tools.crawlers.group.other.note' } },
  };

  /** 名录按类别分组，组的顺序是 core 枚举的顺序，组内是判定顺序；空组不画（现在没有 `other`）。 */
  static readonly GROUPS: readonly CrawlerGroup[] = CrawlerCategories.ALL.map((category) => ({
    category,
    ...ToolCrawlerAgentsContent.GROUP_TEXT[category],
    rows: CrawlerCheck.CATALOG.filter((row) => row.category === category),
  })).filter((group) => group.rows.length > 0);

  /**
   * 「看起来是脚本驱动的浏览器」的几个字（设计稿 T4d 的写法，小写子串）。**只决定检查器那句话怎么说**（「looks like a browser driven by a
   * script」+「usually make it Bot」），不是判定：Uvmeter 判这类访问看浏览器自报的 webdriver 等信号，不看 UA（core `CrawlerMatcher`
   * 刻意不收 HeadlessChrome，见那里的注释），所以这份词不进 core、也不会让任何访问变成 bot。
   */
  static readonly SCRIPT_MARKERS: readonly string[] = ['headless', 'phantomjs', 'selenium', 'puppeteer', 'playwright'];

  /** 示例 User-Agent（设计稿 PRESETS，各家公开文档的写法）。一键示例与正文示例共用，同一条只写一次。 */
  private static readonly UA = {
    googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    googlebotSmartphone:
      'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    gptbot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot',
    claudebot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    perplexitybot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    ahrefs: 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
    slackbot: 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
    facebook: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    uptime: 'Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)',
    chrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    headless: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
  } as const;

  /** 输入框的占位示例（设计稿：Googlebot 的短 UA）。写成常量：`no-hardcoded-jsx-text` 拦 `placeholder` 的字面量。 */
  static readonly PLACEHOLDER = ToolCrawlerAgentsContent.UA.googlebot;

  /**
   * 「Try:」一键示例（设计稿 PICKS）：显示名 → User-Agent。显示名就是产品名 / 浏览器名，不译。
   * 八个各落一种状态：具名（Googlebot、AhrefsBot、Slackbot）· AI（GPTBot、ClaudeBot）· 名录外（UptimeRobot）· 浏览器（Chrome）· 脚本（HeadlessChrome）。
   */
  static readonly PICKS: ReadonlyArray<readonly [string, string]> = [
    ['Googlebot', ToolCrawlerAgentsContent.UA.googlebot],
    ['GPTBot', ToolCrawlerAgentsContent.UA.gptbot],
    ['ClaudeBot', ToolCrawlerAgentsContent.UA.claudebot],
    ['AhrefsBot', ToolCrawlerAgentsContent.UA.ahrefs],
    ['Slackbot', ToolCrawlerAgentsContent.UA.slackbot],
    ['UptimeRobot', ToolCrawlerAgentsContent.UA.uptime],
    ['Chrome', ToolCrawlerAgentsContent.UA.chrome],
    ['HeadlessChrome', ToolCrawlerAgentsContent.UA.headless],
  ];

  /**
   * 正文五个示例（设计稿 CASES；选词存档 §3 的 H2：googlebot user agent · ai crawler user agents · SEO 工具 · 链接预览 · 伪装成浏览器）。
   * 各条的胶囊都对过 core：前四条的第一条 UA 都含关键词且在名录里，最后一条（HeadlessChrome）不含任何关键词。
   */
  static readonly CASES: readonly CrawlerCase[] = [
    {
      id: 'googlebot',
      h2: { id: 'tools.crawlers.case.googlebot.h2' },
      lead: { id: 'tools.crawlers.case.googlebot.lead' },
      chip: { crawler: true, detail: 'Googlebot' },
      reason: { id: 'tools.crawlers.case.reasonNamed' },
      uas: [
        { label: { id: 'tools.crawlers.case.googlebot.short' }, ua: ToolCrawlerAgentsContent.UA.googlebot },
        { label: { id: 'tools.crawlers.case.googlebot.smartphone' }, ua: ToolCrawlerAgentsContent.UA.googlebotSmartphone },
      ],
    },
    {
      id: 'ai-crawlers',
      h2: { id: 'tools.crawlers.case.ai.h2' },
      lead: { id: 'tools.crawlers.case.ai.lead' },
      chip: { crawler: true, detail: { id: 'tools.crawlers.case.ai.verdict' } },
      reason: { id: 'tools.crawlers.case.ai.reason' },
      uas: [
        { label: { id: 'tools.crawlers.case.uaGptbot' }, ua: ToolCrawlerAgentsContent.UA.gptbot },
        { label: { id: 'tools.crawlers.case.uaClaudebot' }, ua: ToolCrawlerAgentsContent.UA.claudebot },
        { label: { id: 'tools.crawlers.case.uaPerplexitybot' }, ua: ToolCrawlerAgentsContent.UA.perplexitybot },
      ],
    },
    {
      id: 'seo-tools',
      h2: { id: 'tools.crawlers.case.seo.h2' },
      lead: { id: 'tools.crawlers.case.seo.lead' },
      chip: { crawler: true, detail: 'AhrefsBot' },
      reason: { id: 'tools.crawlers.case.reasonNamed' },
      uas: [{ label: { id: 'tools.crawlers.case.uaAhrefsbot' }, ua: ToolCrawlerAgentsContent.UA.ahrefs }],
    },
    {
      id: 'link-previews',
      h2: { id: 'tools.crawlers.case.previews.h2' },
      lead: { id: 'tools.crawlers.case.previews.lead' },
      chip: { crawler: true, detail: { id: 'tools.crawlers.case.previews.verdict' } },
      reason: { id: 'tools.crawlers.case.previews.reason' },
      uas: [
        { label: { id: 'tools.crawlers.case.uaSlackbot' }, ua: ToolCrawlerAgentsContent.UA.slackbot },
        { label: { id: 'tools.crawlers.case.uaFacebook' }, ua: ToolCrawlerAgentsContent.UA.facebook },
      ],
    },
    {
      id: 'disguised',
      h2: { id: 'tools.crawlers.case.disguised.h2' },
      lead: { id: 'tools.crawlers.case.disguised.lead' },
      chip: { crawler: false },
      reason: { id: 'tools.crawlers.case.disguised.reason' },
      uas: [{ label: { id: 'tools.crawlers.case.disguised.ua' }, ua: ToolCrawlerAgentsContent.UA.headless }],
    },
  ];

  /** 本页四条问答（问 · 答）。顺序即页面顺序。 */
  private static readonly FAQ: readonly ToolQuestion[] = [
    { question: { id: 'tools.crawlers.faq.bot.q' }, answer: { id: 'tools.crawlers.faq.bot.a' } },
    { question: { id: 'tools.crawlers.faq.plan.q' }, answer: { id: 'tools.crawlers.faq.plan.a' } },
    { question: { id: 'tools.crawlers.faq.robots.q' }, answer: { id: 'tools.crawlers.faq.robots.a' } },
    { question: { id: 'tools.crawlers.faq.verify.q' }, answer: { id: 'tools.crawlers.faq.verify.a' } },
  ];

  /**
   * 这一页自己的问答（与首页、定价页、其它工具页的问答不重叠，FAQPage 只标在这一页）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage`，两处同一份。
   * 第一条答案里的关键词来自 core（`CrawlerCheck.NEEDLES`）。
   * @param intl 这一页的 react-intl 实例
   */
  static faq(intl: IntlShape): FaqItem[] {
    const values = { brand: SiteConfig.NAME, needles: intl.formatList(CrawlerCheck.NEEDLES, { type: 'disjunction' }) };
    return ToolQuestions.of(intl, ToolCrawlerAgentsContent.FAQ, values);
  }
}
