import type React from 'react';

/**
 * 卡片脚注下的「诚实边界」一句（KitV2 11 · honest note，2026-12-08，14.4 Pages：只有执行了脚本的 bot / 爬虫才看得到）：
 * 蓝色信息图标 + body 色正文，不加底色。它说的是工具看得见什么的事实，不是警告——所以不用琥珀、不用红，也不用带底色的 `Callout`。
 */
export const InfoNote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="m-0 flex items-start gap-2 text-xs leading-normal text-body">
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      strokeWidth="1.4"
      strokeLinecap="round"
      className="mt-0.5 shrink-0 stroke-blue"
    >
      <circle cx="7" cy="7" r="5.8" />
      <path d="M7 6.3v3.6M7 4.2v.1" />
    </svg>
    <span>{children}</span>
  </p>
);
