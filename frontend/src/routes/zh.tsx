import { createFileRoute } from '@tanstack/react-router';
import { LocaleBundles } from '@/core/locale/locale-bundles';
import { LanguageLayout } from '@/layouts/LanguageLayout';

/**
 * 中文公开站的外壳（`/zh`，2026-12-07 i18n 第 2 期，系统设计 `docs/design/2026-12-07-i18n-zh.md` §2）：下面每个路由与英文那一组一一对应
 * （同一个页面组件，`head()` 传 `'zh'`）。只有公开页有中文地址（`PageLanguage.PUBLIC`，`routes:check` 核对一页不少）。
 *
 * **中文语言包在这里的 `head()` 里下载**（`LocaleBundles.ensure`，按需分块，不进英文访客的入口）。为什么是 `head()`：
 * TanStack 按父 → 子的顺序依次等每一层的 `head()`，而且三种情形都在渲染之前跑它——服务端渲染 / 预渲染、浏览器接管（接管时
 * loader / beforeLoad 不再跑，只跑 `head()`）、站内跳转。子页的 `head()`（标题、描述、结构化数据）与页面渲染因此都拿得到中文。
 * 这一层自己不出任何 `<head>` 内容。
 */
export const Route = createFileRoute('/zh')({
  head: () => LocaleBundles.ensure('zh').then(() => ({})),
  component: () => <LanguageLayout language="zh" />,
});
