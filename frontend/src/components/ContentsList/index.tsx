import type React from 'react';
import { Kicker } from '@/components/Card';

/**
 * 目录一行的样式（设计稿 KitV2 05 · Contents list）：左边线 + 文字。当前项（文档导航里的本页）左边线换主色、字用 ink，
 * 与页头当前项用 brand-text 是同一个意思；页内锚点没有「当前项」。
 */
export class ContentsListStyle {
  /**
   * @param current 是不是当前页
   * @returns 一行的 className
   */
  static row(current = false): string {
    const tone = current ? 'border-brand text-ink font-semibold' : 'border-line text-body hover:text-ink';
    return `border-l-2 px-3 py-1.5 no-underline ${tone}`;
  }
}

/**
 * 目录的框：等宽小标题 + 一列行。行由调用方给：页内目录是 `#id` 锚点（`ContentsList`），文档导航是站内路由链接（`DocsNav`），
 * 两种链接组件不同，所以框与行样式分开导出，不在这里替调用方选链接组件。
 *
 * @param title 小标题（ON THIS PAGE / CONTENTS / DOCS）
 */
export const ContentsFrame: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="flex flex-col gap-0.5 text-[13px]">
    <span className="pb-2">
      <Kicker tone="muted">{title}</Kicker>
    </span>
    {children}
  </div>
);

/**
 * 页内目录（设计稿 KitV2 05 · Contents list，Flow v2 新原子）：安装指南、各文档页与条款 / 隐私共用。
 * 链接是普通的 `#id` 锚点：预渲染的 HTML 不靠 JS 就能跳；页头吸顶的 scroll-margin 由 `PublicLayout` 统一给。
 *
 * @param title 小标题（ON THIS PAGE / CONTENTS）
 * @param items 每项的锚点 id 与文字
 */
export const ContentsList: React.FC<{ title: string; items: ReadonlyArray<{ id: string; label: string }> }> = ({ title, items }) => (
  <ContentsFrame title={title}>
    {items.map((item) => (
      <a key={item.id} href={`#${item.id}`} className={ContentsListStyle.row()}>
        {item.label}
      </a>
    ))}
  </ContentsFrame>
);
