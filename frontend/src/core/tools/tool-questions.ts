import type { IntlShape } from 'react-intl';
import type { FaqItem } from '@/core/site/structured-data';
import type { ToolQuestion } from '@/core/tools/domain';

/**
 * 工具页「Questions about …」的问答格式化：页面（`ToolFaq`，传 `useIntl()`）与 FAQPage（`ToolPageSeo.head()`，传 `AppLocale.forPage`）
 * 都经各页 `content.ts` 的 `faq(intl)` 走到这里，两处同一份。2026-12-07 从四张工具页各自的 `faq()` 合并而来（形状一样，只差参数）。
 */
export class ToolQuestions {
  /**
   * @param intl 这一页的 react-intl 实例
   * @param entries 本页的问答，顺序即页面顺序
   * @param values 问与答共用的参数（`{brand}` 等）；用不到的参数 react-intl 直接忽略，所以问和答传同一组
   * @returns 页面与结构化数据共用的问答
   */
  static of(intl: IntlShape, entries: readonly ToolQuestion[], values: Readonly<Record<string, string>> = {}): FaqItem[] {
    return entries.map(({ question, answer, link }) => ({
      question: intl.formatMessage(question, values),
      answer: intl.formatMessage(answer, values),
      ...(link ? { link: { text: intl.formatMessage(link.text), to: link.to } } : {}),
    }));
  }
}
