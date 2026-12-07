import { FormattedMessage, useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { Logo } from '@/components/Logo';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';

/** 认不出的地址：一句话 + 回首页 / 控制台。设计稿没画这一屏，沿用登录页的版式。文案在语言包 `common.notFound.*`。 */
const NotFound = () => {
  const intl = useIntl();
  return (
    <div className="bg-dot-grid flex min-h-screen flex-col">
      <div className="px-6 py-5">
        <Link to="/" aria-label={intl.formatMessage({ id: 'shell.header.homeLabel' }, { brand: SiteConfig.NAME })} className="no-underline">
          <Logo />
        </Link>
      </div>
      <main className="flex flex-auto items-center justify-center p-6">
        <Card className="flex w-full max-w-[420px] flex-col gap-3 p-8">
          <h1 className="m-0 font-display text-2xl font-bold text-ink">
            <FormattedMessage id="common.notFound.title" />
          </h1>
          <p className="m-0 text-sm text-muted">
            <FormattedMessage id="common.notFound.body" />
          </p>
          <div className="flex gap-4 text-sm">
            <Link to="/">
              <FormattedMessage id="common.notFound.home" />
            </Link>
            <Link to="/sites">
              <FormattedMessage id="common.notFound.sites" />
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default NotFound;
