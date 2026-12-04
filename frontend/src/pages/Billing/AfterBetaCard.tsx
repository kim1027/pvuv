import { Link } from '@tanstack/react-router';
import { Card, CardTitle } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { NumberFormat } from '@/core/format/number-format';

/**
 * After the beta（设计稿 10j，内测时代替「Change plan」）：与定价页同一份目录的只读列表，没有购买按钮 —— 内测里什么都不卖。
 *
 * 给本月用量放得下的那一档打 FITS THIS MONTH，并用一句话说出来（Claude 的提议，2026-12-04 产品负责人「1. 保留」）：
 * 帮人提前规划，是内测期间唯一带推销意味的一句，所以用浅色标记、文字链接，不用主按钮。
 * @param used 本月真人 pageview
 */
const AfterBetaCard = ({ used }: { used: number }) => {
  const fit = PlanCatalog.fitting(used);
  return (
    <Card as="section" aria-labelledby="after-beta" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-col gap-1">
        <CardTitle id="after-beta">After the beta</CardTitle>
        <span className="text-[13px] text-muted">Nothing to choose yet. These are the plans that apply once the beta ends, the same as on Pricing.</span>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {PlanCatalog.PLANS.map((plan) => (
          <li key={plan.id} className="flex flex-wrap items-center justify-between gap-x-[18px] gap-y-2.5 border-t border-line py-3.5">
            <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-ink">
                {plan.name} <span className="font-medium text-muted">· {plan.monthUsd === 0 ? '$0' : `$${plan.monthUsd} / month`}</span>
              </span>
              <span className="text-[13px] text-muted">
                {NumberFormat.int(plan.pageviews)} human pageviews a month · up to {plan.sites} sites
              </span>
            </div>
            {plan.id === fit.id ? <Tag tone="soft">Fits this month</Tag> : null}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="text-[13px] text-body">
          At this month’s {NumberFormat.int(used)} human pageviews, you’d fit {fit.name}
          {fit.monthUsd ? ` ($${fit.monthUsd} a month)` : ''}.
        </span>
        <Link to="/pricing" className="text-[13px] font-semibold text-brand-text no-underline hover:underline">
          See Pricing →
        </Link>
      </div>
    </Card>
  );
};

export default AfterBetaCard;
