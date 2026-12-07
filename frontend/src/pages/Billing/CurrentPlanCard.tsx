import { FormattedMessage, useIntl } from 'react-intl';
import { Card, Kicker } from '@/components/Card';
import type { BillingPlanCard } from '@/pages/Billing/content';

/**
 * CURRENT PLAN 卡（设计稿 10 / 10j）：名字 · 价签 · 状态一行 · 量。文案由页面按内测阶段与订阅算好（`BillingContent.planCard`）。
 * 付费账号的「Invoices & payment」「Cancel plan…」两个按钮随付费界面（M2）一起加：现在点了也没有地方接。
 */
const CurrentPlanCard = ({ card }: { card: BillingPlanCard }) => {
  const intl = useIntl();
  return (
    <Card
      as="section"
      aria-label={intl.formatMessage({ id: 'billing.plan.kicker' })}
      className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5 p-5"
    >
      <Kicker tone="muted">
        <FormattedMessage id="billing.plan.kicker" />
      </Kicker>
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <span className="font-display text-[26px] font-bold text-ink">{card.name}</span>
        <span className="text-sm text-body">{card.price}</span>
      </div>
      <span className="text-[13px] leading-relaxed">{card.status}</span>
      <span className="text-[13px] text-muted">{card.limits}</span>
    </Card>
  );
};

export default CurrentPlanCard;
