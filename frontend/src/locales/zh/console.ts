import type en from '@/locales/en/console';

/**
 * 中文 console 模块（与 `@/locales/en/console` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。2026-12-08 第 4 期 APP 批母语审校。
 *
 * - 页名、侧栏分组、顶条照译名表「控制台的页名与按钮」（公开页的文档与工具页已经按这张表引用控制台）。
 * - 侧栏分组原文是等宽大写（YOUR SITES / ANALYTICS），中文排版规则在 `:lang(zh)` 下改正文字体、不转大写（`tailwind.css`）。
 * - `{plan}` 是套餐名（Free / Starter…，不译）。
 */
export default {
  'console.guard.signIn': '登录后查看你的站点',

  'console.sitePage.overview': '概览',
  'console.sitePage.pages': '页面',
  'console.sitePage.pages.purpose': '访客看了哪些页面、从哪一页进入、在哪一页离开',
  'console.sitePage.sources': '来源',
  'console.sitePage.sources.purpose': '真人访客从哪里来：按渠道、来源网站和活动看',
  'console.sitePage.audience': '受众',
  'console.sitePage.audience.purpose': '访客在哪里、用什么设备浏览',
  'console.sitePage.quality': '流量质量',
  'console.sitePage.quality.purpose': '流量中有多少是真人，其余来自哪里、因何被识别出来',
  'console.sitePage.goals': '目标',
  'console.sitePage.goals.purpose': '哪些行为算转化、多少真人完成了转化、哪些来源带来了转化',
  'console.sitePage.goals.action': '+ 新建目标',
  'console.sitePage.funnels': '漏斗',
  'console.sitePage.funnels.purpose': '转化要经过哪几步，访客在哪一步流失',
  'console.sitePage.funnels.action': '+ 新建漏斗',
  'console.sitePage.retention': '留存',
  'console.sitePage.retention.purpose': '访客会不会再来，以及回访的人来自哪些来源',
  'console.sitePage.settings': '设置与代码',

  'console.documentTitle': '{page} — {brand}',

  'console.loading': '正在加载控制台',
  'console.sitesLoadFailed': '站点列表加载失败',

  'console.crumb.label': '面包屑导航',
  'console.crumb.allSites': '全部站点',
  'console.crumb.account': '账号',
  'console.crumb.billing': '套餐与用量',
  'console.signOut': '退出登录',
  'console.signedOut': '已退出登录',
  // 设计稿 W0 账号菜单的中文（TopStripV2 的 COPY.zh）
  'console.language.label': '语言',
  'console.language.note': '语言保存在账号中，换设备登录也会沿用。',

  'console.sidebar.newSite': '新建站点',
  'console.sidebar.navLabel': '控制台',
  'console.sidebar.yourSites': '我的站点',
  'console.sidebar.noSites': '还没有站点',
  'console.sidebar.analytics': '分析',
  'console.sidebar.conversions': '转化',
  'console.sidebar.installGuide': '安装指南',
  'console.sidebar.contactSupport': '联系客服',
  'console.sidebar.sitesNavLabel': '我的站点',
  'console.sidebar.findSite': '查找站点',
  'console.sidebar.findClear': '清除查找',
  'console.sidebar.findNoMatch': '没有匹配「{query}」的站点',
  'console.sidebar.findReset': '清除',

  'console.plan.beta': '内测',
  'console.plan.betaUsed': '本月 {used} 次真人浏览',
  'console.plan.betaEnds': '内测 {date}结束，之后转为 Free',
  'console.plan.betaNoLimits': '内测期间不限量',
  'console.plan.name': '{plan} 套餐',
  'console.plan.meterLabel': '本月真人浏览量',
  'console.plan.betaNoLimitsShort': '不限量',
  'console.plan.betaEndsShort': '{date}结束',

  'console.betaStrip.text': '<blue>免费内测将于 {date}结束。</blue>之后{after}。',
  'console.betaStrip.link': '有哪些变化 →',
  'console.betaStrip.hide': '隐藏这条通知',

  'console.newSite.formKicker': '新建站点 · 第 1 步（共 2 步）',
  'console.newSite.formTitle': '添加站点',
  'console.newSite.edgeTitle': '站点未能发布到边缘节点',
  'console.newSite.edgeBody': '本次没有保存任何内容，直接重试即可。如果一直失败，请检查服务器的 Cloudflare 设置。',
  'console.newSite.otherTitle': '添加站点失败',
  'console.newSite.otherBody': '{message} 本次没有保存任何内容。',
  'console.newSite.namePlaceholder': 'Recipe Corner',
  'console.newSite.domainsPlaceholder': 'recipes.example',
  'console.newSite.domainsHint': '每行一个，自动包含子域名：填 example.com 也会统计 www.example.com。',
  'console.newSite.adding': '正在添加…',
  'console.newSite.add': '添加站点 →',
  'console.newSite.createdKicker': '站点已添加 · 第 2 步（共 2 步）',
  'console.newSite.createdTitle': '把这段代码粘贴到每个页面',
  'console.newSite.createdBody': '放在 <mono>{head}</mono> 里，一分钟内看板上就会出现第一批访问。',
  'console.newSite.openDashboard': '打开看板 →',
} satisfies Record<keyof typeof en, string>;
