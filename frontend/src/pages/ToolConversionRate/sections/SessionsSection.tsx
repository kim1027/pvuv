import { FormattedMessage, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { SiteConfig } from '@/core/site/config';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

/**
 * 「Should I divide by visitors or sessions?」（设计稿 T3 `#visitors-or-sessions`）：左边两段讲按人还是按会话除、Uvmeter 按人；
 * 右边一块 WHERE BOTS COME IN（机器人怎样把转化率往两个方向带偏、Uvmeter 怎样排除）。这是这一页和普通计算器站不一样的地方。
 */
const SessionsSection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id="visitors-or-sessions" className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
        <ToolHeading>{intl.formatMessage({ id: 'tools.rate.sessions.title' })}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage({ id: 'tools.rate.sessions.p1' })}</p>
        <p className="m-0 text-[15px] leading-[1.7]">
          <FormattedMessage id="tools.rate.sessions.p2" values={brand} />
        </p>
      </div>
      <aside className="flex min-w-0 flex-[1_1_360px] flex-col gap-3 rounded-[14px] border border-line bg-surface p-5">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.rate.sessions.bots.kicker' })}</Kicker>
        <p className="m-0 text-sm leading-[1.65]">{intl.formatMessage({ id: 'tools.rate.sessions.bots.p1' })}</p>
        <p className="m-0 text-sm leading-[1.65]">
          <FormattedMessage id="tools.rate.sessions.bots.p2" values={brand} />
        </p>
      </aside>
    </section>
  );
};

export default SessionsSection;
