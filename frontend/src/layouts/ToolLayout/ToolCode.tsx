import type React from 'react';
import { Kicker } from '@/components/Card';

/**
 * 场景右栏的「要发的事件 / 要匹配的路径」（设计稿 T2 / T3 场景：等宽小标题 + 深色代码块，不带复制按钮）。
 * 代码块两种模式都深色（挂 `theme-dark`，同 `CodeSnippet`）；`<pre>` 进 `.md` 成代码块，读者与 AI 都能原样抄走。
 * 不用 `CodeSnippet`：那个的标题栏与「Copy code」按钮是安装指南的样子，设计稿这里刻意只有代码（四个场景并排，按钮太吵）。
 */
const ToolCode: React.FC<{ label: string; code: string }> = ({ label, code }) => (
  <div className="flex flex-col gap-3">
    <Kicker tone="muted">{label}</Kicker>
    <pre className="theme-dark m-0 rounded-[12px] border border-line bg-code p-3.5 font-mono text-[12.5px] leading-[1.7] break-words whitespace-pre-wrap text-code-ink">
      {code}
    </pre>
  </div>
);

export default ToolCode;
