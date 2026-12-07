import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Button, ButtonStyle } from '@/components/Button';
import { Callout } from '@/components/Callout';
import { Card } from '@/components/Card';
import { Notice } from '@/components/Notice';
import AfterBetaCard from '@/pages/Billing/AfterBetaCard';
import { BillingContent } from '@/pages/Billing/content';
import CurrentPlanCard from '@/pages/Billing/CurrentPlanCard';
import HistoryCard from '@/pages/Billing/HistoryCard';
import UsageCard from '@/pages/Billing/UsageCard';
import { useStores } from '@/stores';

/**
 * Plan & usage（设计稿 10，`/billing`）。这一版实现的是免费内测的三段（2026-12-04 产品负责人「1 不发邮件 2 不给缓冲，确认，开始写代码」）：
 * - 10j 内测中：紫色说明条（与定价页同一份文案）· Free beta 卡 · 只报数的用量（没有进度条）· 按最忙月份画的柱子 · 只读的 After the beta；
 * - 10k 通知期：说明条换蓝色、写出结束日，并按本月用量说清楚回到 Free 之后会怎样（不给缓冲，所以提前讲）；
 * - 10l 已结束、回到 Free：蓝色说明条 +「Choose a plan」，下面是普通的 Free 页（进度条、按套餐画的柱子）。
 *
 * 刻意还没有的（随付费界面一起做）：「Change plan」与结账 / 取消 / 降级弹窗（M1–M3）、发票与付款方式、80% / 超额提醒条（10a–10c）、
 * 暂停条（10h，Phase 4 的暂停上线后才有事实可说）。内测期间这些都碰不到：什么都不卖，也什么都不限。
 *
 * 哪一段由 `AuthStore.beta` 决定（后端开关与结束日只经 `/auth/me` 一处下发）；套餐与用量由 `BillingStore` 加载。
 */
const Billing = observer(() => {
  const { auth, billing } = useStores();
  const intl = useIntl();
  const beta = auth.beta;

  useEffect(() => {
    void billing.load();
  }, [billing]);

  const plan = billing.plan;
  const usage = billing.usage;
  const ready = billing.ready && plan !== null && usage !== null;
  const banner = ready ? BillingContent.banner(intl, beta, plan, usage.pageviews) : null;

  return (
    <main data-screen-label="10 Plan & usage" className="flex min-h-[calc(100vh-60px)] flex-col gap-5 px-8 pt-7 pb-12">
      <div className="flex flex-col gap-1">
        {/* 标题与面包屑、侧栏套餐块同一个名字 */}
        <h1 className="m-0 font-display text-[22px] tracking-[-0.01em] text-ink">
          <FormattedMessage id="console.crumb.billing" />
        </h1>
        <span className="text-[13px] text-muted">
          <FormattedMessage id="billing.subtitle" />
        </span>
      </div>

      {billing.status === 'error' ? (
        <Notice
          title={intl.formatMessage({ id: 'billing.loadFailed.title' })}
          action={
            <Button kind="ghost" onClick={billing.load}>
              <FormattedMessage id="common.tryAgain" />
            </Button>
          }
        >
          <FormattedMessage id="billing.loadFailed.body" />
        </Notice>
      ) : null}

      {billing.status === 'loading' ? (
        <div aria-busy="true" className="flex flex-wrap gap-4">
          <Card className="flex flex-[1_1_300px] flex-col gap-3.5 p-5">
            <div className="skeleton h-3 w-[30%]" />
            <div className="skeleton h-7 w-[50%]" />
            <div className="skeleton h-3.5 w-[70%]" />
          </Card>
          <Card className="flex flex-[2_1_420px] flex-col gap-3.5 p-5">
            <div className="skeleton h-3 w-[35%]" />
            <div className="skeleton h-8 w-[40%]" />
            <div className="skeleton h-3.5 w-[80%]" />
          </Card>
        </div>
      ) : null}

      {ready ? (
        <>
          {banner ? (
            <Callout
              role="status"
              tone={banner.tone}
              title={banner.title}
              action={
                banner.cta ? (
                  <Link to="/pricing" className={`${ButtonStyle.of('primary', 'm')} no-underline hover:text-on-brand`}>
                    {banner.cta}
                  </Link>
                ) : undefined
              }
            >
              {banner.body}
            </Callout>
          ) : null}
          <div className="flex flex-wrap items-stretch gap-4">
            <CurrentPlanCard card={BillingContent.planCard(intl, beta, plan, billing.overview?.subscription ?? null)} />
            {/* 内测时没有上限：不给 meter，卡片只报数 */}
            <UsageCard usage={usage} meter={beta.on ? null : billing.meter} />
          </div>
          <HistoryCard history={usage.history} limit={beta.on ? null : plan.pageviews} />
          {beta.on ? <AfterBetaCard used={usage.pageviews} /> : null}
        </>
      ) : null}
    </main>
  );
});

export default Billing;
