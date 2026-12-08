import type React from 'react';
import { useIntl } from 'react-intl';

/**
 * 「Find a site」筛选框（设计稿 W0 SidebarV2 + KitV2 12b，Notes OPEN 25，2026-12-08 用户「确认」按建议）。
 *
 * 只有站点 ≥ 10 个时由侧栏放出来（`SiteNavList.findable`），夹在顶部区与站点滚动区之间、不随列表滚走。
 * 36px 高、圆角 10、1px field 边（聚焦时 brand）、ground 底；有字时右侧出 ✕，Esc 也清空——Esc 只在有字时吃掉，免得挡住别处的 Esc。
 * 框里的字不记住（刷新即空），由侧栏持有；它只过滤侧栏列表，不改站点数据。
 *
 * @param value 框里的原文
 * @param onChange 输入或清空时给出新值
 */
export const SiteFinderField: React.FC<{ value: string; onChange: (value: string) => void }> = ({ value, onChange }) => {
  const intl = useIntl();
  const label = intl.formatMessage({ id: 'console.sidebar.findSite' });
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || value === '') return;
    event.preventDefault();
    onChange('');
  };
  return (
    <search className="block shrink-0 border-t border-line px-3.5 pt-3 pb-0.5">
      <label className="flex h-9 cursor-text items-center gap-2 rounded-input border border-field bg-ground pr-1 pl-2.5 focus-within:border-brand">
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="shrink-0 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        {/* 不用 type="search"：浏览器会再画一个自己的 ✕，与设计稿的清除按钮重复 */}
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          aria-label={label}
          placeholder={label}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent p-0 text-[13px] text-ink outline-none placeholder:text-placeholder"
        />
        {value !== '' ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={intl.formatMessage({ id: 'console.sidebar.findClear' })}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-xs text-muted hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span aria-hidden="true">✕</span>
          </button>
        ) : null}
      </label>
    </search>
  );
};
