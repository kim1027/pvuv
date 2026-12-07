import { useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { Link } from '@/core/router';

/**
 * 首页价格栏（设计稿 01 Home，Flow v2 新加，在 FAQ 之前）：免费额度、「from $9」、机器人不计费，链去定价页。
 * 计费问答只放定价页自己的 FAQ，不进首页的 FAQPage（同一组问答全站只标一处）。数字取 `PlanCatalog`（金额经 `PlanCatalog.usd` 格式化后作参数）；
 * 套餐名「Free」不译，也取 `PlanCatalog`。文案在语言包 `home.pricing.*`。
 * 2026-12-07 改版：上面紧挨着 UTM 一节（同样的圆角整块），上边距从 64 收到 32（设计稿 01 #pricing）。
 */
const PricingStrip = () => {
  const intl = useIntl();
  const free = PlanCatalog.free();
  const starter = PlanCatalog.cheapestPaid();
  return (
    <section id="pricing" className="mx-auto max-w-[1200px] px-6 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-7 rounded-modal border border-line bg-surface p-8">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
          <Kicker>{intl.formatMessage({ id: 'home.pricing.kicker' })}</Kicker>
          <h2 className="m-0 font-display text-[30px] font-bold tracking-[-0.02em] text-ink">{intl.formatMessage({ id: 'home.pricing.title' })}</h2>
          <p className="m-0 text-[15px] leading-relaxed">{intl.formatMessage({ id: 'home.pricing.text' })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-7">
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-[26px] font-bold text-ink">{free.name}</span>
            <span className="text-[13px] text-muted">
              {intl.formatMessage({ id: 'home.pricing.freePageviews' }, { pageviews: PlanCatalog.pageviewsText(intl, free) })}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-[26px] font-bold text-ink">
              {intl.formatMessage({ id: 'home.pricing.from' }, { price: PlanCatalog.usd(intl, starter.monthUsd) })}
            </span>
            <span className="text-[13px] text-muted">
              {intl.formatMessage({ id: 'home.pricing.yearly' }, { price: PlanCatalog.usd(intl, starter.yearUsd) })}
            </span>
          </div>
          <Link to="/pricing" className={`${ButtonStyle.of('ghost', 'l')} no-underline hover:text-ink`}>
            {intl.formatMessage({ id: 'home.pricing.compare' })}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PricingStrip;
