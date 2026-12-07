import type en from '@/locales/en/errcode';

/**
 * 中文 errcode 模块（与 `@/locales/en/errcode` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 * 后端业务码（`errcode.ERR_…`）的中文译文是第 3 期（中文控制台）的事，英文包也还没收这些 key。
 */
export default {
  'errcode.transport': '连不上服务器，请检查网络连接后重试。',
} satisfies Record<keyof typeof en, string>;
