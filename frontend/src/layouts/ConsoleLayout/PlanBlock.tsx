import { useLocation } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Tag } from '@/components/Tag';
import { UsageMeterBar, UsageTone } from '@/components/UsageMeter';
import { PlanCatalog } from '@/core/billing/plan-catalog';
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
 *
 * 矮窗口（宽版式、窗口高度 < 720px，`console-short` 变体；Notes OPEN 26，2026-12-08 用户「确认」按建议）：整块收成一行
 * （设计稿 SidebarV2 / KitV2 12b），仍是去 Plan & usage 的链接——计量套餐「Free plan」+ 右侧百分比（颜色同上）；内测「BETA Free」+
 * 右侧「No limits」，通知期换成蓝字「Ends <date>」。完整的句子进 title。两种形态都渲染、由媒体查询切换（不用脚本量窗口高度），
 * 藏起来的那个是 display:none，读屏与 Tab 都跳过它。
 */
const PlanBlock = observer(() => {
  const { auth, billing } = useStores();
  const { pathname } = useLocation();
  const intl = useIntl();
  const plan = billing.plan;
  const usage = billing.usage;
  if (!plan || !usage) return null;

  const beta = auth.beta;
  const current = pathname === '/billing';
  const ground = current ? 'bg-surface' : 'bg-transparent';
  const box = Cx.join(
    'flex flex-col rounded-btn border border-line p-3 text-left no-underline hover:border-brand console-short:hidden',
    ground,
  );
  // 一行的形态：38px 高、圆角 10（KitV2 12b）
  const mini = Cx.join(
    'hidden items-center justify-between gap-2 rounded-input border border-line px-3 py-[9px] no-underline hover:border-brand console-short:flex',
    ground,
  );
  const used = NumberFormat.int(usage.pageviews);

  if (beta.on) {
    const ending = beta.phase === 'ending';
    const lastLine = ending
      ? intl.formatMessage({ id: 'console.plan.betaEnds' }, { date: beta.endsText })
      : intl.formatMessage({ id: 'console.plan.betaNoLimits' });
    return (
      <>
        <Link to="/billing" aria-current={current ? 'page' : undefined} className={Cx.join(box, 'gap-1.5')}>
          <span className="flex w-full items-center justify-between gap-2">
            <BetaFree />
            <span className="text-xs text-brand-text">
              <FormattedMessage id="console.crumb.billing" />
            </span>
          </span>
          <span className="text-xs text-body">
            <FormattedMessage id="console.plan.betaUsed" values={{ used }} />
          </span>
          <span className={Cx.join('text-[11px]', ending ? 'text-blue' : 'text-muted')}>{lastLine}</span>
        </Link>
        <Link
          to="/billing"
          aria-current={current ? 'page' : undefined}
          title={`${intl.formatMessage({ id: 'console.plan.betaUsed' }, { used })} · ${lastLine}`}
          className={mini}
        >
          <BetaFree />
          <span className={Cx.join('truncate text-xs', ending ? 'text-blue' : 'text-muted')}>
            {ending ? (
              <FormattedMessage id="console.plan.betaEndsShort" values={{ date: beta.endsText }} />
            ) : (
              <FormattedMessage id="console.plan.betaNoLimitsShort" />
            )}
          </span>
        </Link>
      </>
    );
  }

  const meter = billing.meter;
  if (!meter) return null;
  const amount = `${used} / ${NumberFormat.int(meter.limit)}`;
  return (
    <>
      <Link to="/billing" aria-current={current ? 'page' : undefined} className={Cx.join(box, 'gap-2')}>
        <span className="flex w-full items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-ink">
            <FormattedMessage id="console.plan.name" values={{ plan: plan.name }} />
          </span>
          <span className="text-xs text-brand-text">
            <FormattedMessage id="console.crumb.billing" />
          </span>
        </span>
        <span className="flex w-full justify-between text-xs">
          <span className="text-body">{amount}</span>
          <span className={UsageTone.TEXT[meter.level]}>{meter.pct}%</span>
        </span>
        <UsageMeterBar meter={meter} />
        <span className="text-[11px] text-muted">
          <FormattedMessage id="console.plan.meterLabel" />
        </span>
      </Link>
      <Link
        to="/billing"
        aria-current={current ? 'page' : undefined}
        title={`${amount} · ${intl.formatMessage({ id: 'console.plan.meterLabel' })}`}
        className={mini}
      >
        <span className="truncate text-[13px] font-semibold text-ink">
          <FormattedMessage id="console.plan.name" values={{ plan: plan.name }} />
        </span>
        <span className={Cx.join('text-xs font-semibold', UsageTone.TEXT[meter.level])}>{meter.pct}%</span>
      </Link>
    </>
  );
});

/** BETA 胶囊 +「Free」：完整与一行两种形态共用。套餐名不译，取目录（就是「Free」）。 */
const BetaFree = () => (
  <span className="inline-flex items-center gap-2">
    <Tag tone="brand">
      <FormattedMessage id="console.plan.beta" />
    </Tag>
    <span className="text-[13px] font-semibold text-ink">{PlanCatalog.free().name}</span>
  </span>
);

export default PlanBlock;
