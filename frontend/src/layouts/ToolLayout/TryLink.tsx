import type React from 'react';
import { LlmsMarkup } from '@/core/prerender/domain';

/**
 * 正文场景里的「Try these numbers in the calculator ↑」（设计稿 T1–T3 同一种描边小按钮）：把这一组值填进首屏的工具并跳回去；
 * 没有 JS 时就是一个页内锚点。`LlmsMarkup.SKIP`：它只对点得动的页面有意义，不进 `.md`。
 *
 * @param target 首屏工具的锚点 id
 * @param onTry 把这一组值填进工具
 */
const TryLink: React.FC<{ target: string; onTry: () => void; children: React.ReactNode }> = ({ target, onTry, children }) => (
  <a
    href={`#${target}`}
    onClick={onTry}
    {...LlmsMarkup.SKIP}
    className="inline-flex min-h-10 items-center self-start rounded-input border border-field px-3.5 text-[13px] font-semibold text-ink no-underline hover:border-brand hover:text-ink"
  >
    {children}
  </a>
);

export default TryLink;
