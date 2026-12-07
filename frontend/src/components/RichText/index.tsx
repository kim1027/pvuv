import type React from 'react';
import { UiName } from '@/components/HowToSteps';

/** react-intl 富文本标签的渲染函数：拿到标签里的那段（已格式化的）内容，返回要画的节点。 */
type RichTag = (chunks: React.ReactNode[]) => React.ReactNode;

/**
 * 全站通用的富文本标签（根路由 `IntlProvider` 的 `defaultRichTextElements`，2026-12-07 i18n 第 1 期）：语言包里句中的加粗 / 代码 / 界面名字
 * 直接写 `<b>Funnels</b>`、`<code>/pricing</code>`，不拆碎句子，调用处也不必每次都传渲染函数。链接与只在一处出现的样式在调用处给。
 *
 * 每个标签画出来的东西与抽语言包之前组件里写的一模一样（英文零差异）：
 *
 * | 标签 | 画成 | 抽之前的写法 |
 * | --- | --- | --- |
 * | `b` | `<strong class="text-ink">` | 文档与工具页正文里的加粗、`HowToSteps` 的 `UiName`（界面上的名字） |
 * | `bc` | `<strong class="text-body">` | 图说里的界面名字（`<UiName caption>`，比正文低一档） |
 * | `strong` | `<strong>`（不带样式） | 少数继承颜色的加粗 |
 * | `em` | `<em>` | |
 * | `code` | `<code>` | 句中的代码、路径、事件名 |
 */
export class RichText {
  static readonly TAGS: Readonly<Record<string, RichTag>> = {
    b: (chunks) => <UiName>{chunks}</UiName>,
    bc: (chunks) => <UiName caption>{chunks}</UiName>,
    strong: (chunks) => <strong>{chunks}</strong>,
    em: (chunks) => <em>{chunks}</em>,
    code: (chunks) => <code>{chunks}</code>,
  };
}
