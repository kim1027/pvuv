import type { LocaleMessages } from '@/core/locale/domain';
import auth from '@/locales/zh/auth';
import billing from '@/locales/zh/billing';
import common from '@/locales/zh/common';
import consoleShell from '@/locales/zh/console';
import docs from '@/locales/zh/docs';
import docsClicks from '@/locales/zh/docs-clicks';
import docsFunnels from '@/locales/zh/docs-funnels';
import docsGoals from '@/locales/zh/docs-goals';
import docsTraffic from '@/locales/zh/docs-traffic';
import docsUsers from '@/locales/zh/docs-users';
import errcode from '@/locales/zh/errcode';
import funnels from '@/locales/zh/funnels';
import goals from '@/locales/zh/goals';
import home from '@/locales/zh/home';
import legal from '@/locales/zh/legal';
import plans from '@/locales/zh/plans';
import pricing from '@/locales/zh/pricing';
import report from '@/locales/zh/report';
import retention from '@/locales/zh/retention';
import shell from '@/locales/zh/shell';
import sites from '@/locales/zh/sites';
import tools from '@/locales/zh/tools';
import toolsCrawlers from '@/locales/zh/tools-crawlers';
import toolsFunnel from '@/locales/zh/tools-funnel';
import toolsRate from '@/locales/zh/tools-rate';

/**
 * 简体中文语言包（2026-12-07 i18n 第 2 期，系统设计 `docs/design/2026-12-07-i18n-zh.md`）。模块与 `src/locales/en.ts` 一一对应，
 * 每个模块 `satisfies Record<keyof typeof en, string>`（少一条 typecheck 就报错），这里合成一张表；`LocaleBundles` 按需下载这个分块
 * （命名导出 `messages`，与 `LazyLocaleBundle` 对上）。
 *
 * - 第 2 期译完了公开页用到的模块（外壳、首页、价格、文档、工具页、条款隐私、共用字与套餐）；控制台模块（auth、billing、console、
 *   sites、report、goals、funnels、retention）暂用英文原文、文件头标「第 3 期翻译」，控制台在那之前不切中文（`AppLocale.APP_LANGUAGES`）。
 * - 写法与用词：译名表 `docs/l10n/zh-glossary.md`（只追加）；母语审校清单在系统设计 §6。英文是唯一原文，有出入以英文为准。
 * - 门禁：`bun run locales:check` 核对每条的占位参数、select 分支、富文本标签与英文一致。
 */
export const messages: LocaleMessages = {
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
