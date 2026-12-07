/**
 * 全站共用的文案：数字与时间的写法（`core/format/number-format.ts`）、判定名（`core/stats/verdict.ts`，首页、文档、报表都用）、
 * 共享原子组件（`components/*`）里的字。
 */
export default {
  // ---- 时长（`NumberFormat.duration` / `elapsed`）：`1m 48s`、`42s`、`5h 10m`、`1d 3h` ----
  'common.duration.minutesSeconds': '{minutes}m {seconds}s',
  'common.duration.seconds': '{seconds}s',
  'common.duration.hoursMinutes': '{hours}h {minutes}m',
  'common.duration.hours': '{hours}h',
  'common.duration.daysHours': '{days}d {hours}h',
  'common.duration.days': '{days}d',

  // ---- 多久以前（`DateFormat.ago`，W4a）与 UTC 时刻（`DateFormat.clockUtc`）----
  'common.ago.justNow': 'just now',
  'common.ago.minutes': '{count, plural, one {# minute} other {# minutes}} ago',
  'common.ago.hours': '{count, plural, one {# hour} other {# hours}} ago',
  'common.ago.days': '{count, plural, one {# day} other {# days}} ago',
  // `{time}` 是 `7:41 pm` 这样的钟点
  'common.time.utc': '{time} UTC',
  // 计费月的整月（`DateFormat.billingMonth`，Plan & usage 10）：`Dec 1–31`
  'common.month.span': '{month} 1–{lastDay}',

  // ---- 判定（`VerdictMeta`）：名字与一句说明 ----
  'common.verdict.clean': 'Clean',
  'common.verdict.clean.help': 'Counted in every number above.',
  'common.verdict.suspect': 'Suspect',
  'common.verdict.suspect.help': 'Some signals fired, not enough to call it a bot.',
  'common.verdict.bot': 'Bot',
  // 原有「Keep ads away.」：2026-12-07 用户「AdSense 先不提，等我们把功能上了」，广告用途上线前不暗示（docs/product.md）
  'common.verdict.bot.help': 'Automation or datacenter traffic.',
  'common.verdict.crawler': 'Crawler',
  'common.verdict.crawler.help': 'Search engines and other self-declared crawlers.',

  // ---- 到处都有的按钮与读屏名 ----
  'common.close': 'Close',
  'common.cancel': 'Cancel',
  'common.edit': 'Edit',
  'common.tryAgain': 'Try again',

  // ---- 代码块（`components/CodeSnippet`）：复制按钮与复制后的 toast；`{head}` 传字面的 `<head>`（写进消息会被当成富文本标签）----
  'common.codeSnippet.copy': 'Copy',
  'common.codeSnippet.copyCode': 'Copy code',
  'common.codeSnippet.copied': 'Copied. Paste it into your site’s {head}',
  'common.codeSnippet.copyFailed': 'Couldn’t copy automatically. Select the code and copy it',

  // ---- 密码框右侧的眼睛按钮（`components/Field` 的 `PasswordField`，设计稿 02 / 02k / 02q）----
  'common.password.show': 'Show password',
  'common.password.hide': 'Hide password',

  // ---- 报表没加载出来（`components/LoadFailedNotice`，设计稿 EDGE）：说清是服务器的事、数据没事 ----
  'common.loadFailed.unreachable': 'The server didn’t answer in time. Your data is safe — collection keeps running.',
  'common.loadFailed.server': 'The server hit an error while counting. Your data is safe — collection keeps running.',

  // ---- 可选中的数字卡（`components/SelectableTile`）：`{span}` 是上一周期的日期范围 ----
  'common.tile.versus': 'vs {span}',

  // ---- 站点不存在（`components/SiteNotFound`）：地址里的站点 id 不在列表里 ----
  'common.siteNotFound.title': 'Site not found',
  'common.siteNotFound.body': 'It may have been deleted, or it belongs to another account.',
  'common.siteNotFound.back': '← All sites',

  // ---- 用量条（`components/UsageMeter`）给读屏的名字 ----
  'common.usageMeter.label': 'Human pageviews used this month',

  // ---- 404（`pages/NotFound` + `routes/$.tsx` 的标题）：设计稿没画这一屏，沿用登录页的版式 ----
  'common.notFound.documentTitle': 'Page not found — {brand}',
  'common.notFound.title': 'Page not found',
  'common.notFound.body': 'The address may be mistyped, or the page has moved.',
  'common.notFound.home': 'Home',
  'common.notFound.sites': 'Your sites',

  // ---- 控制台进不去（`pages/ServerUnreachable`，设计稿 EDGE STATES › Server not answering）----
  // 服务器没响应时不当成「没登录」；别的错误换一句不提服务器的话，不误导。两种各一整段，不拆碎句子
  'common.serverUnreachable.title': 'Can’t reach the server',
  'common.serverUnreachable.body':
    'The console didn’t get an answer in time. Check your connection and try again. Your data is safe — collection keeps running.',
  'common.serverUnreachable.otherTitle': 'Something went wrong',
  'common.serverUnreachable.otherBody':
    'The console hit an unexpected error. Try again; if it keeps happening, reload the page. Your data is safe — collection keeps running.',
};
