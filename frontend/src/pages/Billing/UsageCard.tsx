import { FormattedMessage, useIntl } from 'react-intl';
import { Card, Kicker } from '@/components/Card';
import { UsageMeterBar, UsageTone } from '@/components/UsageMeter';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import type { Usage } from '@/repositories/billing/schema';
import type { UsageMeter } from '@/stores/billing/domain';

/**
 * THIS MONTH 卡（设计稿 10 / 10j）：本月真人 pageview、被排除的量、各站点占比。文案在语言包 `billing.usage.*`。
 *
 * `meter` 为 null = 内测（10j）：只报数，写「no limit during the beta」，不画进度条 —— 进度条要有上限才有意义。
 * 有 `meter` 时是「of 10,000 human pageviews 74%」+ 进度条；超过 100% 写明「still recording」，因为 Phase 4 的暂停还没上，
 * 不能说会暂停（设计稿的「pauses at 200%」要等边缘真的会停才写）。
 * @param usage 本月与历史用量
 * @param meter 相对套餐量的进度；内测时为 null
 */
const UsageCard = ({ usage, meter }: { usage: Usage; meter: UsageMeter | null }) => {
  const intl = useIntl();
  const month = DateFormat.billingMonth(usage.month);
  return (
    <Card
      as="section"
      aria-label={intl.formatMessage({ id: 'billing.usage.label' })}
      className="flex min-w-0 flex-[2_1_420px] flex-col gap-3.5 p-5"
    >
      <div className="flex flex-wrap justify-between gap-2.5">
        <Kicker tone="muted">
          <FormattedMessage id="billing.usage.kicker" values={{ span: month.span }} />
        </Kicker>
        <span className="text-xs text-muted">
          <FormattedMessage id="billing.usage.resets" values={{ date: month.resets }} />
        </span>
      </div>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-display text-[32px] font-bold text-ink">{NumberFormat.int(usage.pageviews)}</span>
        {meter ? (
          <>
            <span className="text-sm text-muted">
              <FormattedMessage id="billing.usage.ofLimit" values={{ limit: NumberFormat.int(meter.limit) }} />
            </span>
            <span className={Cx.join('text-sm font-semibold', UsageTone.TEXT[meter.level])}>
              {/* 百分比按字符串传：原来是手拼的 `${pct}%`，没有千分位 */}
              <FormattedMessage id={meter.level === 'over' ? 'billing.usage.pctOver' : 'billing.usage.pct'} values={{ pct: String(meter.pct) }} />
            </span>
          </>
        ) : (
          <span className="text-sm text-muted">
            <FormattedMessage id="billing.usage.noLimit" />
          </span>
        )}
      </div>
      {meter ? <UsageMeterBar meter={meter} thick /> : null}
      <span className="text-[13px] text-muted">
        <FormattedMessage id="billing.usage.excluded" values={{ count: NumberFormat.int(usage.excluded_pageviews) }} />
      </span>
      {usage.sites.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[380px] border-collapse text-[13px]">
            <thead>
              <tr className="text-left font-mono text-[10px] tracking-[0.08em] text-muted">
                <th className="py-2 font-medium">
                  <FormattedMessage id="billing.usage.colSite" />
                </th>
                <th className="py-2 text-right font-medium">
                  <FormattedMessage id="billing.usage.colPageviews" />
                </th>
                <th className="py-2 text-right font-medium">
                  <FormattedMessage id="billing.usage.colShare" />
                </th>
              </tr>
            </thead>
            <tbody>
              {usage.sites.map((site) => (
                <tr key={site.site_id} className="border-t border-line">
                  <td className="py-[9px] text-ink">{site.name}</td>
                  <td className="py-[9px] text-right font-mono">{NumberFormat.int(site.pageviews)}</td>
                  <td className="py-[9px] text-right text-muted">
                    {usage.pageviews > 0 ? `${Math.round((site.pageviews / usage.pageviews) * 100)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <span className="text-[13px] text-muted">
          <FormattedMessage id="billing.usage.noSites" />
        </span>
      )}
    </Card>
  );
};

export default UsageCard;
