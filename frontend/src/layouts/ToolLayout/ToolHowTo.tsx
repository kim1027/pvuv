import type React from 'react';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

interface ToolHowToProps {
  /** 节的锚点；发布后不改。 */
  id: string;
  title: string;
  /** 左栏 H2 下面的几段（最后一段通常是链到文档的 muted 小字）。 */
  children: React.ReactNode;
  /** 截图目录 `public/docs/shots/<page>/`（截图脚本 `scripts/docs-shots/shot-pages/<page>.ts` 的 `page`）。 */
  page: string;
  steps: readonly HowToStep[];
  /** 给读屏的步骤列表名。 */
  label: string;
}

/**
 * 工具页「在 Uvmeter 里怎么做」一节（设计稿 T1 `#where`、T2 `#build`、T3 `#in-uvmeter`：同一种排法）：左边 H2 + 说明，右边 W5 操作步骤
 * （`HowToSteps`；截图清单里还没有的步骤只显示文字）。2026-12-07 随 T2 抽出（T1 `WhereSection` 是同一份排法，迁过来另做）。
 * 左栏的段落样式由这里统一给（第一段 15px 正文，`muted` 的小字由调用方挂类）。
 */
const ToolHowTo: React.FC<ToolHowToProps> = ({ id, title, children, page, steps, label }) => (
  <section id={id} className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
    <div className="flex min-w-0 max-w-[320px] flex-[1_1_260px] flex-col gap-3">
      <ToolHeading>{title}</ToolHeading>
      {children}
    </div>
    <div className="min-w-0 max-w-[760px] flex-[999_1_560px]">
      <HowToSteps page={page} steps={steps} label={label} />
    </div>
  </section>
);

export default ToolHowTo;
