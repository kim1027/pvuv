import { useLocation, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Logo } from '@/components/Logo';
import { ReportSearch, type ReportSearchState } from '@/core/report/report-search';
import { SiteConfig } from '@/core/site/config';
import { type SitePage, SitePages } from '@/core/site/site-pages';
import { Cx } from '@/core/ui/cx';
import PlanBlock from '@/layouts/ConsoleLayout/PlanBlock';
import { useStores } from '@/stores';

/**
 * 侧栏（设计稿 W0 Sidebar，2026-12-02 产品负责人「侧边栏宽度放大」→ 280px）：
 * Logo · 「+ New site」· All sites · 你的站点 · 底部套餐块（`PlanBlock`）· Install guide / Contact support。
 * 当前站点展开 ANALYTICS（Overview · Pages · Sources · Audience · Traffic quality）· CONVERSIONS（Goals；Funnels、Retention
 * 随第 4、5 期加）· 分隔线 · Settings & code（设计稿 SidebarV2，2026-12-04 站点报表结构；页面清单在 `SitePages`）。
 *
 * 侧栏常驻，所以套餐与用量由这里第一次加载（`BillingStore.ensureLoaded`），Plan & usage 页进来时再刷新。
 */
const Sidebar = observer(() => {
  const { sites, billing } = useStores();
  const intl = useIntl();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const params = useParams({ strict: false }) as { siteId?: string };
  const currentPage = SitePages.current(pathname);
  // 在报表之间切换时带上周期与筛选（W3：筛选属于站点、跨报表保留）；04 与设置页不吃这些参数
  const reportSearch = ReportSearch.parse(useSearch({ strict: false }) as Record<string, unknown>);
  const onList = pathname === '/sites' || pathname === '/sites/';

  useEffect(() => {
    billing.ensureLoaded();
  }, [billing]);

  const newSite = () => {
    sites.openCreate();
    if (!onList) void navigate({ to: '/sites' });
  };

  const row = 'flex w-full cursor-pointer items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-sm hover:bg-surface';

  return (
    <aside data-screen-label="W0 Sidebar" className="sticky top-0 flex min-h-screen flex-col gap-1.5 px-3.5 py-[18px]">
      <Link to="/" aria-label={intl.formatMessage({ id: 'shell.header.homeLabel' }, { brand: SiteConfig.NAME })} className="px-2 pt-1 pb-4 no-underline">
        <Logo />
      </Link>
      <button
        type="button"
        onClick={newSite}
        className="mb-2 flex cursor-pointer items-center gap-2.5 rounded-input border border-field px-3 py-2.5 text-left text-sm font-medium text-ink hover:border-brand"
      >
        <span aria-hidden="true" className="text-base leading-none text-brand-text">
          +
        </span>
        <FormattedMessage id="console.sidebar.newSite" />
      </button>

      <nav aria-label={intl.formatMessage({ id: 'console.sidebar.navLabel' })} className="flex flex-col gap-0.5">
        <Link
          to="/sites"
          aria-current={onList ? 'page' : undefined}
          className={Cx.join(row, 'no-underline', onList ? 'bg-surface font-semibold text-ink' : 'font-medium text-body')}
        >
          <span aria-hidden="true" className="w-4 text-center text-xs text-muted">
            ▦
          </span>
          <FormattedMessage id="console.crumb.allSites" />
          {sites.loaded ? <span className="ml-auto font-mono text-[11px] text-muted">{sites.sites.length}</span> : null}
        </Link>
      </nav>

      <div className="mx-1.5 my-2.5 h-px bg-line" />
      <span className="px-3 pt-1 pb-1.5 font-mono text-[10px] tracking-[0.12em] text-muted">
        <FormattedMessage id="console.sidebar.yourSites" />
      </span>
      {/* 只有列表真的拿到了、而且是空的才说「没有站点」：加载中或加载失败时这么说是错的（失败的提示在外壳顶部） */}
      {sites.loaded && sites.sites.length === 0 ? (
        <span className="px-3 py-1 text-[12.5px] text-muted">
          <FormattedMessage id="console.sidebar.noSites" />
        </span>
      ) : null}
      {sites.sites.map((site) => {
        const current = site.site_id === params.siteId;
        const domain =
          site.allowed_domains.length > 1 ? `${site.allowed_domains[0]} +${site.allowed_domains.length - 1}` : site.allowed_domains[0];
        return (
          <div
            key={site.site_id}
            className={Cx.join('flex flex-col gap-0.5 rounded-btn', current && 'border border-line bg-surface p-0.5')}
          >
            <Link
              to="/sites/$siteId"
              params={{ siteId: site.site_id }}
              className="flex w-full flex-col items-start gap-0.5 rounded-input px-3 py-2 no-underline hover:bg-surface"
            >
              <span className={Cx.join('max-w-full truncate text-sm text-ink', current ? 'font-semibold' : 'font-medium')}>
                {site.name}
              </span>
              <span className="max-w-full truncate text-xs text-muted">{domain}</span>
            </Link>
            {current ? (
              <div className="flex flex-col gap-px pb-1.5 pl-3">
                <span className="px-3 pt-1.5 pb-1 font-mono text-[9.5px] tracking-[0.12em] text-muted">
                  <FormattedMessage id="console.sidebar.analytics" />
                </span>
                {SitePages.group('ANALYTICS').map((item) => (
                  <SitePageLink key={item.key} page={item} siteId={site.site_id} active={item.key === currentPage.key} search={reportSearch} />
                ))}
                <span className="px-3 pt-2.5 pb-1 font-mono text-[9.5px] tracking-[0.12em] text-muted">
                  <FormattedMessage id="console.sidebar.conversions" />
                </span>
                {SitePages.group('CONVERSIONS').map((item) => (
                  <SitePageLink key={item.key} page={item} siteId={site.site_id} active={item.key === currentPage.key} search={reportSearch} />
                ))}
                <div className="mx-3 my-1.5 h-px bg-line2" />
                <SitePageLink page={SitePages.of('settings')} siteId={site.site_id} active={currentPage.key === 'settings'} />
              </div>
            ) : null}
          </div>
        );
      })}

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <PlanBlock />
        {/* Flow v2：安装指南已有真页面（06），Help 改成 Contact support（没有帮助中心，就是一封邮件） */}
        <div className="flex flex-col gap-0.5">
          <Link to="/docs/install-analytics-script" className={Cx.join(row, 'text-[13px] text-muted no-underline')}>
            <FormattedMessage id="console.sidebar.installGuide" />
          </Link>
          <a href={`mailto:${SiteConfig.SUPPORT_EMAIL}`} className={Cx.join(row, 'text-[13px] text-muted no-underline')}>
            <FormattedMessage id="console.sidebar.contactSupport" />
          </a>
        </div>
      </div>
    </aside>
  );
});

/**
 * 当前站点下的一页。报表页（11–14）带上周期与筛选；04 与设置页不带（它们不认这些参数，带了地址也是噪音）。
 */
const SitePageLink: React.FC<{ page: SitePage; siteId: string; active: boolean; search?: ReportSearchState }> = ({
  page,
  siteId,
  active,
  search,
}) => (
  <Link
    to={page.to}
    params={{ siteId }}
    search={page.report && search ? (search as never) : undefined}
    aria-current={active ? 'page' : undefined}
    className={Cx.join(
      'rounded-lg px-3 py-[6px] text-[13px] no-underline hover:text-ink',
      active ? 'font-semibold text-brand-text' : 'text-muted',
    )}
  >
    <FormattedMessage {...page.label} />
  </Link>
);

export default Sidebar;
