import type React from 'react';
import { useIntl } from 'react-intl';
import { NumberFormat } from '@/core/format/number-format';
import { VerdictMeta } from '@/core/stats/verdict';
import type { QualityRow } from '@/repositories/stats/schema';

/**
 * 判定条 + 四格（设计稿 04 · Traffic quality 与 14.1 Verdicts 同一块）：一条分段条 + 每类判定的名称、浏览量 · 占比、一句解释。
 * 四类固定都画（没有的给 0），顺序与颜色来自 `VerdictMeta`；段间 2px 间隙，两端 4px 圆角（dataviz 的标记规范）。
 *
 * 原在 `QualityBreakdown`（04 的整块流量质量）里；2026-12-04 04 收短（用户「2 可以」）后，04 只留这一块、三栏明细搬去
 * 14.4 的表格（`pages/SiteReport/report-sections`），`QualityBreakdown` 与 `BreakdownList` 随之删除，这一块抽出来两处共用。
 */
export const VerdictSummary: React.FC<{ rows: QualityRow[] }> = ({ rows }) => {
  const intl = useIntl();
  const count = (verdict: string) => rows.find((row) => row.verdict === verdict)?.pageviews ?? 0;
  const total = rows.reduce((sum, row) => sum + row.pageviews, 0);
  const items = VerdictMeta.ORDER.map((look) => ({
    verdict: look.verdict,
    swatch: look.swatch,
    name: intl.formatMessage(look.name),
    help: intl.formatMessage(look.help),
    views: count(look.verdict),
  }));
  const visible = items.filter((item) => item.views > 0);
  // 读屏用的一串「Human 92.0%, Suspect 3.1%, …」：列表的连接按语言走 `Intl.ListFormat`（英文 unit / short 就是「, 」连起来，与原来的 join 一致）
  const label = intl.formatList(
    items.map((item) => intl.formatMessage({ id: 'report.verdictSummary.item' }, { name: item.name, percent: NumberFormat.percent(item.views, total) })),
    { type: 'unit', style: 'short' },
  );

  return (
    <div className="flex flex-col gap-3.5">
      <div role="img" aria-label={label} className="flex h-4 gap-0.5">
        {visible.map((item, i) => (
          <div
            key={item.verdict}
            className={`${item.swatch} ${i === 0 ? 'rounded-l' : ''} ${i === visible.length - 1 ? 'rounded-r' : ''}`}
            style={{ flex: `${item.views} 1 0` }}
          />
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        {items.map((item) => (
          <div key={item.verdict} className="flex flex-col gap-1 rounded-btn border border-line2 px-3.5 py-3">
            <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className={`size-2.5 rounded-[3px] ${item.swatch}`} />
              {item.name}
            </span>
            <span className="font-mono text-[13px] text-ink">
              {NumberFormat.int(item.views)} · {NumberFormat.percent(item.views, total)}
            </span>
            <span className="text-xs leading-normal text-muted">{item.help}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
