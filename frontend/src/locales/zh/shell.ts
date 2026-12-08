import type en from '@/locales/en/shell';

/**
 * 中文 shell 模块（与 `@/locales/en/shell` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * 页脚的字照设计稿 W1 `SiteFooter` 的 zh 文案（栏目名「产品 / 文档 / 工具 / 法律信息 / 联系我们」、一句话 tagline）。
 * tagline 照英文现行那句译（含「转化追踪」，2026-12-07 W1 母语审校）：第一版沿用设计稿 zh 只讲「只算真人」的旧句，漏了英文同日补上的转化追踪，
 * 也和中文首页主词「网站流量统计 + 自定义转化分析」对不上。
 */
export default {
  'shell.header.navLabel': '主导航',
  'shell.header.homeLabel': '{brand} 首页',
  'shell.header.product': '产品',
  'shell.header.docs': '文档',
  'shell.header.pricing': '价格',
  'shell.header.getStarted': '开始使用 →',
  'shell.entry.signIn': '登录',
  'shell.entry.openConsole': '进入控制台',

  'shell.footer.tagline': '只算真人的网站流量统计与转化追踪。机器人和爬虫单独列出，不混进你的数据。',
  'shell.footer.product': '产品',
  'shell.footer.home': '首页',
  'shell.footer.pricing': '价格',
  'shell.footer.docs': '文档',
  'shell.footer.allDocs': '全部文档',
  'shell.footer.tools': '工具',
  'shell.footer.legal': '法律信息',
  'shell.footer.terms': '服务条款',
  'shell.footer.privacy': '隐私政策',
  'shell.footer.contact': '联系我们',
  'shell.footer.language': '语言',

  // 分享卡（设计稿 W6 中文那张，`public/og/zh/default.png`）：逐字照稿。标题里的 `\n` 是稿上的换行（「与转化分析」另起一行），
  // 出图时按 `white-space: pre-line` 落成折行；alt 不带它。
  'shell.ogImageAlt': '{brand}：只算真人的网站流量统计与转化分析。',
  'shell.ogCard.title': '<em>只算真人</em>的网站流量统计\n与转化分析',
  'shell.ogCard.lead': '每次浏览都先过机器人检查。目标、收入、漏斗和留存，只统计真人访客。',

  'shell.theme.button': '主题：{choice}',
  'shell.theme.legend': '主题',
  'shell.theme.system': '跟随系统',
  'shell.theme.light': '浅色',
  'shell.theme.dark': '深色',
  'shell.theme.systemNow': '跟随设备设置，当前为{mode, select, light {浅色} other {深色}}。',
} satisfies Record<keyof typeof en, string>;
