import { Link, useLocation } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { Tag } from '@/components/Tag';
import { UsageMeterBar, UsageTone } from '@/components/UsageMeter';
import { NumberFormat } from '@/core/format/number-format';
import { Cx } from '@/core/ui/cx';
import { useStores } from '@/stores';

/**
 * 侧栏底部的套餐块（设计稿 W0 SidebarV2），整块是去 Plan & usage 的链接。
 *
 * - 内测（10j / 10k）：BETA 胶囊 +「Free」、本月真人 pageview 的数字、最后一行「No limits during the beta」；
 *   通知期最后一行换成蓝字「Beta ends <date>, then Free」—— 控制台通知条被关掉以后，日期仍然在这里。没有进度条：没有上限可比。
 * - 其余：「<套餐> plan」、`用量 / 上限` 与百分比、进度条（80% 琥珀、超过 100% 红）。
 *
 * 套餐与用量没加载到（加载中 / 失败）时整块不画：侧栏不是报错的地方，Plan & usage 页有失败提示与重试。
 */
const PlanBlock = observer(() => {
  const { auth, billing } = useStores();
  const { pathname } = useLocation();
  const plan = billing.plan;
  const usage = billing.usage;
  if (!plan || !usage) return null;

  const beta = auth.beta;
  const current = pathname === '/billing';
  const box = Cx.join(
    'flex flex-col rounded-btn border border-line p-3 text-left no-underline hover:border-brand',
    current ? 'bg-surface' : 'bg-transparent',
  );
  const used = NumberFormat.int(usage.pageviews);

  if (beta.on) {
    const ending = beta.phase === 'ending';
    return (
      <Link to="/billing" aria-current={current ? 'page' : undefined} className={Cx.join(box, 'gap-1.5')}>
        <span className="flex w-full items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <Tag tone="brand">Beta</Tag>
            <span className="text-[13px] font-semibold text-ink">Free</span>
          </span>
          <span className="text-xs text-brand-text">Plan &amp; usage</span>
        </span>
        <span className="text-xs text-body">{used} human pageviews this month</span>
        <span className={Cx.join('text-[11px]', ending ? 'text-blue' : 'text-muted')}>
          {ending ? `Beta ends ${beta.endsText}, then Free` : 'No limits during the beta'}
        </span>
      </Link>
    );
  }

  const meter = billing.meter;
  if (!meter) return null;
  return (
    <Link to="/billing" aria-current={current ? 'page' : undefined} className={Cx.join(box, 'gap-2')}>
      <span className="flex w-full items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-ink">{plan.name} plan</span>
        <span className="text-xs text-brand-text">Plan &amp; usage</span>
      </span>
      <span className="flex w-full justify-between text-xs">
        <span className="text-body">
          {used} / {NumberFormat.int(meter.limit)}
        </span>
        <span className={UsageTone.TEXT[meter.level]}>{meter.pct}%</span>
      </span>
      <UsageMeterBar meter={meter} />
      <span className="text-[11px] text-muted">Human pageviews this month</span>
    </Link>
  );
});

export default PlanBlock;
