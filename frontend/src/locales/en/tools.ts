/**
 * 免费工具页的文案：工具目录的短名（`core/tools/tool-catalog.ts`，页脚 TOOLS 栏与面包屑读）、`/utm-builder`（`pages/ToolUtmBuilder`，
 * 设计稿 T1 `ToolUtmBuilder` / `UtmBuilderCard`，版本 `1796628523-cca9`，画板里的文案就是上线文案）及其用到的工具原子
 * （`components/ResultBox`）。渠道名（Paid / Email …）是后端的线上值，不在这里。
 *
 * 渠道规则、各场景的渠道一律以 `crates/uvmeter-core/src/classify/channel.rs` 的 `ChannelClassifier` 为准（2026-12-07 逐条核对，
 * 依据见 `pages/ToolUtmBuilder/content.ts` 各条注释）；产品改了规则，这里与生成器的说明句要一起改。
 */
export default {
  // ---- 工具目录（`ToolCatalog`）：页脚 TOOLS 栏、面包屑、WebApplication 里的短名 ----
  'tools.catalog.utmBuilder.nav': 'UTM builder',
  // 2026-12-07 T2–T4（设计稿 SiteFooter「TOOLS gains T2–T4」）：短名；短名不含主词的，`title` 补上这一页的主词
  'tools.catalog.funnelCalculator.nav': 'Funnel calculator',
  'tools.catalog.funnelCalculator.title': 'Conversion funnel calculator',
  'tools.catalog.rateCalculator.nav': 'Conversion rate calculator',
  'tools.catalog.crawlerAgents.nav': 'Crawler user agents',
  'tools.catalog.crawlerAgents.title': 'Crawler user agent list and checker',

  // ---- 工具页共用的字（2026-12-07 T2 起；`layouts/ToolLayout` 与各计算器卡，设计稿 KitV2 09 / 10）----
  // 2026-12-07 T1 `/utm-builder` 也迁到 `layouts/ToolLayout`，改读这几条；T1 原来的同名几条（`tools.utm.intro.breadcrumbLabel` / `home` /
  // `kicker`、`tools.utm.related.kicker`、`tools.utm.closing.action`）已没有代码读，同日 i18n 第 2 期中英两边一起删了
  'tools.common.breadcrumbLabel': 'Breadcrumb',
  'tools.common.home': 'Home',
  'tools.common.kicker': 'Free tool',
  'tools.common.related': 'Related',
  // 蓝色标签（KitV2 10：数字不是你自己的事实时标出来；`Tag` 会转大写）
  'tools.common.sample': 'Sample',
  'tools.common.sampleNumbers': 'Sample numbers',
  'tools.common.estimate': 'Estimate',
  // 计算器卡（T2 / T3 同一套写法）
  'tools.common.tryExample': 'Try an example:',
  'tools.common.tryExampleGroup': 'Load an example',
  'tools.common.tryNumbers': 'Try these numbers in the calculator ↑',
  'tools.common.copyResults': 'Copy results',
  'tools.common.clear': 'Clear',
  'tools.common.inBrowser': 'Free, no sign-up. Worked out in your browser.',
  // 剪贴板不可用（非安全上下文、被浏览器拒）时如实说，不假装成功；结果是图表，没有一段字可以让人自己选中，所以不说「select and copy」
  'tools.common.copyFailed': 'Couldn’t copy automatically: your browser blocked the clipboard.',
  'tools.common.closingAction': 'Start free →',

  // ---- `/utm-builder` 的 head（`ToolUtmBuilderSeo`；选词存档 `docs/seo/2026-12-07-en-home-longtail-serp.md` §2.4、§3、§4.1）----
  // 47 字符；同义词 utm link generator 放 title 后半
  'tools.utm.seo.title': 'Free UTM Builder & UTM Link Generator — {brand}',
  // 唯一的 H1
  'tools.utm.seo.h1': 'Free UTM builder that shows which channel a link lands in',
  // 150 字符
  'tools.utm.seo.description':
    'Build UTM links for email, social and ads, copy the tagged URL, and see which channel {brand} counts the visit in: Paid, Email, Social, AI or Referral.',
  // WebApplication 的 name：品牌 + 工具短名
  'tools.utm.seo.appName': '{brand} {name}',

  // ---- 首屏（设计稿 T1 `#tool`）：面包屑 · FREE TOOL · H1 · 两句直接回答（GEO：AI 摘取与精选摘要都摘这一段）----
  // 首段带同义词 UTM link generator（选词存档 §2.4）与渠道名单，`.md` 里靠这一段说清工具做什么（生成器本身不进 `.md`）
  'tools.utm.intro.lead':
    'This free UTM builder (a UTM link generator) adds <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code> to any page address and gives you the tagged link to copy. It also shows which channel {brand} will count the visit in — Paid, Email, Social, AI, Search or Referral — with the same rules as the Sources report.',

  // ---- 生成器左栏（`UtmFieldsForm`）----
  'tools.utm.form.required': '· required',
  'tools.utm.form.optional': '· optional',
  'tools.utm.form.address': 'Page address',
  'tools.utm.form.addressHint': 'The page people land on. Parameters already in it are kept.',
  // 设计稿 T1a 的原句（`UtmBuilderStore.addressError`）
  'tools.utm.form.addressFormat': 'Enter the full page address, starting with https:// — for example https://example.com/pricing.',
  'tools.utm.form.sourceHint': 'Where the link sits: newsletter, facebook, google.',
  'tools.utm.form.mediumHint': 'The kind of traffic. It decides most channels.',
  'tools.utm.form.campaignHint': 'Which push this is. Shows as a row in Sources › Campaigns.',
  'tools.utm.form.optionalTitle': 'utm_term and utm_content',
  'tools.utm.form.termHint': 'The paid keyword, for search ads.',
  'tools.utm.form.contentHint': 'Which link or ad, when one push has several.',
  // utm_medium 下面的一键填值（设计稿 `PICKS`）
  'tools.utm.form.picksLabel': 'Medium:',
  'tools.utm.form.picksGroup': 'Common mediums',
  // 设计稿 T1b：medium 不认识的琥珀色提示。标题之后紧接正文（正文以逗号开头，不加空格）
  'tools.utm.hint.title': 'Uvmeter doesn’t know the medium “{medium}”',
  'tools.utm.hint.suggest': ', so it doesn’t decide the channel. Did you mean {suggestion}?',
  'tools.utm.hint.known':
    ', so it doesn’t decide the channel. Known ones: email, social, cpc, paid_social, affiliate, organic. “referral” is fine too.',
  'tools.utm.hint.use': 'Use {suggestion}',

  // ---- 生成器右栏（`UtmBuilderCard`）----
  'tools.utm.builder.label': 'UTM builder',
  'tools.utm.builder.result': 'Your link',
  'tools.utm.builder.copy': 'Copy link',
  'tools.utm.builder.copied': 'Link copied',
  'tools.utm.builder.clear': 'Clear',
  // 设计稿写「Nothing you type leaves your browser.」（设想把 core 编成 wasm 在页面里跑）；2026-12-07 的接口契约改为调源站
  // `GET /api/tools/channel`（不落库），所以改成「Nothing you type is saved.」，不说不出浏览器
  'tools.utm.builder.note': 'Free, no sign-up. Nothing you type is saved.',
  // 结果框还不能出链接时说还差什么（设计稿 `waitText`）；`{missing}` 是逗号连起来的参数名
  'tools.utm.wait.invalid': 'Fix the page address to get your link.',
  'tools.utm.wait.empty': 'Your link appears here once the page address and the three required tags are filled in.',
  'tools.utm.wait.missing': 'Add {missing} to finish the link.',

  // ---- 「IN UVMETER THIS LANDS IN」（`ChannelResult`，设计稿 T1 右栏下半）----
  'tools.utm.result.kicker': 'In Uvmeter this lands in',
  'tools.utm.result.idle': 'Fill in utm_source or utm_medium to see the channel.',
  'tools.utm.result.checking': 'Checking the channel…',
  // 错误本身已在网址框下就地写了，这里只说渠道为什么空着
  'tools.utm.result.rejected': 'Fix the page address to see the channel.',
  'tools.utm.result.failed': 'Couldn’t check the channel just now. The link works as it is.',
  'tools.utm.result.rail': 'Channel rules, first match wins',
  'tools.utm.result.rules':
    'The rules the Sources report uses, first match wins. They read the tags and the address; a link without tags is decided by the site it was clicked on.',

  // ---- 生成器结果旁的一句「为什么」，按渠道（`ToolUtmBuilderContent.REASONS`）。接口只回渠道、不回命中哪一条（契约），所以按渠道概括，
  // 不在前端再判一遍规则（设计稿逐条说「utm_medium=email is an email medium.」，那要在前端复制一份规则）----
  'tools.utm.reason.paid': 'A paid utm_medium, or an ad click id already in the address, makes the visit Paid.',
  'tools.utm.reason.email': 'An email utm_medium, or a utm_source that contains “newsletter”, makes it Email.',
  'tools.utm.reason.social': 'A social utm_medium, or a social network as utm_source, makes it Social.',
  'tools.utm.reason.ai': 'utm_source is the value an AI assistant adds to its links, so it counts as AI.',
  'tools.utm.reason.search': 'utm_medium=organic counts as Search.',
  'tools.utm.reason.referral': 'Tagged, but neither tag is one Uvmeter files under Paid, Email, Social, AI or Search.',
  'tools.utm.reason.direct': 'No tag Uvmeter reads for the channel, so it counts as Direct.',

  // ---- 「How does Uvmeter pick the channel?」（`ChannelRulesSection`，设计稿 T1 `#channels`）----
  'tools.utm.channels.title': 'How does {brand} pick the channel?',
  'tools.utm.channels.order':
    'Each visit gets exactly one channel, from the first page of the visit. {brand} checks the rules top to bottom and stops at the first one that matches, so a link tagged <code>utm_medium=cpc</code> from a newsletter is still Paid.',
  'tools.utm.channels.case':
    'Case doesn’t matter for the channel: <code>Email</code> and <code>email</code> both count as Email. <code>fbclid</code> on its own doesn’t make a visit Paid, because Facebook adds it to links people share for free too.',
  'tools.utm.channels.colChannel': 'CHANNEL',
  'tools.utm.channels.colWhen': 'WHEN',
  // 规则表（`ToolUtmBuilderContent.RULES`），按判定顺序。Direct 那句与设计稿的出入：设计稿写「No tags and no site the click came from.」，
  // 但只带 utm_campaign（或只带 fbclid）的链接也是 Direct（`classify` 的 Referral 分支只看来源主机、source 与 medium），照规则改写
  'tools.utm.rule.paid':
    'utm_medium is cpc, ppc, paid, paid_search, paid_social, display, cpm, banner, retargeting or affiliate — or the address carries an ad click id: gclid, msclkid or ttclid.',
  'tools.utm.rule.email': 'utm_medium is email, e-mail or newsletter, or utm_source contains “newsletter”. Without tags: clicked in a webmail.',
  'tools.utm.rule.social':
    'utm_medium is social (or social_media, social-network, sm), or utm_source is a network: facebook, instagram, x, linkedin, pinterest, reddit, youtube, tiktok… Without tags: clicked on a social site.',
  'tools.utm.rule.ai': 'utm_source is the one an AI assistant adds, such as chatgpt.com or perplexity.ai. Without tags: clicked in an AI assistant.',
  'tools.utm.rule.search': 'utm_medium is organic. Without tags: clicked on a search engine.',
  'tools.utm.rule.referral': 'Any other utm_source or utm_medium, or a link on another site.',
  'tools.utm.rule.direct': 'No utm_source or utm_medium, no ad click id and no site the click came from.',

  // ---- 正文的一个投放场景（`ScenarioSection`）的固定字 ----
  'tools.utm.scenario.colParameter': 'PARAMETER',
  'tools.utm.scenario.colValue': 'VALUE',
  'tools.utm.scenario.colWhy': 'WHY',
  'tools.utm.scenario.link': 'The link',
  'tools.utm.scenario.in': 'In {brand}:',
  'tools.utm.scenario.try': 'Try these values in the builder ↑',

  // ---- 正文五个场景（`ToolUtmBuilderContent.SCENARIOS`，设计稿 SCENARIOS；H2 是选词存档 §2.4 的长尾补全）----
  // email：utm_medium=email ∈ EMAIL_MEDIUMS → Email
  'tools.utm.scenario.email.h2': 'What UTM parameters should I use for an email newsletter?',
  'tools.utm.scenario.email.lead':
    'Tag every link in the email the same way and change only utm_content from link to link. Many email apps open links without saying where the click came from, so untagged newsletter visits look like Direct.',
  'tools.utm.scenario.email.source': 'The list it went out to.',
  'tools.utm.scenario.email.medium': 'Makes it Email.',
  'tools.utm.scenario.email.campaign': 'This issue.',
  'tools.utm.scenario.email.content': 'Which link in the email.',
  'tools.utm.scenario.email.reason': 'utm_medium=email is an email medium.',
  'tools.utm.scenario.email.tip':
    'A utm_source that contains “newsletter” is enough on its own. Untagged clicks from webmail on the web (Gmail, Outlook, Yahoo, Proton) count as Email too.',
  // facebook-ads：paid_social ∈ PAID_MEDIUMS → Paid；去掉 medium 后 utm_source=facebook ∈ SOCIAL_SOURCES → Social
  'tools.utm.scenario.facebookAds.h2': 'What UTM parameters should I use for Facebook and Instagram ads?',
  'tools.utm.scenario.facebookAds.lead':
    'Put the tags in the ad’s website URL or its URL parameters field, with a paid medium. Facebook adds fbclid to every outbound link, paid or not, so Uvmeter doesn’t count fbclid alone as an ad click.',
  'tools.utm.scenario.facebookAds.source': 'Or instagram, per placement.',
  'tools.utm.scenario.facebookAds.medium': 'A paid medium: makes it Paid.',
  'tools.utm.scenario.facebookAds.campaign': 'The campaign name.',
  'tools.utm.scenario.facebookAds.content': 'Which ad, to compare them.',
  'tools.utm.scenario.facebookAds.reason': 'utm_medium=paid_social is a paid medium.',
  'tools.utm.scenario.facebookAds.tip':
    'Leave out utm_medium and the same link counts as Social, because utm_source=facebook names a social site. paid, cpc and paidsocial also make it Paid.',
  // google-ads：cpc ∈ PAID_MEDIUMS → Paid；gclid / msclkid / ttclid ∈ PAID_CLICK_IDS；Sources › Paid clicks = 报表 12.4
  'tools.utm.scenario.googleAds.h2': 'What UTM parameters should I use for Google Ads?',
  'tools.utm.scenario.googleAds.lead':
    'With auto-tagging on, Google adds gclid to every ad click, and Uvmeter already counts those visits as Paid and lists them under Sources › Paid clicks. Add UTM tags when you also want the campaign and keyword by name in Campaigns.',
  'tools.utm.scenario.googleAds.source': 'The ad network.',
  'tools.utm.scenario.googleAds.medium': 'A paid medium: makes it Paid.',
  'tools.utm.scenario.googleAds.campaign': 'The campaign name.',
  'tools.utm.scenario.googleAds.term': 'The keyword; the space becomes +.',
  'tools.utm.scenario.googleAds.reason': 'utm_medium=cpc is a paid medium; gclid alone would also make it Paid.',
  'tools.utm.scenario.googleAds.tip':
    'Microsoft Ads (msclkid) and TikTok ads (ttclid) work the same way: the click id on its own makes the visit Paid.',
  // social-post：social ∈ SOCIAL_MEDIUMS → Social；t.co、lnkd.in、linkedin.com 在 SOCIAL_HOSTS
  'tools.utm.scenario.socialPost.h2': 'What UTM parameters should I use for an X or LinkedIn post?',
  'tools.utm.scenario.socialPost.lead':
    'For posts you don’t pay for, use utm_medium=social and the network as the source. Social apps often open links in their own browser and drop where the click came from, so the tag is how the campaign shows up.',
  'tools.utm.scenario.socialPost.source': 'Or x, reddit, youtube…',
  'tools.utm.scenario.socialPost.medium': 'Makes it Social.',
  'tools.utm.scenario.socialPost.campaign': 'The push it belongs to.',
  'tools.utm.scenario.socialPost.reason': 'utm_medium=social is a social medium.',
  'tools.utm.scenario.socialPost.tip':
    'Without tags, a click that still says where it came from (t.co, lnkd.in, linkedin.com…) counts as Social; it just has no campaign.',
  // affiliate：affiliate ∈ PAID_MEDIUMS → Paid（§18 定 affiliate 仍归 Paid）；换成 referral → Referral
  'tools.utm.scenario.affiliate.h2': 'What UTM parameters should I use for a partner or affiliate link?',
  'tools.utm.scenario.affiliate.lead':
    'Give each partner their own utm_source. Use utm_medium=affiliate when you pay for the clicks or sales, so they sit with your other paid traffic; use referral for a mention you don’t pay for.',
  'tools.utm.scenario.affiliate.source': 'The partner.',
  'tools.utm.scenario.affiliate.medium': 'A paid medium: makes it Paid.',
  'tools.utm.scenario.affiliate.campaign': 'Their placement.',
  'tools.utm.scenario.affiliate.reason': 'utm_medium=affiliate is a paid medium.',
  'tools.utm.scenario.affiliate.tip':
    'With utm_medium=referral the same link counts as Referral: it’s tagged, but referral isn’t a Paid, Email, Social, AI or Search medium.',

  // ---- 「Where do I see UTM campaigns in Uvmeter?」（`WhereSection`，设计稿 T1 `#where` 的 W5）----
  'tools.utm.where.title': 'Where do I see UTM campaigns in {brand}?',
  'tools.utm.where.text':
    'In your site’s <b>Sources</b> report: <b>Channels</b> shows where each visit landed, and <b>Campaigns</b> lists your <code>utm_campaign</code>, <code>utm_source</code> and <code>utm_medium</code> values, counting human visitors only.',
  'tools.utm.where.more': 'More in <link>how to read the traffic sources report</link>.',
  'tools.utm.where.stepsLabel': 'How to see UTM campaigns in Uvmeter',
  // 三步的截图（示例站点「Sample app」，示例活动 dec-newsletter / newsletter / email 就是正文第一个场景）；
  // 各步截哪页、点什么在 `scripts/docs-shots/shot-pages/utm-builder.ts`（卡片按设计稿编号认，页签名与筛选标签从语言包取字）
  'tools.utm.where.channels.text': 'In the sidebar, under <b>ANALYTICS</b>, open <b>Sources</b>. <b>Channels</b> is at the top.',
  'tools.utm.where.channels.strip': 'Sources · Channels',
  'tools.utm.where.channels.alt':
    'The Sources report of a sample site: the Channels table with human visitors per channel, each with its share, change and human share.',
  'tools.utm.where.channels.caption':
    'Sample data. Every human visit is in exactly one row; the newsletter links tagged <code>utm_medium=email</code> are the <bc>Email</bc> row.',
  'tools.utm.where.campaigns.text': 'Scroll to <b>Campaigns</b> and switch between <b>Campaign</b>, <b>Source</b> and <b>Medium</b>.',
  'tools.utm.where.campaigns.strip': 'Sources · Campaigns',
  'tools.utm.where.campaigns.alt':
    'The Campaigns card of a sample site on the Campaign tab, listing UTM campaigns such as dec-newsletter with their human visitors.',
  'tools.utm.where.campaigns.caption':
    'Sample data: <code>dec-newsletter</code> is the campaign from the email example above. Values are listed as they arrive, so <code>Newsletter</code> and <code>newsletter</code> would be two rows.',
  'tools.utm.where.filtered.text':
    'Click a campaign to filter by it. The filter stays on as you open <b>Pages</b>, <b>Goals</b> or <b>Funnels</b>, so you see what that campaign’s visitors read and how many converted.',
  'tools.utm.where.filtered.strip': 'Sources · filtered by a campaign',
  'tools.utm.where.filtered.alt': 'The top of the Sources report with a filter chip for the campaign dec-newsletter under the title.',
  'tools.utm.where.filtered.caption': 'The chip <bc>Campaign is dec-newsletter</bc> sits under the title; ✕ removes it.',

  // ---- 本页问答（`ToolUtmBuilderContent.faq`，页面与 FAQPage 同一份；设计稿的四条 + 2026-12-08 同义词一条，与首页、定价页不重叠）----
  // 2026-12-08 第一问：同义词 utm generator · campaign url builder 各说一次、不堆进首段（设计稿 SeoCopyReview，Notes OPEN 33）
  'tools.utm.faq.names.q': 'Is a UTM builder the same as a UTM generator or campaign URL builder?',
  'tools.utm.faq.names.a':
    'Yes. They are names for the same tool: it adds utm_source, utm_medium and utm_campaign to a link so your analytics can tell where a visit came from. This one also shows which Uvmeter channel the link lands in.',
  // 渠道判定前转小写（`classify` 的 `to_ascii_lowercase`）；Campaigns 表按原样存（`PageUrl` 不改大小写）
  'tools.utm.faq.case.q': 'Are UTM parameters case-sensitive?',
  'tools.utm.faq.case.a':
    'For the channel, no: Uvmeter lowercases utm_source and utm_medium before it decides. In the Campaigns tables, yes: each value is listed as it arrives, so Facebook and facebook are two rows. Pick lowercase and keep to it.',
  'tools.utm.faq.internal.q': 'Should I put UTM tags on links between my own pages?',
  'tools.utm.faq.internal.a':
    'No. Uvmeter reads the tags on the first page of a visit, so a tagged link inside your site doesn’t change a visit that has already started — but someone who comes back later through that link starts a new visit credited to your own tag. Keep UTM tags for links on other sites, in emails and in ads.',
  // 依赖 AI 渠道（site-reports §18）与本页同版上线
  'tools.utm.faq.ai.q': 'Do I need UTM tags for ChatGPT or Perplexity?',
  'tools.utm.faq.ai.a':
    'No. Clicks on your links inside AI assistants count as AI, from the site the click came from or the utm_source the assistant adds itself (ChatGPT adds utm_source=chatgpt.com). A click that arrives with neither counts as Direct. AI crawlers that read your pages don’t run the Uvmeter script, so they never appear in your reports.',
  // 最后一句与设计稿不同：设计稿写「the ones you type here replace them」，但生成器把留空的 utm_term / utm_content 也从原地址里删掉，
  // 所以写成「replaces them with what you type here」
  'tools.utm.faq.query.q': 'What if my page address already has a ? in it?',
  'tools.utm.faq.query.a':
    'Paste it as it is. The builder keeps your parameters, adds the UTM tags after them with &, and leaves anything after # at the end. If the address already has UTM tags, the builder replaces them with what you type here.',
  'tools.utm.faq.title': 'Questions about UTM links',

  // ---- 「Related」三张卡（`ToolRelated`，卡片数据在 `pages/ToolUtmBuilder/index.tsx`）：锚文本带对方的主词，不用 `DocsCatalog` 的短名 ----
  'tools.utm.related.traffic.title': 'Read the traffic sources report',
  'tools.utm.related.traffic.text': 'Channels, UTM campaigns and how much of each source is human.',
  'tools.utm.related.install.title': 'Add the analytics script to your website',
  'tools.utm.related.install.text': 'One script tag; tagged links start showing within a minute.',
  'tools.utm.related.home.title': 'Web analytics and conversion tracking without bots',
  'tools.utm.related.home.text': 'What Uvmeter is: human-only numbers, goals, funnels and retention.',

  // ---- 收尾横幅（`ClosingBand`）；`{pageviews}` 是 `PlanCatalog.pageviewsText` 格式化好的额度 ----
  'tools.utm.closing.title': 'See which campaigns bring people, not bots',
  'tools.utm.closing.text': '{brand} counts only human visitors, by channel and campaign. Free up to {pageviews} human pageviews a month.',

  // ---- 工具结果框（`components/ResultBox`）：剪贴板不可用时提示手动复制，不假装成功 ----
  'tools.resultBox.copyFailed': 'Couldn’t copy automatically. Select the link and copy it',
};
