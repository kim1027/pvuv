import type en from '@/locales/en/common';

/**
 * 中文 common 模块（与 `@/locales/en/common` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - 判定名 Clean / Suspect / Bot / Crawler **不译**（用户 2026-12-07「流量判定名……不翻译」），只译下面那句说明；
 * - 时长写「1 分 48 秒」「5 小时 10 分」「1 天 3 小时」：中文界面不用 `m` / `h` / `d` 缩写；
 * - 中文没有单复数，复数消息只留 `other` 分支（`locales:check` 只要求有 other）。
 */
export default {
  'common.duration.minutesSeconds': '{minutes} 分 {seconds} 秒',
  'common.duration.seconds': '{seconds} 秒',
  'common.duration.hoursMinutes': '{hours} 小时 {minutes} 分',
  'common.duration.hours': '{hours} 小时',
  'common.duration.daysHours': '{days} 天 {hours} 小时',
  'common.duration.days': '{days} 天',

  'common.ago.justNow': '刚刚',
  'common.ago.minutes': '{count, plural, other {# 分钟}}前',
  'common.ago.hours': '{count, plural, other {# 小时}}前',
  'common.ago.days': '{count, plural, other {# 天}}前',
  'common.time.utc': 'UTC {time}',
  // `{month}` 按中文渲染成「12月」，后面直接接数字，整串是「12月1–31日」（与 Intl 的中文日期一样不留空格）
  'common.month.span': '{month}1–{lastDay}日',

  'common.verdict.clean': 'Clean',
  'common.verdict.clean.help': '计入上面所有数字。',
  'common.verdict.suspect': 'Suspect',
  'common.verdict.suspect.help': '触发了部分信号，但还不足以判定为 bot。',
  'common.verdict.bot': 'Bot',
  'common.verdict.bot.help': '自动化程序或数据中心流量，不要向它展示广告。',
  'common.verdict.crawler': 'Crawler',
  'common.verdict.crawler.help': '搜索引擎和其他自报身份的爬虫。',

  'common.close': '关闭',
  'common.cancel': '取消',
  'common.edit': '编辑',
  'common.tryAgain': '重试',

  'common.codeSnippet.copy': '复制',
  'common.codeSnippet.copyCode': '复制代码',
  'common.codeSnippet.copied': '已复制，粘贴到网站的 {head} 里即可',
  'common.codeSnippet.copyFailed': '无法自动复制，请选中代码后手动复制',

  'common.password.show': '显示密码',
  'common.password.hide': '隐藏密码',

  'common.loadFailed.unreachable': '服务器没有及时响应。你的数据不受影响，采集仍在正常进行。',
  'common.loadFailed.server': '服务器在统计时出错。你的数据不受影响，采集仍在正常进行。',

  'common.tile.versus': '对比 {span}',

  'common.siteNotFound.title': '找不到这个站点',
  'common.siteNotFound.body': '该站点可能已被删除，或属于其他账号。',
  'common.siteNotFound.back': '← 全部站点',

  'common.usageMeter.label': '本月已用的真人浏览量',

  'common.notFound.documentTitle': '页面不存在 — {brand}',
  'common.notFound.title': '页面不存在',
  'common.notFound.body': '地址可能输错了，或者页面已经换了地址。',
  'common.notFound.home': '首页',
  'common.notFound.sites': '我的站点',

  'common.serverUnreachable.title': '连不上服务器',
  'common.serverUnreachable.body': '控制台没有及时收到响应。请检查网络连接后重试。你的数据不受影响，采集仍在正常进行。',
  'common.serverUnreachable.otherTitle': '出了点问题',
  'common.serverUnreachable.otherBody':
    '控制台遇到了意外错误。请重试；如果问题反复出现，请刷新页面。你的数据不受影响，采集仍在正常进行。',
} satisfies Record<keyof typeof en, string>;
