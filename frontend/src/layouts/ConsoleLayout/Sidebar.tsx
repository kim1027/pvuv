import { Link, useLocation, useNavigate, useParams } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { Logo } from '@/components/Logo';
import { SiteConfig } from '@/core/site/config';
import { Cx } from '@/core/ui/cx';
import PlanBlock from '@/layouts/ConsoleLayout/PlanBlock';
import { useStores } from '@/stores';

/**
 * 侧栏（设计稿 W0 Sidebar，2026-12-02 产品负责人「侧边栏宽度放大」→ 280px）：
 * Logo · 「+ New site」· All sites · 你的站点（当前站点展开 Dashboard / Settings & code）· 底部套餐块（`PlanBlock`）· Install guide / Contact support。
 *
 * 侧栏常驻，所以套餐与用量由这里第一次加载（`BillingStore.ensureLoaded`），Plan & usage 页进来时再刷新。
 */
const Sidebar = observer(() => {
  const { sites, billing } = useStores();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const params = useParams({ strict: false }) as { siteId?: string };
  const onSettings = pathname.endsWith('/settings');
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
      <Link to="/" aria-label={`${SiteConfig.NAME} home`} className="px-2 pt-1 pb-4 no-underline">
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
        New site
      </button>

      <nav aria-label="Console" className="flex flex-col gap-0.5">
        <Link
          to="/sites"
          aria-current={onList ? 'page' : undefined}
          className={Cx.join(row, 'no-underline', onList ? 'bg-surface font-semibold text-ink' : 'font-medium text-body')}
        >
          <span aria-hidden="true" className="w-4 text-center text-xs text-muted">
            ▦
          </span>
          All sites
          {sites.loaded ? <span className="ml-auto font-mono text-[11px] text-muted">{sites.sites.length}</span> : null}
        </Link>
      </nav>

      <div className="mx-1.5 my-2.5 h-px bg-line" />
      <span className="px-3 pt-1 pb-1.5 font-mono text-[10px] tracking-[0.12em] text-muted">YOUR SITES</span>
      {/* 只有列表真的拿到了、而且是空的才说「没有站点」：加载中或加载失败时这么说是错的（失败的提示在外壳顶部） */}
      {sites.loaded && sites.sites.length === 0 ? <span className="px-3 py-1 text-[12.5px] text-muted">No sites yet</span> : null}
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
              <div className="flex flex-col gap-0.5 pb-1.5 pl-3">
                <Link
                  to="/sites/$siteId"
                  params={{ siteId: site.site_id }}
                  aria-current={!onSettings ? 'page' : undefined}
                  className={Cx.join('rounded-lg px-3 py-[7px] text-[13px] no-underline', !onSettings ? 'text-brand-text' : 'text-muted')}
                >
                  Dashboard
                </Link>
                <Link
                  to="/sites/$siteId/settings"
                  params={{ siteId: site.site_id }}
                  aria-current={onSettings ? 'page' : undefined}
                  className={Cx.join('rounded-lg px-3 py-[7px] text-[13px] no-underline', onSettings ? 'text-brand-text' : 'text-muted')}
                >
                  Settings &amp; code
                </Link>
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
            Install guide
          </Link>
          <a href={`mailto:${SiteConfig.SUPPORT_EMAIL}`} className={Cx.join(row, 'text-[13px] text-muted no-underline')}>
            Contact support
          </a>
        </div>
      </div>
    </aside>
  );
});

export default Sidebar;
