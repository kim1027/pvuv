import type React from 'react';
import { forwardRef } from 'react';

/**
 * 查找框（设计稿 KitV2 12b `.uv-find`）：放大镜 · 输入 · 有字时右侧 ✕。侧栏的「Find a site」与 11.1 All 的「Find a page」共用。
 * 36px 高、圆角 10、1px field 边（聚焦时 brand）、ground 底；Esc 清空——只在有字时吃掉，免得挡住别处的 Esc。
 * 外面那层（`<search>`、留白、宽度）由用的地方给，这里只画框本身。
 *
 * @param label 读屏名（也作占位字，除非另给 `placeholder`）
 * @param clearLabel ✕ 按钮的读屏名
 */
export const FindField = forwardRef<
  HTMLInputElement,
  { value: string; onChange: (value: string) => void; label: string; clearLabel: string; placeholder?: string }
>(({ value, onChange, label, clearLabel, placeholder }, ref) => {
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || value === '') return;
    event.preventDefault();
    onChange('');
  };
  return (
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
        ref={ref}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        aria-label={label}
        placeholder={placeholder ?? label}
        autoComplete="off"
        spellCheck={false}
        className="min-w-0 flex-1 bg-transparent p-0 text-[13px] text-ink outline-none placeholder:text-placeholder"
      />
      {value !== '' ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-xs text-muted hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
        >
          <span aria-hidden="true">✕</span>
        </button>
      ) : null}
    </label>
  );
});
FindField.displayName = 'FindField';
