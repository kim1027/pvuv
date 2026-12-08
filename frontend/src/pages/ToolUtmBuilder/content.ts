import type { IntlShape, MessageDescriptor } from 'react-intl';
import type { FaqItem } from '@/core/site/structured-data';
import type { ToolQuestion, UtmFields } from '@/core/tools/domain';
import { ToolQuestions } from '@/core/tools/tool-questions';
import { UtmLink } from '@/core/tools/utm-link';

/** 正文的一个投放场景（设计稿 T1 的 SCENARIOS）：一节一个 H2 问法、参数表、拼好的链接、归到哪个渠道。 */
export interface UtmScenario {
  /** 节的锚点；发布后不改。 */
  readonly id: string;
  readonly h2: MessageDescriptor;
  readonly lead: MessageDescriptor;
  /** 参数表：参数名 · 值（两者是要进链接的代码值，不译）· 为什么这么填。 */
  readonly rows: ReadonlyArray<readonly [string, string, MessageDescriptor]>;
  /** 生成器的一组值：链接由 `UtmLink` 从它拼出，「Try these values」也填它，页面上的链接与生成器的结果是同一种写法。 */
  readonly values: UtmFields;
  /** 归到的渠道（后端的线上值，原样显示；写死在这里：每条都对过 `ChannelClassifier`，见各条注释）。 */
  readonly channel: string;
  readonly reason: MessageDescriptor;
  readonly tip: MessageDescriptor;
}

/**
 * `/utm-builder` 的固定内容（设计稿 T1 `ToolUtmBuilder` / `UtmBuilderCard`，版本 `1796628523-cca9`，画板里的文案就是上线文案）。
 * 只放数据；排版在 `sections/*` 与 `builder/*`。字在语言包 `tools.utm.*`（2026-12-07 i18n 第 1 期），这里只留结构、渠道名与示例值
 * （渠道名是后端的线上值，参数名与示例值是要原样进链接的代码值，都不译）。
 *
 * **渠道一律以 `crates/uvmeter-core/src/classify/channel.rs` 的 `ChannelClassifier` 为准**（2026-12-07 逐条核对）：
 * 判定顺序 Paid → Email → Social → AI → Search → Referral → Direct，取第一个命中；source / medium 先转小写再比；
 * Paid = `PAID_CLICK_IDS`（gclid / msclkid / ttclid，fbclid 单独不算）或 `PAID_MEDIUMS`；Email = `EMAIL_MEDIUMS`、utm_source 含 newsletter、
 * 或来源主机在 `EMAIL_HOSTS`；Social = `SOCIAL_MEDIUMS`、utm_source 在 `SOCIAL_SOURCES`、或社交主机；AI（系统设计 site-reports §18）= 来源主机在
 * `AI_HOSTS`，或 utm_source 正好等于其中一个域名；Search = `SEARCH_MEDIUMS`（organic）或搜索主机；Referral = 其余带了 source / medium 或有来源主机的；
 * Direct = 都没有。产品改了规则，语言包里的规则表与生成器的说明句要一起改；生成器本身的渠道不读这里，问后端。
 */
export class ToolUtmBuilderContent {
  /** 生成器在页面上的锚点（「Try these values in the builder ↑」跳回这里）。 */
  static readonly TOOL_ID = 'tool';

  /** 一组空值的简写：各场景只写自己填的那几项。 */
  private static readonly BLANK = UtmLink.EMPTY;

  /**
   * 「How does Uvmeter pick the channel?」的规则表（渠道名 · 什么时候算它），也是生成器下面规则链（`ChannelRail`）的顺序。
   * Direct 那句与设计稿的出入见语言包 `tools.utm.rule.*` 上方的注释。
   */
  static readonly RULES: ReadonlyArray<readonly [string, MessageDescriptor]> = [
    ['Paid', { id: 'tools.utm.rule.paid' }],
    ['Email', { id: 'tools.utm.rule.email' }],
    ['Social', { id: 'tools.utm.rule.social' }],
    ['AI', { id: 'tools.utm.rule.ai' }],
    ['Search', { id: 'tools.utm.rule.search' }],
    ['Referral', { id: 'tools.utm.rule.referral' }],
    ['Direct', { id: 'tools.utm.rule.direct' }],
  ];

  /** 规则链的顺序 = 规则表的顺序。 */
  static readonly CHANNEL_ORDER: readonly string[] = ToolUtmBuilderContent.RULES.map(([name]) => name);

  /**
   * 生成器结果旁的一句「为什么」，按渠道（为什么不逐条说见语言包 `tools.utm.reason.*` 上方的注释）。
   * 后端将来多出的渠道没有这一句，只显示胶囊。
   */
  static readonly REASONS: Readonly<Record<string, MessageDescriptor>> = {
    Paid: { id: 'tools.utm.reason.paid' },
    Email: { id: 'tools.utm.reason.email' },
    Social: { id: 'tools.utm.reason.social' },
    AI: { id: 'tools.utm.reason.ai' },
    Search: { id: 'tools.utm.reason.search' },
    Referral: { id: 'tools.utm.reason.referral' },
    Direct: { id: 'tools.utm.reason.direct' },
  };

  /**
   * utm_medium 下面的一键填值（设计稿 `PICKS`）。`referral` 是有意放的：它落 Referral，正是填它的人想要的；
   * core 的 `medium_known` 也把它当认识的（2026-12-07 主会话补进 core，联调实测 `utm_medium=referral` → Referral、medium_known true），不会出「doesn’t know」提示。
   */
  static readonly MEDIUM_PICKS: readonly string[] = ['email', 'social', 'cpc', 'paid_social', 'affiliate', 'referral'];

  /**
   * 正文五个场景（设计稿 SCENARIOS，选词：`docs/seo/2026-12-07-en-home-longtail-serp.md` §2.4 的补全「utm parameters for email / facebook ads /
   * google ads / linkedin」）。示例地址用 example.com（保留给示例的域名）。各条的渠道核对见每条的注释。
   */
  static readonly SCENARIOS: readonly UtmScenario[] = [
    {
      // utm_medium=email ∈ EMAIL_MEDIUMS → Email（前面的 Paid 不命中）；webmail 主机在 EMAIL_HOSTS（mail.google.com、outlook.*、mail.yahoo.com、mail.proton.me）
      id: 'email',
      h2: { id: 'tools.utm.scenario.email.h2' },
      lead: { id: 'tools.utm.scenario.email.lead' },
      rows: [
        ['utm_source', 'newsletter', { id: 'tools.utm.scenario.email.source' }],
        ['utm_medium', 'email', { id: 'tools.utm.scenario.email.medium' }],
        ['utm_campaign', 'dec-newsletter', { id: 'tools.utm.scenario.email.campaign' }],
        ['utm_content', 'header-link', { id: 'tools.utm.scenario.email.content' }],
      ],
      values: {
        ...ToolUtmBuilderContent.BLANK,
        url: 'https://example.com/blog/winter-recipes',
        source: 'newsletter',
        medium: 'email',
        campaign: 'dec-newsletter',
        content: 'header-link',
      },
      channel: 'Email',
      reason: { id: 'tools.utm.scenario.email.reason' },
      tip: { id: 'tools.utm.scenario.email.tip' },
    },
    {
      // paid_social ∈ PAID_MEDIUMS → Paid；去掉 medium 后 utm_source=facebook ∈ SOCIAL_SOURCES → Social；paid / cpc / paidsocial 都在 PAID_MEDIUMS
      id: 'facebook-ads',
      h2: { id: 'tools.utm.scenario.facebookAds.h2' },
      lead: { id: 'tools.utm.scenario.facebookAds.lead' },
      rows: [
        ['utm_source', 'facebook', { id: 'tools.utm.scenario.facebookAds.source' }],
        ['utm_medium', 'paid_social', { id: 'tools.utm.scenario.facebookAds.medium' }],
        ['utm_campaign', 'winter-sale', { id: 'tools.utm.scenario.facebookAds.campaign' }],
        ['utm_content', 'carousel-a', { id: 'tools.utm.scenario.facebookAds.content' }],
      ],
      values: {
        ...ToolUtmBuilderContent.BLANK,
        url: 'https://example.com/shop/winter-sale',
        source: 'facebook',
        medium: 'paid_social',
        campaign: 'winter-sale',
        content: 'carousel-a',
      },
      channel: 'Paid',
      reason: { id: 'tools.utm.scenario.facebookAds.reason' },
      tip: { id: 'tools.utm.scenario.facebookAds.tip' },
    },
    {
      // cpc ∈ PAID_MEDIUMS → Paid；gclid / msclkid / ttclid ∈ PAID_CLICK_IDS；Sources › Paid clicks = 报表 12.4（按点击 ID 分组）
      id: 'google-ads',
      h2: { id: 'tools.utm.scenario.googleAds.h2' },
      lead: { id: 'tools.utm.scenario.googleAds.lead' },
      rows: [
        ['utm_source', 'google', { id: 'tools.utm.scenario.googleAds.source' }],
        ['utm_medium', 'cpc', { id: 'tools.utm.scenario.googleAds.medium' }],
        ['utm_campaign', 'winter-sale-search', { id: 'tools.utm.scenario.googleAds.campaign' }],
        ['utm_term', 'winter recipes', { id: 'tools.utm.scenario.googleAds.term' }],
      ],
      values: {
        ...ToolUtmBuilderContent.BLANK,
        url: 'https://example.com/shop/winter-sale',
        source: 'google',
        medium: 'cpc',
        campaign: 'winter-sale-search',
        term: 'winter recipes',
      },
      channel: 'Paid',
      reason: { id: 'tools.utm.scenario.googleAds.reason' },
      tip: { id: 'tools.utm.scenario.googleAds.tip' },
    },
    {
      // social ∈ SOCIAL_MEDIUMS → Social；t.co、lnkd.in、linkedin.com 在 SOCIAL_HOSTS
      id: 'social-post',
      h2: { id: 'tools.utm.scenario.socialPost.h2' },
      lead: { id: 'tools.utm.scenario.socialPost.lead' },
      rows: [
        ['utm_source', 'linkedin', { id: 'tools.utm.scenario.socialPost.source' }],
        ['utm_medium', 'social', { id: 'tools.utm.scenario.socialPost.medium' }],
        ['utm_campaign', 'launch-week', { id: 'tools.utm.scenario.socialPost.campaign' }],
      ],
      values: { ...ToolUtmBuilderContent.BLANK, url: 'https://example.com/launch', source: 'linkedin', medium: 'social', campaign: 'launch-week' },
      channel: 'Social',
      reason: { id: 'tools.utm.scenario.socialPost.reason' },
      tip: { id: 'tools.utm.scenario.socialPost.tip' },
    },
    {
      // affiliate ∈ PAID_MEDIUMS → Paid（§18 定 affiliate 仍归 Paid）；换成 referral：不在任何 medium 表、cookware-weekly 不是社交 / AI 来源、不含 newsletter → Referral
      id: 'affiliate',
      h2: { id: 'tools.utm.scenario.affiliate.h2' },
      lead: { id: 'tools.utm.scenario.affiliate.lead' },
      rows: [
        ['utm_source', 'cookware-weekly', { id: 'tools.utm.scenario.affiliate.source' }],
        ['utm_medium', 'affiliate', { id: 'tools.utm.scenario.affiliate.medium' }],
        ['utm_campaign', 'holiday-gift-guide', { id: 'tools.utm.scenario.affiliate.campaign' }],
      ],
      values: {
        ...ToolUtmBuilderContent.BLANK,
        url: 'https://example.com/cookbook',
        source: 'cookware-weekly',
        medium: 'affiliate',
        campaign: 'holiday-gift-guide',
      },
      channel: 'Paid',
      reason: { id: 'tools.utm.scenario.affiliate.reason' },
      tip: { id: 'tools.utm.scenario.affiliate.tip' },
    },
  ];

  /**
   * 本页问答的语言包 key（问 · 答），顺序即页面顺序。出处与偏离设计稿的地方见语言包 `tools.utm.faq.*` 上方的注释。
   * 2026-12-08 第一问换成同义词那一问（UTM generator / campaign URL builder，设计稿 SeoCopyReview），原来四问顺延。
   */
  private static readonly FAQ: readonly ToolQuestion[] = [
    { question: { id: 'tools.utm.faq.names.q' }, answer: { id: 'tools.utm.faq.names.a' } },
    { question: { id: 'tools.utm.faq.case.q' }, answer: { id: 'tools.utm.faq.case.a' } },
    { question: { id: 'tools.utm.faq.internal.q' }, answer: { id: 'tools.utm.faq.internal.a' } },
    { question: { id: 'tools.utm.faq.ai.q' }, answer: { id: 'tools.utm.faq.ai.a' } },
    { question: { id: 'tools.utm.faq.query.q' }, answer: { id: 'tools.utm.faq.query.a' } },
  ];

  /**
   * 这一页自己的问答（与首页、定价页的问答不重叠，FAQPage 只标在这一页）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage`，两处同一份。
   * @param intl 这一页的 react-intl 实例
   */
  static faq(intl: IntlShape): FaqItem[] {
    return ToolQuestions.of(intl, ToolUtmBuilderContent.FAQ);
  }

  /**
   * 场景里拼好的链接（与生成器同一个 `UtmLink`）。各场景的值都齐全，拼不出来说明这里写错了，直接抛，构建（预渲染）就会失败。
   * @param scenario 正文的一个场景
   */
  static linkOf(scenario: UtmScenario): string {
    const href = new UtmLink(scenario.values).href;
    if (!href) throw new Error(`utm-builder scenario "${scenario.id}" does not make a complete link`);
    return href;
  }
}
