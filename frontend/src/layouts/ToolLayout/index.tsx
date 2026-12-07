import type React from 'react';
import PublicLayout from '@/layouts/PublicLayout';

/**
 * 免费工具页的外壳（设计稿 T1–T4 同一种版式）：公开页外壳（页头标在 TOOLS）+ 最宽 1200 的单栏正文，各节之间 48px。
 * 正文由各页按 `ToolHero` · 各节 · `ToolFaq` · `ToolRelated` · `ToolClosing` 的顺序排；2026-12-07 四张工具页同批合到这里，
 * 原来每页各写一遍 `<PublicLayout current="tools"><main …>`。
 */
const ToolLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PublicLayout current="tools">
    <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-12 px-6 pt-9 pb-[72px]">{children}</main>
  </PublicLayout>
);

export default ToolLayout;
