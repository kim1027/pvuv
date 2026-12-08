import type { MessageDescriptor } from 'react-intl';
import type { DocsTocItem } from '@/core/docs/domain';

/**
 * 「来源与质量报表」文档页的固定文案数据（2026-12-07）。只放数据：目录、表格行、示例链接；排版在 `sections/*`。
 * 每条事实的出处写在各常量上，产品改了这里要跟着改。
 */
export class DocsTrafficContent {
  /** 各节的锚点：目录与 `<DocSection id>` 共用这一份；发布后不改（已收录或被外链的 `#…` 不能落空）。 */
  static readonly CHANNELS_ID = 'channels';
  /** 2026-12-08 新的两节（设计稿 `SeoCopyReview`）：AI 助手带来的访问、出站链接点击，各接在相关的一节后面。 */
  static readonly AI_ID = 'ai';
  static readonly CAMPAIGNS_ID = 'campaigns';
  static readonly PAGES_ID = 'pages';
  static readonly OUTBOUND_ID = 'outbound';
  static readonly AUDIENCE_ID = 'audience';
  static readonly VERDICTS_ID = 'verdicts';
  static readonly LIVE_ID = 'live';
  static readonly FILTERS_ID = 'filters';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、同顺序。 */
  static readonly TOC: readonly DocsTocItem[] = [
    { id: DocsTrafficContent.CHANNELS_ID, label: { id: 'docs.traffic.toc.channels' } },
    { id: DocsTrafficContent.AI_ID, label: { id: 'docs.traffic.toc.ai' } },
    { id: DocsTrafficContent.CAMPAIGNS_ID, label: { id: 'docs.traffic.toc.campaigns' } },
    { id: DocsTrafficContent.PAGES_ID, label: { id: 'docs.traffic.toc.pages' } },
    { id: DocsTrafficContent.OUTBOUND_ID, label: { id: 'docs.traffic.toc.outbound' } },
    { id: DocsTrafficContent.AUDIENCE_ID, label: { id: 'docs.traffic.toc.audience' } },
    { id: DocsTrafficContent.VERDICTS_ID, label: { id: 'docs.traffic.toc.verdicts' } },
    { id: DocsTrafficContent.LIVE_ID, label: { id: 'docs.traffic.toc.live' } },
    { id: DocsTrafficContent.FILTERS_ID, label: { id: 'docs.traffic.toc.filters' } },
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
   * 渠道名与规则说明都在语言包 `docs.traffic.channel.*`（措辞的出处见那边）。
   */
  static readonly CHANNELS: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.traffic.channel.paid' }, { id: 'docs.traffic.channel.paid.rule' }],
    [{ id: 'docs.traffic.channel.email' }, { id: 'docs.traffic.channel.email.rule' }],
    [{ id: 'docs.traffic.channel.social' }, { id: 'docs.traffic.channel.social.rule' }],
    [{ id: 'docs.traffic.channel.ai' }, { id: 'docs.traffic.channel.ai.rule' }],
    [{ id: 'docs.traffic.channel.search' }, { id: 'docs.traffic.channel.search.rule' }],
    [{ id: 'docs.traffic.channel.referral' }, { id: 'docs.traffic.channel.referral.rule' }],
    [{ id: 'docs.traffic.channel.direct' }, { id: 'docs.traffic.channel.direct.rule' }],
  ];

  /**
   * Pages 报表（设计稿 11）All pages 各列的口径，取自 `modules/report` 的页面查询：
   * 可见时长 = 每次浏览标签页可见的平均时长（SDK 的 page_leave）；跳出 = 从这页进来且只有一个真人 pageview 的访问 ÷ 进入数；退出 = 在这页结束的访问 ÷ 浏览数。
   */
  static readonly PAGE_COLUMNS: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.traffic.pages.col.visitors' }, { id: 'docs.traffic.pages.col.visitors.text' }],
    [{ id: 'docs.traffic.pages.col.views' }, { id: 'docs.traffic.pages.col.views.text' }],
    [{ id: 'docs.traffic.pages.col.visible' }, { id: 'docs.traffic.pages.col.visible.text' }],
    [{ id: 'docs.traffic.pages.col.bounce' }, { id: 'docs.traffic.pages.col.bounce.text' }],
    [{ id: 'docs.traffic.pages.col.exit' }, { id: 'docs.traffic.pages.col.exit.text' }],
  ];

  /**
   * 四种判定的定义（`uvmeter-core` 的打分引擎；文案与看板 Traffic quality 一致）。
   * 只作定义：「identify / exclude bot traffic」是首页与安装指南的词（SERP 文档 §2 分工），这里不写成标题。
   */
  static readonly VERDICTS: ReadonlyArray<readonly [string, MessageDescriptor]> = [
    // 第一列是判定的取值本身（数据值，与正文里的 clean / suspect / bot / crawler 同一个词），不进语言包；说明在 `docs.traffic.verdict.*`
    ['clean', { id: 'docs.traffic.verdict.clean' }],
    ['suspect', { id: 'docs.traffic.verdict.suspect' }],
    ['bot', { id: 'docs.traffic.verdict.bot' }],
    ['crawler', { id: 'docs.traffic.verdict.crawler' }],
  ];

  /** 打了 UTM 的示例链接（设计稿 12 Campaigns 的说明）。utm_medium=email 会让这次访问落进 Email 渠道。 */
  static readonly UTM_LINK = 'https://example.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=dec';
}
