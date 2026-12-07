import { FormattedMessage, useIntl } from 'react-intl';
import { Card, CardTitle } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { NumberFormat } from '@/core/format/number-format';
import { Link } from '@/core/router';
import { BillingContent } from '@/pages/Billing/content';

/**
 * After the beta（设计稿 10j，内测时代替「Change plan」）：与定价页同一份目录的只读列表，没有购买按钮 —— 内测里什么都不卖。
 * 文案在语言包 `billing.after.*`；套餐名不译，价钱与量取目录。
 *
 * 给本月用量放得下的那一档打 FITS THIS MONTH，并用一句话说出来（Claude 的提议，2026-12-04 产品负责人「1. 保留」）：
 * 帮人提前规划，是内测期间唯一带推销意味的一句，所以用浅色标记、文字链接，不用主按钮。
 * @param used 本月真人 pageview
 */
const AfterBetaCard = ({ used }: { used: number }) => {
  const intl = useIntl();
  const fit = PlanCatalog.fitting(used);
  const usedText = NumberFormat.int(used);
  return (
    <Card as="section" aria-labelledby="after-beta" className="flex flex-col gap-3.5 p-5">
      <div className="flex flex-col gap-1">
        <CardTitle id="after-beta">
          <FormattedMessage id="billing.after.title" />
        </CardTitle>
        <span className="text-[13px] text-muted">
          <FormattedMessage id="billing.after.subtitle" />
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {PlanCatalog.PLANS.map((plan) => (
          <li key={plan.id} className="flex flex-wrap items-center justify-between gap-x-[18px] gap-y-2.5 border-t border-line py-3.5">
            <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-ink">
                {plan.name}{' '}
                <span className="font-medium text-muted">
                  ·{' '}
                  {plan.monthUsd === 0
                    ? PlanCatalog.usd(intl, 0)
                    : intl.formatMessage({ id: 'billing.after.perMonth' }, { price: PlanCatalog.usd(intl, plan.monthUsd) })}
                </span>
              </span>
              <span className="text-[13px] text-muted">{BillingContent.limits(intl, plan)}</span>
            </div>
            {plan.id === fit.id ? (
              <Tag tone="soft">
                <FormattedMessage id="billing.after.fits" />
              </Tag>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="text-[13px] text-body">
          {fit.monthUsd ? (
            <FormattedMessage
              id="billing.after.fitPaid"
              values={{ used: usedText, plan: fit.name, price: PlanCatalog.usd(intl, fit.monthUsd) }}
            />
          ) : (
            <FormattedMessage id="billing.after.fitFree" values={{ used: usedText, plan: fit.name }} />
          )}
        </span>
        <Link to="/pricing" className="text-[13px] font-semibold text-brand-text no-underline hover:underline">
          <FormattedMessage id="billing.after.seePricing" />
        </Link>
      </div>
    </Card>
  );
};

export default AfterBetaCard;
