import type React from 'react';
import { Cx } from '@/core/ui/cx';

/**
 * 工具页正文的 H2（设计稿 T1–T4 同一种：Space Grotesk 28px）。各节的 H2 写成人会问的问题（`docs/standards/seo-geo.md` 第 4 条）。
 * @param wide 场景节的标题横跨两栏，限宽 860 免得一行太长
 */
const ToolHeading: React.FC<{ children: React.ReactNode; wide?: boolean }> = ({ children, wide }) => (
  <h2 className={Cx.join('m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink', wide && 'max-w-[860px]')}>{children}</h2>
);

export default ToolHeading;
