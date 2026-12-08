import type React from 'react';

/**
 * 只筛一张卡片的胶囊（KitV2 11 · LocalFilterChip，2026-12-08，14.4 Pages 的「Crawler is Googlebot ✕」）。
 *
 * 放在卡片**里面**、页签下方，永远不进 W3 的胶囊行：W3 筛选作用于站点的每个报表，这个只作用于这一张卡（爬虫是事件级的，
 * 放进 W3 会让 11–13 全空，系统设计 §13 第 1 条）。旁边那句「This card only · not a site-wide filter」常驻，不是悬停提示。
 * 整颗胶囊就是 ✕ 按钮（32px 高，同页签）；描边与圆点用 crawler 判定色，因为值本身就是一个爬虫；字是 ink。
 *
 * @param label 胶囊上的字，如「Crawler is Googlebot」
 * @param note 旁边常驻的说明
 * @param clearLabel 按钮的读屏名，如「Clear the crawler filter (Googlebot)」
 * @param onClear 点胶囊：清掉这个筛选
 */
export const LocalFilterChip: React.FC<{ label: string; note: string; clearLabel: string; onClear: () => void }> = ({
  label,
  note,
  clearLabel,
  onClear,
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
    <button
      type="button"
      onClick={onClear}
      aria-label={clearLabel}
      className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full border border-verdict-crawler bg-line2 py-1 pr-2 pl-3 text-xs font-semibold text-ink"
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-verdict-crawler" />
      <span>{label}</span>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
      </svg>
    </button>
    <span className="text-xs text-muted">{note}</span>
  </div>
);
