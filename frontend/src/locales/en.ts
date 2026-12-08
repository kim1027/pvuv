import auth from '@/locales/en/auth';
import billing from '@/locales/en/billing';
import common from '@/locales/en/common';
import consoleShell from '@/locales/en/console';
import docs from '@/locales/en/docs';
import docsClicks from '@/locales/en/docs-clicks';
import docsFunnels from '@/locales/en/docs-funnels';
import docsGoals from '@/locales/en/docs-goals';
import docsTraffic from '@/locales/en/docs-traffic';
import docsUsers from '@/locales/en/docs-users';
import errcode from '@/locales/en/errcode';
import funnels from '@/locales/en/funnels';
import goals from '@/locales/en/goals';
import home from '@/locales/en/home';
import legal from '@/locales/en/legal';
import plans from '@/locales/en/plans';
import pricing from '@/locales/en/pricing';
import report from '@/locales/en/report';
import retention from '@/locales/en/retention';
import shell from '@/locales/en/shell';
import sites from '@/locales/en/sites';
import tools from '@/locales/en/tools';
import toolsCrawlers from '@/locales/en/tools-crawlers';
import toolsFunnel from '@/locales/en/tools-funnel';
import toolsRate from '@/locales/en/tools-rate';

/**
 * 英文语言包（内置；英文是**唯一的原文**，系统设计 `docs/design/2026-12-07-i18n-zh.md` §1）。按模块拆文件（`src/locales/en/<模块>.ts`），
 * 这里合成一张表。2026-12-07 i18n 第 1 期把全站写死在组件里的英文抽进来，英文公开产物与控制台逐字不变。
 *
 * ## 怎么加文案
 *
 * - key 写成 `<模块>.<页面或块>.<名字>`（`home.hero.title`），模块就是文件名的第一段（`docs-goals.ts` 的 key 是 `docs.goals.*`）；
 * - 组件里 `useIntl().formatMessage({ id })` 或 `<FormattedMessage id … />`；React 之外 `AppLocale.intl().formatMessage`；
 * - 复数、数字、日期走 ICU（`{count, plural, one {# step} other {# steps}}`），不在代码里拼 `s`；
 * - 句子里带链接 / 加粗 / 代码的用富文本标签（`<link>…</link>`、`<code>…</code>`），**不拆碎句子**（译文的语序与英文不同）；
 *   全站通用的标签（`code`、`strong`、`ui`…）在 `components/RichText`，其余在调用处给；
 * - 产品事实里的数字（价格、额度、站点数）不写死在文案里，用占位参数从唯一出处传进来（`PlanCatalog`）；原来代码里拼 `SiteConfig.NAME`
 *   的地方写 `{brand}`，原来就写着「Uvmeter」的照写（品牌名不译）。
 *
 * 门禁：`bun run locales:check`（在 `bun run lint` 里）查值不为空、没有汉字、花括号与标签配平、代码里写死的 key 都存在；
 * ast-grep `no-hardcoded-jsx-text` 拦组件里写死的英文。
 */
export default {
  ...common,
  ...errcode,
  ...shell,
  ...consoleShell,
  ...auth,
  ...home,
  ...plans,
  ...pricing,
  ...billing,
  ...docs,
  ...docsClicks,
  ...docsGoals,
  ...docsFunnels,
  ...docsUsers,
  ...docsTraffic,
  ...tools,
  ...toolsCrawlers,
  ...toolsFunnel,
  ...toolsRate,
  ...legal,
  ...sites,
  ...report,
  ...goals,
  ...funnels,
  ...retention,
};
