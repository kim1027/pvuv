import type React from 'react';

/**
 * 一节里的灰色小注（限制、例外、去哪儿看更多）：比正文小一号、muted。
 * 原来各节写 `<p className="text-sm! leading-relaxed! text-muted">` 压过 `DocSection` 给段落的字号；2026-12-07 五篇文档共用后收成一个部件，
 * 用 `div` 不用 `p`，就不必和 `[&>p]` 的统一样式抢优先级。
 */
const DocNote = ({ children }: { children: React.ReactNode }) => <div className="text-sm leading-relaxed text-muted">{children}</div>;

export default DocNote;
