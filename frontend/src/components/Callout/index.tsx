import type React from 'react';
import { Cx } from '@/core/ui/cx';

/** 提示块的色调：`info` 蓝底（还没做的 SOON 说明），`brand` 主色浅底（要读的提醒、空状态的出路）。 */
export type CalloutTone = 'info' | 'brand';

/** 各色调的底色与标题色。 */
class CalloutTones {
  static readonly BOX: Readonly<Record<CalloutTone, string>> = {
    info: 'bg-blue-bg',
    brand: 'bg-brand-bg',
  };
  static readonly TITLE: Readonly<Record<CalloutTone, string>> = {
    info: 'text-blue',
    brand: 'text-brand-soft',
  };
}

export interface CalloutProps {
  tone?: CalloutTone;
  title?: React.ReactNode;
  className?: string;
  /** 右侧的操作（Plan & usage 10l 的「Choose a plan」）。有它时文字与操作左右排开、窄了换行。 */
  action?: React.ReactNode;
  /** 有操作的提示条在控制台里是 `status`（设计稿 10 的说明条）。 */
  role?: 'status';
  children: React.ReactNode;
}

/**
 * 文档提示块（设计稿 KitV2 05 · Doc callout，Flow v2 新原子）：安装指南里的「SOON：看板还没有事件报表」「用内部 ID，别用邮箱」等；
 * 也是 Plan & usage 的说明条（设计稿 10j 紫 / 10k、10l 蓝，2026-12-04）。
 * 不是错误提示（那是 `Notice`，红色）；正文用 body 色，只有标题跟色调走。
 *
 * 没有 `action` 时的结构与类名必须保持原样：安装指南是公开页，非 SEO 改动要求公开产物零差异。
 */
export const Callout: React.FC<CalloutProps> = ({ tone = 'brand', title, className, action, role, children }) => {
  const box = Cx.join('rounded-btn px-3.5 py-3 text-[13px] leading-relaxed', CalloutTones.BOX[tone], className);
  const text = (
    <>
      {title ? <span className={Cx.join('font-semibold', CalloutTones.TITLE[tone])}>{title}</span> : null}
      <div className="text-body">{children}</div>
    </>
  );
  if (!action) {
    return (
      <div role={role} className={Cx.join('flex flex-col gap-0.5', box)}>
        {text}
      </div>
    );
  }
  return (
    <div role={role} className={Cx.join('flex flex-wrap items-center justify-between gap-x-[18px] gap-y-2.5', box)}>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-0.5">{text}</div>
      {action}
    </div>
  );
};
