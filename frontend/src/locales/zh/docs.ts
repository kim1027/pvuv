import type en from '@/locales/en/docs';

/**
 * 中文 docs 模块（与 `@/locales/en/docs` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - 安装指南的 H1、首段、H2、本页目录、建站方式卡、排查五条、配置参考照设计稿中文样张 `DocsScreenZh.dc.html`（第 2 轮文案）；
 *   样张写「已标注为真人、可疑、机器人或爬虫」的地方按用户 2026-12-07 新定改成判定名原样（clean、suspect、bot、crawler）。
 * - SEO（系统设计 §4）：安装页 title 正文「如何把网站统计代码添加到网站」14 字、总览「{brand} 文档：安装、目标、漏斗与报表」；
 *   description 都在 80 字内、前 60 字讲完。英文首段的 “In Uvmeter, …” 不直译，改以 Uvmeter 或动作作主语。
 * - 控制台页名照译名表的中文写（「设置与代码」「套餐与用量」），中文控制台第 3 期照同一张表。
 */
export default {
  // ---- 文档外壳 ----
  'docs.layout.breadcrumb': '文档',
  'docs.layout.breadcrumbAria': '面包屑',
  'docs.layout.navAria': '文档',
  'docs.layout.navTitle': '文档',
  'docs.layout.onThisPage': '本页内容',
  'docs.layout.updated': '更新于 <time>{date}</time> · 阅读约需 {minutes} 分钟',
  'docs.layout.related': '相关文档',
  'docs.layout.relatedTitle': '{title} →',
  'docs.layout.soon': '即将推出',

  'docs.scriptReady':
    '统计代码带 <code>defer</code> 属性加载，所以请在点击事件的处理函数里、或页面加载完成后再调用 <code>uvmeter</code>。如果代码可能更早执行，写成 <code>window.uvmeter?.{method}(…)</code>：脚本就绪之前，<code>uvmeter</code> 还不存在。',

  'docs.howTo.sample': '示例',
  'docs.howTo.openFull': '查看大图 ↗',

  'docs.endCta.title': '想看看你自己网站的流量？',
  'docs.endCta.titleSignedIn': '粘贴一段代码，看板就有数据',
  'docs.endCta.text': '每月 {pageviews}次真人浏览以内免费，机器人的浏览从不计费。',
  'docs.endCta.start': '免费开始 →',
  'docs.endCta.signedIn': '打开我的站点 →',

  // ---- 目录：短名照样张的文档导航（总览 / 安装指南 / 目标与收入 / 漏斗 / 登录用户与留存 / 流量来源与质量）----
  'docs.catalog.hub.nav': '总览',
  'docs.catalog.hub.kicker': '文档',
  'docs.catalog.hub.blurb': 'Uvmeter 能统计什么，以及从哪里开始。',
  'docs.catalog.install.nav': '安装指南',
  'docs.catalog.install.kicker': '安装',
  'docs.catalog.install.blurb':
    '在网站上添加一段 script 标签，确认访问已经进来，再发送第一个事件。另有单页应用、排除页面、蜜罐链接、自定义域名与 Cookie 的说明。',
  'docs.catalog.clicks.nav': '按钮点击与表单',
  'docs.catalog.clicks.kicker': '事件',
  'docs.catalog.clicks.blurb': '从按钮或表单发送事件，出站链接点击自动记录，任何点击都能设为目标。',
  'docs.catalog.goals.nav': '目标与收入',
  'docs.catalog.goals.kicker': '转化',
  'docs.catalog.goals.blurb': '把页面或事件设为目标，附带收入，看哪些来源带来了完成转化的访客。机器人触发的转化单独列出。',
  'docs.catalog.funnels.nav': '漏斗',
  'docs.catalog.funnels.kicker': '转化',
  'docs.catalog.funnels.blurb': '把 2 到 8 个步骤串起来，限定在一次访问内或 7 天内完成，看访客在哪一步流失。',
  'docs.catalog.users.nav': '登录用户与留存',
  'docs.catalog.users.kicker': '用户',
  'docs.catalog.users.blurb': '登录后调用 identify()，退出后调用 reset()，再按周查看同期群，看哪些人回访。',
  'docs.catalog.traffic.nav': '流量来源与质量',
  'docs.catalog.traffic.kicker': '报表',
  'docs.catalog.traffic.blurb':
    '渠道、UTM 活动、进入页与离开页、受众、clean / suspect / bot / crawler 的占比、最近 30 分钟，以及筛选。',

  // ---- 文档总览 `/zh/docs`：title 16 字（不含后缀），description 约 50 字 ----
  'docs.hub.title': '{brand} 文档：安装、目标、漏斗与报表',
  'docs.hub.h1': '{brand} 文档',
  'docs.hub.description':
    '{brand} 使用指南：添加统计代码、追踪转化目标与收入、设置转化漏斗、追踪登录用户，并读懂流量来源与机器人报表。',
  'docs.hub.lead':
    'Uvmeter 能统计有多少真人访问你的网站、他们从哪里来、在哪里完成转化、之后会不会再回来，机器人和爬虫单独计算。先把统计代码添加到网站，再设置目标、漏斗和登录用户追踪，最后学会读懂报表。',
  'docs.hub.updated': '更新于 <time>{date}</time> · 共 {count} 篇指南',
  'docs.hub.guidesAria': '指南',
  'docs.hub.startHere': '从这里开始',
  'docs.hub.read': '阅读 →',
  'docs.hub.readAria': '阅读：{title}',

  // ---- 安装指南 `/zh/docs/install-analytics-script`：主词「网站统计代码 安装」；title 14 字，description 约 65 字 ----
  'docs.install.seo.title': '如何把网站统计代码添加到网站 — {brand}',
  'docs.install.seo.h1': '在网站上安装 {brand} 统计代码',
  'docs.install.seo.description':
    '添加一段网站统计代码，即可统计真人访客。{brand} 在边缘把每次浏览判定为 clean、suspect、bot 或 crawler，支持自定义事件、单页应用和排除页面。',
  'docs.install.lead':
    '安装 Uvmeter 只需一步：把一段 script 标签粘贴到每个页面的 {head} 里。一分钟内，第一次访问就会出现在看板上，并已判定为 clean、suspect、bot 或 crawler。',

  'docs.install.toc.paste': '放置统计代码',
  'docs.install.toc.check': '确认是否生效',
  'docs.install.toc.events': '自定义事件',
  'docs.install.toc.spa': '单页应用',
  'docs.install.toc.exclude': '排除页面',
  'docs.install.toc.honeypot': '蜜罐链接',
  'docs.install.toc.domain': '自定义域名',
  'docs.install.toc.cookies': 'Cookie',
  'docs.install.toc.reference': '配置参考',

  'docs.install.paste.title': '统计代码放在哪里？',
  'docs.install.paste.p1': '放在 {head} 里，每个需要统计的页面都要加。同一站点的所有页面用同一段代码，不同站点只有站点 ID 不同。',
  'docs.install.paste.showing': '当前显示的代码属于',
  'docs.install.paste.siteLabel': '站点',
  'docs.install.paste.noSites': '你还没有站点。先添加一个站点拿到站点 ID，下面的代码会自动填好。',
  'docs.install.paste.addSite': '添加站点',
  'docs.install.paste.codeLabel': 'HTML · 粘贴到 {head}',
  'docs.install.paste.copiedSite': '已复制 {site} 的代码',
  'docs.install.paste.copiedPlaceholder': '已复制。粘贴前请把 {placeholder} 替换为你的站点 ID',
  'docs.install.paste.replace':
    '把 <code>{placeholder}</code> 替换为站点「<bc>设置与代码</bc>」页里的 8 位 ID。<link>登录</link>后会自动填入。',
  'docs.install.paste.card.html': '普通 HTML 网站',
  'docs.install.paste.card.html.text': '粘贴到公共页头模板，或每个页面的 {head} 里。',
  'docs.install.paste.card.wordpress': 'WordPress',
  'docs.install.paste.card.wordpress.text':
    '用可以在全站页头插入代码的插件，或修改主题的 <code>header.php</code>（建议改在子主题里，主题更新时才不会被覆盖）。',
  'docs.install.paste.card.apps': 'React、Vue 等单页应用',
  'docs.install.paste.card.apps.text':
    '放到所有路由共用的 HTML 模板里（<code>index.html</code> 或根布局）。路由切换会自动计为一次浏览。',

  'docs.install.check.title': '如何确认已经生效？',
  'docs.install.check.p1': '用普通浏览器窗口打开你的网站，再打开该站点的看板，大约一分钟内就能看到这次访问。如果没有出现，请依次检查：',
  'docs.install.check.tag': '页面里确实有这段代码：在浏览器开发者工具的「网络」（Network）面板里能看到 <code>insight.js</code> 的请求。',
  'docs.install.check.domain': '页面所在的域名已加入站点「<b>设置与代码</b>」里的域名列表。其他域名上的访问一律丢弃。',
  'docs.install.check.blocker': '广告拦截或隐私类插件没有屏蔽脚本。可以换一个不装插件的浏览器窗口试试。',
  'docs.install.check.automated': '你没有在用自动化浏览器测试。这类访问会判定为 bot，不计入真人数据。',
  'docs.install.check.cap': '你的账号本月用量还没达到套餐额度的 200%。达到后，采集会暂停到下月 1 日，「<b>套餐与用量</b>」页会有提示。',

  // 2026-12-08 H2 带上「自定义事件」（设计稿 SeoCopyReview，译名表的叫法）
  'docs.install.events.title': '如何用自定义事件追踪注册、购买等操作？',
  'docs.install.events.p1':
    '调用 <code>uvmeter.track</code>，传入事件名，需要的话再带几个属性。浏览量、页面停留时长和指向其他网站的链接点击都会自动记录，不用写代码。',
  'docs.install.events.limits':
    '事件名最长 64 个字符；属性最多 20 个，每个属性的值可以是字符串、数字、true / false 或 null。事件的判定与它所在的那次访问相同。',
  'docs.install.events.clicks': '想统计按钮点击或表单提交？请看<link>如何统计按钮点击</link>。',
  'docs.install.events.goals': '想把事件算作转化并附带收入，请看<link>转化目标与收入</link>。',
  'docs.install.events.users': '想把访问和网站上的登录用户关联起来，请看<link>登录用户与留存</link>。',

  'docs.install.spa.title': '单页应用的浏览量会统计吗？',
  'docs.install.spa.p1':
    '会，默认就统计。应用不刷新页面、只改变地址时，会计为一次新的浏览，上一页的停留时长也随之结束。如果你的路由本来就会刷新页面，或者你想自己统计浏览，可以关掉这项：',

  'docs.install.exclude.title': '如何让某些页面不计入统计？',
  'docs.install.exclude.p1':
    '把这些页面的路径写进 <code>data-exclude</code>，多个用逗号分隔。<code>*</code> 匹配任意内容，这些页面不会发送任何数据。',

  'docs.install.honeypot.title': '如何用蜜罐链接排除机器人流量？',
  'docs.install.honeypot.p1':
    '不用任何设置，Uvmeter 就会识别机器人流量，不计入你的数据。蜜罐链接再加一道陷阱：一个真人看不到、也点不到的链接，点了它的只可能是脚本，这次访问就判定为 bot。',
  'docs.install.honeypot.note': '按上面的写法让它避开键盘和读屏软件，真实读者就不会误入。',

  'docs.install.domain.title': '可以从自己的域名加载统计代码吗？',
  'docs.install.domain.p1':
    '目前还没有我们推荐的方式。<code>data-api</code> 可以让访问数据经你自己的域名发送，但经过代理后，每次访问看起来都来自代理所在的网络，识别数据中心机器人的网络检查就失效了。能保留这些检查的正式方案正在规划中。',

  'docs.install.cookies.title': 'Uvmeter 使用 Cookie 吗？',
  'docs.install.cookies.p1':
    '用，只有一个。统计代码会设置一个第一方 Cookie <code>_hm_vid</code>，里面是一个随机的访客 ID，保存 13 个月，本地存储里另有一份副本；当前这次访问的信息也保存在本地存储里。这些数据不会在其他网站之间共享，也不采集指纹。是否需要征得访客同意，取决于访客所在的地区；具体存了哪些内容，见<link>隐私政策</link>。',

  'docs.install.reference.title': '配置参考',
  'docs.install.reference.option': '选项',
  'docs.install.reference.does': '说明',
  'docs.install.reference.site': '必填。站点的 8 位 ID，缺少时不会上报任何数据。',
  'docs.install.reference.spa': '单页应用内的地址变化不再计为浏览（默认会计入）。',
  'docs.install.reference.exclude': '不统计的路径，多个用逗号分隔；* 匹配任意内容。',
  'docs.install.reference.honeypot': '加在一个隐藏链接上：点击它的访问会判定为 bot。',
  'docs.install.reference.track': '记录一个自定义事件，名称最长 64 个字符。',
  'docs.install.reference.revenue': '收入目标读取的事件属性：金额写成数字，币种写成 3 个字母的代码，例如 USD。',
  'docs.install.reference.identify': '把你自己的用户 ID 关联到这位访客之后的事件上。',
  'docs.install.reference.reset': '清除用户 ID 并开始一次新的访问（退出登录时调用）。',
} satisfies Record<keyof typeof en, string>;
