/**
 * 「来源与质量报表」文档页的固定文案数据（2026-12-07）。只放数据：目录、表格行、示例链接；排版在 `sections/*`。
 * 每条事实的出处写在各常量上，产品改了这里要跟着改。
 */
export class DocsTrafficContent {
  /** 各节的锚点：目录与 `<DocSection id>` 共用这一份；发布后不改（已收录或被外链的 `#…` 不能落空）。 */
  static readonly CHANNELS_ID = 'channels';
  static readonly CAMPAIGNS_ID = 'campaigns';
  static readonly PAGES_ID = 'pages';
  static readonly AUDIENCE_ID = 'audience';
  static readonly VERDICTS_ID = 'verdicts';
  static readonly LIVE_ID = 'live';
  static readonly FILTERS_ID = 'filters';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、同顺序。 */
  static readonly TOC: ReadonlyArray<{ id: string; label: string }> = [
    { id: DocsTrafficContent.CHANNELS_ID, label: 'Channels' },
    { id: DocsTrafficContent.CAMPAIGNS_ID, label: 'UTM campaigns' },
    { id: DocsTrafficContent.PAGES_ID, label: 'Entry and exit pages' },
    { id: DocsTrafficContent.AUDIENCE_ID, label: 'Audience' },
    { id: DocsTrafficContent.VERDICTS_ID, label: 'The four verdicts' },
    { id: DocsTrafficContent.LIVE_ID, label: 'Last 30 minutes' },
    { id: DocsTrafficContent.FILTERS_ID, label: 'Period and filters' },
  ];

  /**
   * 渠道规则，按判定顺序（`crates/uvmeter-core/src/classify/channel.rs` 的 `ChannelClassifier`：Paid → Email → Social → AI → Search → Referral → Direct，取第一个命中）。
   * AI 一行（2026-12-07，系统设计 site-reports §18）：来源主机在 `AI_HOSTS` 里，或 `utm_source` 正好等于其中一个域名（ChatGPT 给外链加
   * `utm_source=chatgpt.com`）；Perplexity 从 Search 的站点名里挪到了这里（它在 `AI_HOSTS`，不在 `SEARCH_HOSTS`）。
   * Paid 的点击 ID 只写「such as gclid」：渠道规则只认 gclid / msclkid / ttclid（`PAID_CLICK_IDS`），fbclid 单独不算（见 Channels 一节的小注）。
   * utm_medium 照 `PAID_MEDIUMS` 原样写取值：只认 `paid_search` / `paidsearch` / `paid-search` 这类连写，「paid search」带空格的不认，
   * 所以写成代码的样子、并说明连字符与不分隔也行（2026-12-07 评审）。
   * Direct 只检查 utm_source、utm_medium 与那三种点击 ID（`classify` 的 Referral 分支只看 host / source / medium），
   * 只带 utm_campaign 或 fbclid 的也算 Direct，所以不写笼统的「no UTM tags and no click ID」。
   * 站点名只列常见的几个，完整表在 `SOCIAL_HOSTS` / `SEARCH_HOSTS` / `SEARCH_BRANDS`。
   */
  static readonly CHANNELS: ReadonlyArray<readonly [string, string]> = [
    [
      'Paid',
      'An ad click ID such as gclid on the landing address, or utm_medium of cpc, ppc, paid, paid_search, paid_social, display, cpm, banner, retargeting or affiliate (paid-search and paidsearch work too, likewise for paid social).',
    ],
    ['Email', 'utm_medium of email or newsletter, a utm_source containing “newsletter”, or a link clicked in a webmail site.'],
    [
      'Social',
      'utm_medium of social, a utm_source naming a social platform, or a link from one: Facebook, Instagram, X, Reddit, LinkedIn, YouTube, TikTok, Bluesky, Hacker News, Medium and others.',
    ],
    [
      'AI',
      'A link clicked in an AI assistant: ChatGPT, Perplexity, Gemini, Copilot, Claude, DeepSeek, Mistral, Grok and others, or a utm_source that is one of their addresses, such as chatgpt.com.',
    ],
    [
      'Search',
      'utm_medium of organic, or a search engine: Google, Bing, DuckDuckGo, Yahoo, Yandex, Brave, Ecosia, Baidu, Kagi and others.',
    ],
    ['Referral', 'Any other site linking to you, or a utm_source or utm_medium that matched none of the rules above.'],
    [
      'Direct',
      'No external referrer, no utm_source or utm_medium, and no gclid, msclkid or ttclid: typed addresses, bookmarks, links in many apps.',
    ],
  ];

  /**
   * Pages 报表（设计稿 11）All pages 各列的口径，取自 `modules/report` 的页面查询：
   * 可见时长 = 每次浏览标签页可见的平均时长（SDK 的 page_leave）；跳出 = 从这页进来且只有一个真人 pageview 的访问 ÷ 进入数；退出 = 在这页结束的访问 ÷ 浏览数。
   */
  static readonly PAGE_COLUMNS: ReadonlyArray<readonly [string, string]> = [
    ['Visitors', 'Distinct human browsers that viewed the page.'],
    ['Views', 'Human pageviews of the page.'],
    ['Visible time', 'Average time per view that the tab was actually on screen. A page left in a background tab doesn’t add up.'],
    ['Bounce', 'Visits that entered on this page and had exactly one human pageview, divided by entries.'],
    ['Exit', 'Visits that ended on this page, divided by views.'],
  ];

  /**
   * 四种判定的定义（`uvmeter-core` 的打分引擎；文案与看板 Traffic quality 一致）。
   * 只作定义：「identify / exclude bot traffic」是首页与安装指南的词（SERP 文档 §2 分工），这里不写成标题。
   */
  static readonly VERDICTS: ReadonlyArray<readonly [string, string]> = [
    ['clean', 'Looks like a person. This is the only verdict counted in your numbers.'],
    ['suspect', 'Shows some bot signals, but not enough to be sure. Not counted, shown on Traffic quality.'],
    ['bot', 'Automated traffic, such as scripts and headless browsers. Not counted, shown on Traffic quality with the reasons.'],
    ['crawler', 'A known crawler that names itself, such as a search engine. Not counted, listed by name and operator.'],
  ];

  /** 打了 UTM 的示例链接（设计稿 12 Campaigns 的说明）。utm_medium=email 会让这次访问落进 Email 渠道。 */
  static readonly UTM_LINK = 'https://example.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=dec';
}
