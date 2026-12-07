import en from '@/locales/en/retention';

/**
 * 中文 retention 模块——**第 3 期翻译**（中文控制台，系统设计 `docs/design/2026-12-07-i18n-zh.md` §7）。
 * 2026-12-07 第 2 期只做公开页，这一份暂用英文原文，好让 `src/locales/zh.ts` 的 key 一条不少（照 meme 首发一种语言时的做法）。
 * 它只在控制台出现，而控制台在第 3 期之前不会切到中文（`AppLocale.APP_LANGUAGES`），公开页上不会露出这些英文。第 3 期换成逐条中文。
 */
export default en satisfies Record<keyof typeof en, string>;
