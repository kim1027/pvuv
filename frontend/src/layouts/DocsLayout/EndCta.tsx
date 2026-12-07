import { observer } from 'mobx-react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import EntryLink from '@/layouts/PublicLayout/EntryLink';
import { useStores } from '@/stores';

/**
 * 指南结尾的一张卡（设计稿 06）：访客「Ready to see your own traffic?」→ 登录；已登录「Your dashboard is one paste away」→ 站点列表。
 * 这一页唯一的主按钮。文案在语言包 `docs.endCta.*`；免费额度的数取 `PlanCatalog`。
 */
const EndCta = observer(() => {
  const { auth } = useStores();
  const intl = useIntl();
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-line bg-surface p-6">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
        <span className="font-display text-xl font-bold text-ink">
          {intl.formatMessage({ id: auth.isLoggedIn ? 'docs.endCta.titleSignedIn' : 'docs.endCta.title' })}
        </span>
        <span className="text-sm text-muted">
          <FormattedMessage id="docs.endCta.text" values={{ pageviews: PlanCatalog.pageviewsText(intl, PlanCatalog.free()) }} />
        </span>
      </div>
      <EntryLink
        className={`${ButtonStyle.of('primary', 'l')} no-underline hover:text-on-brand`}
        signedIn={intl.formatMessage({ id: 'docs.endCta.signedIn' })}
      >
        <FormattedMessage id="docs.endCta.start" />
      </EntryLink>
    </section>
  );
});

export default EndCta;
