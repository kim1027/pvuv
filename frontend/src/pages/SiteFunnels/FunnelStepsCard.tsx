import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { Cx } from '@/core/ui/cx';
import { FunnelView } from '@/pages/SiteFunnels/funnel-view';
import type { Funnel, FunnelDetail } from '@/repositories/funnels/schema';

/**
 * 16.2 选中漏斗的每一步：序号 · PAGE / EVENT 与规则 · clean 色的条（占第 1 步）· 人数 · 占第 1 步的比例；
 * 两步之间一行「↓ 走掉多少 · 继续的比例 · 到下一步的中位时长」（走掉九成以上标红）。
 * 下面是 16b（第一个没人到的步骤：原因、相近的页面、去改）与被排除访客那一句。
 */
export const FunnelStepsCard: React.FC<{ funnel: Funnel; detail: FunnelDetail; onEdit: () => void }> = ({ funnel, detail, onEdit }) => {
  const steps = FunnelView.steps(funnel, detail);
  const nobody = FunnelView.nobody(funnel, detail);
  const notCounted = FunnelView.notCounted(detail);
  return (
    <Card as="section" aria-labelledby="uv-funnel-steps" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <CardTitle id="uv-funnel-steps">{funnel.name}</CardTitle>
        <span className="text-xs text-muted">{FunnelView.withinText(funnel)}</span>
      </div>
      <ol className="m-0 flex list-none flex-col p-0">
        {steps.map((step) => (
          <li key={step.n} className="flex flex-col">
            <div className="grid grid-cols-[28px_minmax(0,1.4fr)_minmax(0,3fr)_80px_70px] items-center gap-3.5 py-2">
              <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-line2 font-mono text-[11px] text-ink">
                {step.n}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-[9.5px] tracking-[0.08em] text-muted">
                  <FormattedMessage id={step.kind === 'page' ? 'funnels.kind.page' : 'funnels.kind.event'} />
                </span>
                <span title={step.pattern} className="truncate font-mono text-[13px] text-ink">
                  {step.pattern}
                </span>
              </span>
              <span aria-hidden="true" className="h-[26px] overflow-hidden rounded-md bg-line2">
                <span className="block h-[26px] rounded-md bg-verdict-clean" style={{ width: `${step.width}%` }} />
              </span>
              <span className="text-right font-mono text-[13px] text-ink">{step.count}</span>
              <span className="text-right font-mono text-xs text-body">{step.pct}</span>
            </div>
            {step.drop ? (
              <div className="ml-[42px] flex flex-wrap gap-3.5 border-l-2 border-dashed border-field pt-0.5 pb-1.5 pl-3.5 text-xs">
                <span className={Cx.join('font-mono', step.drop.red ? 'text-red' : 'text-body')}>↓ {step.drop.text}</span>
                <span className="text-muted">{step.drop.went}</span>
                {step.drop.time ? <span className="text-muted">{step.drop.time}</span> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      {nobody ? (
        <div data-screen-label="16b A step nobody reached" className="flex flex-col gap-1.5 rounded-xl border border-dashed border-field px-4 py-3.5">
          <span className="text-sm font-semibold text-ink">
            <FormattedMessage id="funnels.nobody.title" values={{ n: nobody.n }} />
          </span>
          <span className="text-[13px] leading-relaxed text-body">{nobody.why}</span>
          <button
            type="button"
            onClick={onEdit}
            className="cursor-pointer self-start appearance-none border-0 bg-transparent p-0 text-[13px] font-semibold text-brand-text hover:text-brand-text-h"
          >
            <FormattedMessage id="funnels.nobody.edit" />
          </button>
        </div>
      ) : null}
      {notCounted ? <span className="text-xs leading-normal text-muted">{notCounted}</span> : null}
    </Card>
  );
};
