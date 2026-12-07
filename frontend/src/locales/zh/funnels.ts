import en from '@/locales/en/funnels';

/**
 * 中文 funnels 模块——**第 3 期翻译**（中文控制台，系统设计 `docs/design/2026-12-07-i18n-zh.md` §7）。
 * 2026-12-07 第 2 期只做公开页，这一份暂用英文原文，好让 `src/locales/zh.ts` 的 key 一条不少（照 meme 首发一种语言时的做法）。
 * 控制台在第 3 期之前不会切到中文（`AppLocale.APP_LANGUAGES`）。第 3 期换成逐条中文。
 *
 * **例外，已译**：`funnels.within.visit` / `funnels.within.7d` 也出现在公开的漏斗计算器页（`ToolFunnelCalculator` 的场景卡，
 * 「同一个界面名字全站一种写法」），公开页不能露英文，所以先译这两条（译名表「控制台的页名与按钮」：一次访问内 / 7 天内）。
 */
export default {
  ...en,
  'funnels.within.visit': '一次访问内',
  'funnels.within.7d': '7 天内',
} satisfies Record<keyof typeof en, string>;
