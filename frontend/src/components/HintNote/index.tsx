import type React from 'react';

interface HintNoteProps {
  /** 琥珀色加粗的那半句（设计稿 T1b：「Uvmeter doesn’t know the medium “emial”」）。 */
  title: React.ReactNode;
  /** 后半句：后果与怎么办。紧接在标题后面，不自动加空格（后半句常以逗号开头），要空格由调用方写。 */
  children?: React.ReactNode;
  /** 一键改正（「Use email」）；没有就只有文字。 */
  action?: React.ReactNode;
  /** 输入框用 `aria-describedby` 指过来时要的 id。 */
  id?: string;
}

/**
 * 输入框下的琥珀色提示（KitV2 09 field states 的 amber「doesn’t know」note，2026-12-07）：不是错误，填的值照样能用，
 * 只是结果可能不是用户想要的，所以 `role="status"`、不用红色的 `Notice`（那是挡住操作的错误）。可以带一个一键改正。
 */
export const HintNote: React.FC<HintNoteProps> = ({ title, children, action, id }) => (
  <div id={id} role="status" className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 rounded-input bg-amber-bg px-3 py-2.5">
    <span className="min-w-0 flex-[1_1_260px] text-[13px] leading-normal text-body">
      <strong className="text-amber">{title}</strong>
      {children}
    </span>
    {action}
  </div>
);
