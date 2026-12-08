import { PageLanguage } from '@/core/locale/page-language';
import type { PageKeywordPlan, SchemaType } from './domain';

/**
 * 公开页的选词计划：`docs/standards/seo-geo.md`「现在的公开页」那张表的**机器版**，`seo:live` 拿它逐页核对线上页面
 * （`KeywordCheck`）。**两边一起改**：表里改了主词 / 长尾 / 结构化数据，这里同一个提交里跟着改，反过来也一样。
 *
 * 出处：`docs/seo/2026-12-07-en-home-longtail-serp.md` §3 §4、`docs/seo/2026-12-07-docs-guides-serp.md` §2、
 * `docs/seo/2026-12-07-tool-pages-serp.md`、`docs/seo/2026-12-07-zh-serp.md` §2 §6 §7；2026-12-08 先用一个临时审计脚本对正式站核过一遍，
 * 词与位置照那次的清单搬进来。
 *
 * ## 怎么写
 *
 * - 每张公开页（`PrerenderRoutes.ALL`，中英文各一条）都要有一条；没有主词的页（品牌导航、法律文件）写 `keywords: []`。
 *   sitemap 里有、这里没有的页，`seo:live` 报 error：新页上线前先定词（SEO 前置）。
 * - `zones` 是**至少要出现的位置**（全部命中才算过），不是「只能出现在这里」。主词一般是 `['title', 'h1']`，长尾按 H2 写就是 `['h2h3']`，
 *   只求正文提到的写 `['body']`。
 * - 英文词写小写、连字符与空格等价（`logged-in users` 与页面上的 `logged in users` 相互命中）；中文词按页面上的原样写，
 *   中英文之间的空格也要一致（`UTM 参数`）。
 *
 * `/zh` 的「网站流量统计」、中文安装页的「网站统计代码」、中文 UTM 页的「UTM 链接生成器」只要求进 title，不要求 H1：
 * 这三页的 H1 是 `2026-12-07-zh-serp.md` §2 §7 与用户一起定的（「统计网站流量」「安装 Uvmeter 统计代码」「生成 UTM 链接」，
 * 同义、词序不同），主词已完整写在 title 与 description 里。2026-12-08 临时审计曾要求 H1 逐字命中，那是审计写严了，以已定的 H1 为准。
 */
export class KeywordPlan {
  static readonly PAGES: readonly PageKeywordPlan[] = [
    {
      path: '/',
      keywords: [
        { term: 'web analytics', zones: ['title', 'h1'] },
        { term: 'conversion tracking', zones: ['title', 'h1'] },
        { term: 'conversion analysis', zones: ['firstParagraph'] },
        { term: 'privacy-friendly web analytics', zones: ['h2h3'] },
        { term: 'bot detection', zones: ['body'] },
        { term: 'track conversions', zones: ['h2h3'] },
        { term: 'drop off', zones: ['h2h3'] },
      ],
    },
    { path: '/docs', keywords: [] },
    {
      path: '/docs/install-analytics-script',
      keywords: [
        { term: 'analytics script', zones: ['title', 'h1'] },
        { term: 'custom events', zones: ['h2h3'] },
        { term: 'single page app', zones: ['h2h3'] },
        { term: 'bot traffic', zones: ['h2h3'] },
      ],
    },
    {
      path: '/docs/track-conversion-goals',
      keywords: [
        { term: 'conversion goals', zones: ['title', 'h1'] },
        { term: 'signups', zones: ['h2h3'] },
        { term: 'purchases', zones: ['h2h3'] },
        { term: 'revenue', zones: ['h2h3'] },
        { term: 'revenue by traffic source', zones: ['h2h3'] },
      ],
    },
    {
      path: '/docs/set-up-conversion-funnel',
      keywords: [
        { term: 'conversion funnel', zones: ['title', 'h1'] },
        { term: 'drop off', zones: ['h2h3'] },
        // 2026-12-08 电商漏斗的 H2 归工具页 T2，文档只在正文点名送过去（设计稿 Notes OPEN 29），所以要求 body 不要求 h2h3
        { term: 'ecommerce', zones: ['body'] },
      ],
    },
    {
      path: '/docs/track-button-clicks',
      keywords: [
        { term: 'button clicks', zones: ['title', 'h1'] },
        { term: 'form submissions', zones: ['title', 'h1', 'h2h3'] },
        { term: 'conversion goal', zones: ['h2h3'] },
        { term: 'outbound link clicks', zones: ['body'] },
        { term: 'uvmeter.track', zones: ['firstParagraph'] },
      ],
    },
    {
      path: '/docs/track-logged-in-users',
      keywords: [
        { term: 'logged-in users', zones: ['title', 'h1'] },
        { term: 'retention', zones: ['h2h3'] },
        { term: 'cohort', zones: ['h2h3'] },
        { term: 'returning visitors', zones: ['body'] },
        { term: 'identify', zones: ['h2h3'] },
      ],
    },
    {
      path: '/docs/traffic-sources-report',
      keywords: [
        { term: 'traffic sources', zones: ['title', 'h1'] },
        { term: 'utm parameters', zones: ['h2h3'] },
        { term: 'outbound link clicks', zones: ['h2h3'] },
        { term: 'chatgpt', zones: ['body'] },
        { term: 'ai referral', zones: ['body'] },
      ],
    },
    {
      path: '/pricing',
      keywords: [
        { term: 'pricing', zones: ['title', 'h1'] },
        { term: 'bot-filtered', zones: ['title'] },
      ],
    },
    {
      path: '/utm-builder',
      keywords: [
        { term: 'utm builder', zones: ['title', 'h1'] },
        { term: 'utm generator', zones: ['body'] },
        { term: 'utm link generator', zones: ['body'] },
        { term: 'campaign url builder', zones: ['body'] },
        { term: 'utm parameters', zones: ['h2h3'] },
        { term: 'email', zones: ['h2h3'] },
        // H2 写的是「Facebook and Instagram ads」（设计稿 T1 场景名），2026-12-08 照页面上的说法核对
        { term: 'facebook and instagram ads', zones: ['h2h3'] },
        { term: 'google ads', zones: ['h2h3'] },
      ],
    },
    {
      path: '/conversion-funnel-calculator',
      keywords: [
        { term: 'conversion funnel calculator', zones: ['title', 'h1'] },
        { term: 'funnel conversion rate', zones: ['body'] },
        { term: 'drop-off rate', zones: ['body'] },
        { term: 'ecommerce', zones: ['h2h3'] },
        { term: 'saas signup', zones: ['h2h3'] },
        { term: 'lead form', zones: ['h2h3'] },
      ],
    },
    {
      path: '/conversion-rate-calculator',
      keywords: [
        { term: 'conversion rate calculator', zones: ['title', 'h1'] },
        { term: 'conversion rate formula', zones: ['h2h3'] },
        { term: 'how to calculate conversion rate', zones: ['body'] },
        { term: 'ecommerce conversion rate', zones: ['body'] },
        { term: 'revenue per visitor', zones: ['h2h3'] },
      ],
    },
    {
      path: '/crawler-user-agents',
      keywords: [
        { term: 'crawler user agent', zones: ['title', 'h1'] },
        { term: 'ai crawler user agents', zones: ['body'] },
        { term: 'gptbot user agent', zones: ['body'] },
        { term: 'googlebot', zones: ['h2h3'] },
        { term: 'bot checker', zones: ['body'] },
      ],
    },
    { path: '/terms', keywords: [] },
    { path: '/privacy', keywords: [] },
    {
      path: '/zh',
      keywords: [
        { term: '网站流量统计', zones: ['title', 'description'] },
        { term: '自定义转化分析', zones: ['title'] },
        { term: '识别机器人流量', zones: ['body'] },
        { term: '只统计真人', zones: ['body'] },
        { term: '隐私友好', zones: ['h2h3'] },
        { term: '网站统计工具', zones: ['body'] },
      ],
    },
    { path: '/zh/docs', keywords: [] },
    {
      path: '/zh/docs/install-analytics-script',
      keywords: [
        { term: '网站统计代码', zones: ['title', 'description'] },
        { term: '自定义事件', zones: ['h2h3'] },
        { term: '单页应用', zones: ['h2h3'] },
        { term: '排除机器人', zones: ['h2h3'] },
      ],
    },
    {
      path: '/zh/docs/track-conversion-goals',
      keywords: [
        { term: '转化目标', zones: ['title', 'h1'] },
        { term: '收入', zones: ['h2h3'] },
        { term: '转化率', zones: ['body'] },
      ],
    },
    {
      path: '/zh/docs/set-up-conversion-funnel',
      keywords: [
        { term: '转化漏斗', zones: ['title', 'h1'] },
        { term: '流失', zones: ['h2h3'] },
        { term: '漏斗转化率', zones: ['body'] },
      ],
    },
    {
      path: '/zh/docs/track-button-clicks',
      keywords: [
        { term: '按钮点击', zones: ['title', 'h1'] },
        { term: '表单提交', zones: ['title', 'h1', 'h2h3'] },
        { term: '转化目标', zones: ['h2h3'] },
        { term: '出站链接', zones: ['body'] },
        { term: '埋点', zones: ['body'] },
      ],
    },
    {
      path: '/zh/docs/track-logged-in-users',
      keywords: [
        { term: '登录用户', zones: ['title', 'h1'] },
        { term: '用户 ID', zones: ['title'] },
        { term: '留存', zones: ['h2h3'] },
        { term: '同期群', zones: ['body'] },
        { term: '回访', zones: ['body'] },
      ],
    },
    {
      path: '/zh/docs/traffic-sources-report',
      keywords: [
        { term: '流量来源', zones: ['title', 'h1'] },
        { term: 'UTM 参数', zones: ['h2h3'] },
        { term: '渠道', zones: ['h2h3'] },
        { term: '进入页', zones: ['body'] },
      ],
    },
    {
      path: '/zh/pricing',
      keywords: [
        { term: '价格', zones: ['title', 'h1'] },
        { term: '免费网站统计', zones: ['body'] },
      ],
    },
    {
      path: '/zh/utm-builder',
      keywords: [
        { term: 'UTM 链接生成器', zones: ['title', 'description'] },
        { term: 'UTM 参数', zones: ['h2h3'] },
        { term: '推广链接', zones: ['body'] },
      ],
    },
    {
      path: '/zh/conversion-funnel-calculator',
      keywords: [
        { term: '转化漏斗计算器', zones: ['title', 'h1'] },
        { term: '流失率', zones: ['body'] },
      ],
    },
    {
      path: '/zh/conversion-rate-calculator',
      keywords: [
        { term: '转化率计算器', zones: ['title', 'h1'] },
        { term: '网店', zones: ['title'] },
        { term: '转化率公式', zones: ['body'] },
      ],
    },
    {
      path: '/zh/crawler-user-agents',
      keywords: [
        { term: '爬虫 User-Agent', zones: ['title', 'h1'] },
        { term: 'AI 爬虫', zones: ['title'] },
      ],
    },
    { path: '/zh/terms', keywords: [] },
    { path: '/zh/privacy', keywords: [] },
  ];

  /**
   * 每张页**至少**要有的 JSON-LD 类型（表里「结构化数据」一列），按英文路径写一次：译本与英文页同一套（`PageLanguage.englishPathOf`）。
   * 嵌套的也算（`/docs` 的 `ItemList` 是 `CollectionPage` 的 `mainEntity`，定价页的 `Offer` 在 `SoftwareApplication.offers` 里）。
   */
  private static readonly STRUCTURED_DATA: Readonly<Record<string, readonly SchemaType[]>> = {
    '/': ['SoftwareApplication', 'FAQPage'],
    '/docs': ['CollectionPage', 'ItemList', 'BreadcrumbList'],
    '/docs/install-analytics-script': ['TechArticle', 'BreadcrumbList'],
    '/docs/track-conversion-goals': ['TechArticle', 'BreadcrumbList'],
    '/docs/set-up-conversion-funnel': ['TechArticle', 'BreadcrumbList'],
    '/docs/track-button-clicks': ['TechArticle', 'BreadcrumbList'],
    '/docs/track-logged-in-users': ['TechArticle', 'BreadcrumbList'],
    '/docs/traffic-sources-report': ['TechArticle', 'BreadcrumbList'],
    '/pricing': ['SoftwareApplication', 'Offer', 'FAQPage', 'BreadcrumbList'],
    '/utm-builder': ['WebApplication', 'FAQPage', 'BreadcrumbList'],
    '/conversion-funnel-calculator': ['WebApplication', 'FAQPage', 'BreadcrumbList'],
    '/conversion-rate-calculator': ['WebApplication', 'FAQPage', 'BreadcrumbList'],
    '/crawler-user-agents': ['WebApplication', 'FAQPage', 'BreadcrumbList'],
    '/terms': ['BreadcrumbList'],
    '/privacy': ['BreadcrumbList'],
  };

  /** 这一页的选词；没登记过给 null（调用方报错）。 */
  static of(path: string): PageKeywordPlan | null {
    return KeywordPlan.PAGES.find((page) => page.path === path) ?? null;
  }

  /** 这一页（任一语言）该有的 JSON-LD 类型；没登记过给 null。 */
  static structuredDataOf(path: string): readonly SchemaType[] | null {
    return KeywordPlan.STRUCTURED_DATA[PageLanguage.englishPathOf(path)] ?? null;
  }
}
