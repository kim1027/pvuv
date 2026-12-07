import type { UtmFields } from '@/core/tools/domain';
import { UtmLink } from '@/core/tools/utm-link';
import type { FaqItem } from '@/core/site/structured-data';

/** 正文的一个投放场景（设计稿 T1 的 SCENARIOS）：一节一个 H2 问法、参数表、拼好的链接、归到哪个渠道。 */
export interface UtmScenario {
  /** 节的锚点；发布后不改。 */
  readonly id: string;
  readonly h2: string;
  readonly lead: string;
  /** 参数表：参数名 · 值 · 为什么这么填。 */
  readonly rows: ReadonlyArray<readonly [string, string, string]>;
  /** 生成器的一组值：链接由 `UtmLink` 从它拼出，「Try these values」也填它，页面上的链接与生成器的结果是同一种写法。 */
  readonly values: UtmFields;
  /** 归到的渠道（写死在文案里：每条都对过 `ChannelClassifier`，见各条注释）。 */
  readonly channel: string;
  readonly reason: string;
  readonly tip: string;
}

/**
 * `/utm-builder` 的固定文案（设计稿 T1 `ToolUtmBuilder` / `UtmBuilderCard`，版本 `1796628523-cca9`，画板里的文案就是上线文案）。
 * 只放数据；排版在 `sections/*` 与 `builder/*`。
 *
 * **渠道一律以 `crates/uvmeter-core/src/classify/channel.rs` 的 `ChannelClassifier` 为准**（2026-12-07 逐条核对）：
 * 判定顺序 Paid → Email → Social → AI → Search → Referral → Direct，取第一个命中；source / medium 先转小写再比；
 * Paid = `PAID_CLICK_IDS`（gclid / msclkid / ttclid，fbclid 单独不算）或 `PAID_MEDIUMS`；Email = `EMAIL_MEDIUMS`、utm_source 含 newsletter、
 * 或来源主机在 `EMAIL_HOSTS`；Social = `SOCIAL_MEDIUMS`、utm_source 在 `SOCIAL_SOURCES`、或社交主机；AI（系统设计 site-reports §18）= 来源主机在
 * `AI_HOSTS`，或 utm_source 正好等于其中一个域名；Search = `SEARCH_MEDIUMS`（organic）或搜索主机；Referral = 其余带了 source / medium 或有来源主机的；
 * Direct = 都没有。产品改了规则，这里与生成器的说明句要一起改；生成器本身的渠道不读这里，问后端。
 */
export class ToolUtmBuilderContent {
  /** 生成器在页面上的锚点（「Try these values in the builder ↑」跳回这里）。 */
  static readonly TOOL_ID = 'tool';

  /** 一组空值的简写：各场景只写自己填的那几项。 */
  private static readonly BLANK = UtmLink.EMPTY;

  /**
   * 「How does Uvmeter pick the channel?」的规则表，也是生成器下面规则链（`ChannelRail`）的顺序。
   * 与设计稿的出入：Direct 那句设计稿写「No tags and no site the click came from.」，但只带 utm_campaign（或只带 fbclid）的链接也是 Direct
   * （`classify` 的 Referral 分支只看来源主机、source 与 medium），照规则改写，不写笼统的「No tags」。
   */
  static readonly RULES: ReadonlyArray<readonly [string, string]> = [
    [
      'Paid',
      'utm_medium is cpc, ppc, paid, paid_search, paid_social, display, cpm, banner, retargeting or affiliate — or the address carries an ad click id: gclid, msclkid or ttclid.',
    ],
    ['Email', 'utm_medium is email, e-mail or newsletter, or utm_source contains “newsletter”. Without tags: clicked in a webmail.'],
    [
      'Social',
      'utm_medium is social (or social_media, social-network, sm), or utm_source is a network: facebook, instagram, x, linkedin, pinterest, reddit, youtube, tiktok… Without tags: clicked on a social site.',
    ],
    ['AI', 'utm_source is the one an AI assistant adds, such as chatgpt.com or perplexity.ai. Without tags: clicked in an AI assistant.'],
    ['Search', 'utm_medium is organic. Without tags: clicked on a search engine.'],
    ['Referral', 'Any other utm_source or utm_medium, or a link on another site.'],
    ['Direct', 'No utm_source or utm_medium, no ad click id and no site the click came from.'],
  ];

  /** 规则链的顺序 = 规则表的顺序。 */
  static readonly CHANNEL_ORDER: readonly string[] = ToolUtmBuilderContent.RULES.map(([name]) => name);

  /**
   * 生成器结果旁的一句「为什么」。接口只回渠道、不回命中的是哪一条（契约），所以按渠道给一句概括，不在前端再判一遍规则
   * （设计稿是逐条说「utm_medium=email is an email medium.」，那要在前端复制一份规则，违背「判定只在 core 里有一份」）。
   * 后端将来多出的渠道没有这一句，只显示胶囊。
   */
  static readonly REASONS: Readonly<Record<string, string>> = {
    Paid: 'A paid utm_medium, or an ad click id already in the address, makes the visit Paid.',
    Email: 'An email utm_medium, or a utm_source that contains “newsletter”, makes it Email.',
    Social: 'A social utm_medium, or a social network as utm_source, makes it Social.',
    AI: 'utm_source is the value an AI assistant adds to its links, so it counts as AI.',
    Search: 'utm_medium=organic counts as Search.',
    Referral: 'Tagged, but neither tag is one Uvmeter files under Paid, Email, Social, AI or Search.',
    Direct: 'No tag Uvmeter reads for the channel, so it counts as Direct.',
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
      h2: 'What UTM parameters should I use for an email newsletter?',
      lead: 'Tag every link in the email the same way and change only utm_content from link to link. Many email apps open links without saying where the click came from, so untagged newsletter visits look like Direct.',
      rows: [
        ['utm_source', 'newsletter', 'The list it went out to.'],
        ['utm_medium', 'email', 'Makes it Email.'],
        ['utm_campaign', 'dec-newsletter', 'This issue.'],
        ['utm_content', 'header-link', 'Which link in the email.'],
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
      reason: 'utm_medium=email is an email medium.',
      tip: 'A utm_source that contains “newsletter” is enough on its own. Untagged clicks from webmail on the web (Gmail, Outlook, Yahoo, Proton) count as Email too.',
    },
    {
      // paid_social ∈ PAID_MEDIUMS → Paid；去掉 medium 后 utm_source=facebook ∈ SOCIAL_SOURCES → Social；paid / cpc / paidsocial 都在 PAID_MEDIUMS
      id: 'facebook-ads',
      h2: 'What UTM parameters should I use for Facebook and Instagram ads?',
      lead: 'Put the tags in the ad’s website URL or its URL parameters field, with a paid medium. Facebook adds fbclid to every outbound link, paid or not, so Uvmeter doesn’t count fbclid alone as an ad click.',
      rows: [
        ['utm_source', 'facebook', 'Or instagram, per placement.'],
        ['utm_medium', 'paid_social', 'A paid medium: makes it Paid.'],
        ['utm_campaign', 'winter-sale', 'The campaign name.'],
        ['utm_content', 'carousel-a', 'Which ad, to compare them.'],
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
      reason: 'utm_medium=paid_social is a paid medium.',
      tip: 'Leave out utm_medium and the same link counts as Social, because utm_source=facebook names a social site. paid, cpc and paidsocial also make it Paid.',
    },
    {
      // cpc ∈ PAID_MEDIUMS → Paid；gclid / msclkid / ttclid ∈ PAID_CLICK_IDS；Sources › Paid clicks = 报表 12.4（按点击 ID 分组）
      id: 'google-ads',
      h2: 'What UTM parameters should I use for Google Ads?',
      lead: 'With auto-tagging on, Google adds gclid to every ad click, and Uvmeter already counts those visits as Paid and lists them under Sources › Paid clicks. Add UTM tags when you also want the campaign and keyword by name in Campaigns.',
      rows: [
        ['utm_source', 'google', 'The ad network.'],
        ['utm_medium', 'cpc', 'A paid medium: makes it Paid.'],
        ['utm_campaign', 'winter-sale-search', 'The campaign name.'],
        ['utm_term', 'winter recipes', 'The keyword; the space becomes +.'],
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
      reason: 'utm_medium=cpc is a paid medium; gclid alone would also make it Paid.',
      tip: 'Microsoft Ads (msclkid) and TikTok ads (ttclid) work the same way: the click id on its own makes the visit Paid.',
    },
    {
      // social ∈ SOCIAL_MEDIUMS → Social；t.co、lnkd.in、linkedin.com 在 SOCIAL_HOSTS
      id: 'social-post',
      h2: 'What UTM parameters should I use for an X or LinkedIn post?',
      lead: 'For posts you don’t pay for, use utm_medium=social and the network as the source. Social apps often open links in their own browser and drop where the click came from, so the tag is how the campaign shows up.',
      rows: [
        ['utm_source', 'linkedin', 'Or x, reddit, youtube…'],
        ['utm_medium', 'social', 'Makes it Social.'],
        ['utm_campaign', 'launch-week', 'The push it belongs to.'],
      ],
      values: { ...ToolUtmBuilderContent.BLANK, url: 'https://example.com/launch', source: 'linkedin', medium: 'social', campaign: 'launch-week' },
      channel: 'Social',
      reason: 'utm_medium=social is a social medium.',
      tip: 'Without tags, a click that still says where it came from (t.co, lnkd.in, linkedin.com…) counts as Social; it just has no campaign.',
    },
    {
      // affiliate ∈ PAID_MEDIUMS → Paid（§18 定 affiliate 仍归 Paid）；换成 referral：不在任何 medium 表、cookware-weekly 不是社交 / AI 来源、不含 newsletter → Referral
      id: 'affiliate',
      h2: 'What UTM parameters should I use for a partner or affiliate link?',
      lead: 'Give each partner their own utm_source. Use utm_medium=affiliate when you pay for the clicks or sales, so they sit with your other paid traffic; use referral for a mention you don’t pay for.',
      rows: [
        ['utm_source', 'cookware-weekly', 'The partner.'],
        ['utm_medium', 'affiliate', 'A paid medium: makes it Paid.'],
        ['utm_campaign', 'holiday-gift-guide', 'Their placement.'],
      ],
      values: {
        ...ToolUtmBuilderContent.BLANK,
        url: 'https://example.com/cookbook',
        source: 'cookware-weekly',
        medium: 'affiliate',
        campaign: 'holiday-gift-guide',
      },
      channel: 'Paid',
      reason: 'utm_medium=affiliate is a paid medium.',
      tip: 'With utm_medium=referral the same link counts as Referral: it’s tagged, but referral isn’t a Paid, Email, Social, AI or Search medium.',
    },
  ];

  /**
   * 这一页自己的问答（设计稿的四条；与首页、定价页的问答不重叠，FAQPage 只标在这一页）。
   * 「What if my page address already has a ? in it?」最后一句与设计稿不同：设计稿写「the ones you type here replace them」，
   * 但生成器（照设计稿的代码）把留空的 utm_term / utm_content 也从原地址里删掉，所以写成「replaces them with what you type here」。
   * 「Are UTM parameters case-sensitive?」：渠道判定前转小写（`classify` 的 `to_ascii_lowercase`）；Campaigns 表按原样存（`PageUrl` 不改大小写）。
   * 「Do I need UTM tags for ChatGPT or Perplexity?」依赖 AI 渠道（site-reports §18）与本页同版上线。
   */
  static readonly FAQ: readonly FaqItem[] = [
    {
      question: 'Are UTM parameters case-sensitive?',
      answer:
        'For the channel, no: Uvmeter lowercases utm_source and utm_medium before it decides. In the Campaigns tables, yes: each value is listed as it arrives, so Facebook and facebook are two rows. Pick lowercase and keep to it.',
    },
    {
      question: 'Should I put UTM tags on links between my own pages?',
      answer:
        'No. Uvmeter reads the tags on the first page of a visit, so a tagged link inside your site doesn’t change a visit that has already started — but someone who comes back later through that link starts a new visit credited to your own tag. Keep UTM tags for links on other sites, in emails and in ads.',
    },
    {
      question: 'Do I need UTM tags for ChatGPT or Perplexity?',
      answer:
        'No. Clicks on your links inside AI assistants count as AI, from the site the click came from or the utm_source the assistant adds itself (ChatGPT adds utm_source=chatgpt.com). A click that arrives with neither counts as Direct. AI crawlers that read your pages don’t run the Uvmeter script, so they never appear in your reports.',
    },
    {
      question: 'What if my page address already has a ? in it?',
      answer:
        'Paste it as it is. The builder keeps your parameters, adds the UTM tags after them with &, and leaves anything after # at the end. If the address already has UTM tags, the builder replaces them with what you type here.',
    },
  ];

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
