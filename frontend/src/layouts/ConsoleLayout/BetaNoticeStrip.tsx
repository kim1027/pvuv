import { observer } from 'mobx-react';
import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { FreeBeta } from '@/core/billing/free-beta';
import { useStores } from '@/stores';

/**
 * 内测通知期的控制台通知条（设计稿 10k · console strip，2026-12-04 产品负责人「提前一个月告诉用户」+「不发邮件」）：
 * 不发邮件，所以「提前一个月」全靠界面 —— 除 Plan & usage（那里有完整的说明条）外，控制台每一页顶部都写出结束日。
 * 可以关掉（✕，记在这个浏览器上；结束日改了会重新出现），侧栏套餐块的日期照常在。
 *
 * 显不显示由外壳编排（阶段、所在页面、关没关过）；这里只管长相与关掉。
 * @param endsAt 结束时刻（关掉的记录按它存）
 */
const BetaNoticeStrip = observer(({ endsAt }: { endsAt: string }) => {
  const { auth, billing } = useStores();
  const intl = useIntl();
  return (
    <div role="status" className="mx-8 mt-4 flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 rounded-btn bg-blue-bg py-2.5 pr-2.5 pl-3.5">
      <span className="text-[13px] leading-normal text-body">
        <FormattedMessage
          id="console.betaStrip.text"
          values={{
            date: auth.beta.endsText,
            after: FreeBeta.afterText(intl, billing.plan),
            blue: (chunks: React.ReactNode[]) => <strong className="text-blue">{chunks}</strong>,
          }}
        />
      </span>
      <span className="inline-flex items-center gap-2.5">
        <Link to="/billing" className="text-[13px] font-semibold text-brand-text no-underline hover:underline">
          <FormattedMessage id="console.betaStrip.link" />
        </Link>
        <button
          type="button"
          aria-label={intl.formatMessage({ id: 'console.betaStrip.hide' })}
          onClick={() => billing.hideNotice(endsAt)}
          className="grid size-7 cursor-pointer place-items-center rounded-lg text-xs text-muted hover:bg-raised hover:text-ink"
        >
          ✕
        </button>
      </span>
    </div>
  );
});

export default BetaNoticeStrip;
