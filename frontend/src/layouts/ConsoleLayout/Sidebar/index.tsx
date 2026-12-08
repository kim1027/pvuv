import { useLocation, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Logo } from '@/components/Logo';
import { ReportSearch } from '@/core/report/report-search';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import { SitePages } from '@/core/site/site-pages';
import { Cx } from '@/core/ui/cx';
import PlanBlock from '@/layouts/ConsoleLayout/PlanBlock';
import { NavRow } from '@/layouts/ConsoleLayout/Sidebar/NavRow';
import { SiteFinderField } from '@/layouts/ConsoleLayout/Sidebar/SiteFinderField';
import { SiteNavList } from '@/layouts/ConsoleLayout/Sidebar/site-nav-list';
import { SiteTree } from '@/layouts/ConsoleLayout/Sidebar/SiteTree';
import { useStores } from '@/stores';

/** 中间滚动区的「把当前站点那一块滚进视野」（设计稿 SidebarV2 的 `reveal()`）。 */
class SiteNavScroll {
  /**
   * 当前站点排第一（A），所以进站点时这一步通常就是回到顶部；块比视口高时让站点行贴顶。
   * 直接改滚动区的 `scrollTop`，不用 `scrollIntoView`：那会连页面一起滚。
   */
  static reveal(box: HTMLElement | null): void {
    const block = box?.querySelector<HTMLElement>('[data-open-site]');
    if (!box || !block) return;
    const top = block.offsetTop;
    const height = block.offsetHeight;
    const view = box.clientHeight;
    if (height + 16 > view || top < box.scrollTop) {
      box.scrollTop = Math.max(0, top - 8);
      return;
    }
    if (top + height > box.scrollTop + view) box.scrollTop = top + height - view + 8;
  }
}

/**
 * 侧栏（设计稿 W0 SidebarV2，2026-12-08 用户「然后优化一下 sidebar 的 二级 menu 问题」→ 稿 →「确认」，Notes OPEN 24–26 全按建议）。
 *
 * 三段：顶部（Logo · New site · All sites）与底部（套餐块 · 安装指南 | 联系客服 一行两半）固定，中间 YOUR SITES 单独滚动
 * （细滚动条、两头各一条 line、`overscroll-contain` 不把滚动传给页面）。宽版式时外壳让整列 sticky、一屏高；窄于 841px 照旧堆在
 * 内容上面、不单独滚动（`console-wide` 变体，`tailwind.css`）。原来侧栏不单独滚动，站点一多当前站点的菜单与套餐块都被顶下去。
 *
 * 站点 ≥ 10 个时 YOUR SITES 上方出「Find a site」（`SiteNavList`）。当前站点排第一并展开（OPEN 24 → A）；
 * 进站点 / 换页时把中间滚动区拉回当前站点那一块。整个侧栏同一时刻只有一行是当前（`NavRow`）。
 *
 * 侧栏常驻，所以套餐与用量由这里第一次加载（`BillingStore.ensureLoaded`），Plan & usage 页进来时再刷新。
 * 页面清单来自 `SitePages`；报表页之间切换带上周期与筛选（`ReportSearch`）。
 */
const Sidebar = observer(() => {
  const { sites, billing } = useStores();
  const intl = useIntl();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const params = useParams({ strict: false }) as { siteId?: string };
  const currentPage = SitePages.current(pathname);
  // W3：筛选属于站点、跨报表保留；04 与设置页不吃这些参数（SiteTree 里按 page.report 决定带不带）
  const reportSearch = ReportSearch.parse(useSearch({ strict: false }) as Record<string, unknown>);
  const onList = pathname === '/sites' || pathname === '/sites/';
  // 筛选框里的字只活在侧栏里（不记住、不进 store）：它只过滤侧栏的视图
  const [query, setQuery] = useState('');
  const list = new SiteNavList(sites.sites, params.siteId, query);
  const openId = list.open?.site_id;
  const scrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    billing.ensureLoaded();
  }, [billing]);

  useEffect(() => {
    SiteNavScroll.reveal(scrollRef.current);
  }, [openId, currentPage.key]);

  const newSite = () => {
    sites.openCreate();
    if (!onList) void navigate({ to: '/sites' });
  };

  const help = 'min-w-0 flex-1 whitespace-nowrap rounded-input p-2 text-[13px] text-muted no-underline hover:bg-surface hover:text-ink';

  return (
    <aside data-screen-label="W0 Sidebar" className="flex h-full flex-col">
      <div className="flex shrink-0 flex-col gap-1.5 px-3.5 pt-[18px] pb-2.5">
        <Link
          to="/"
          aria-label={intl.formatMessage({ id: 'shell.header.homeLabel' }, { brand: SiteConfig.NAME })}
          className="px-2 pt-1 pb-3 no-underline"
        >
          <Logo />
        </Link>
        <button
          type="button"
          onClick={newSite}
          className="mb-1 flex cursor-pointer items-center gap-2.5 rounded-input border border-field px-3 py-2.5 text-left text-sm font-medium text-ink hover:border-brand"
        >
          <span aria-hidden="true" className="text-base leading-none text-brand-text">
            +
          </span>
          <FormattedMessage id="console.sidebar.newSite" />
        </button>
        <nav aria-label={intl.formatMessage({ id: 'console.sidebar.navLabel' })} className="flex flex-col">
          <NavRow to="/sites" current={onList} level="top">
            <span aria-hidden="true" className={Cx.join('w-4 text-center text-xs', !onList && 'text-muted')}>
              ▦
            </span>
            <FormattedMessage id="console.crumb.allSites" />
            {sites.loaded ? (
              <span className={Cx.join('ml-auto font-mono text-[11px]', !onList && 'text-muted')}>{sites.sites.length}</span>
            ) : null}
          </NavRow>
        </nav>
      </div>

      {list.findable ? <SiteFinderField value={query} onChange={setQuery} /> : null}
      <nav
        ref={scrollRef}
        aria-label={intl.formatMessage({ id: 'console.sidebar.sitesNavLabel' })}
        className={Cx.join(
          // relative：`SiteNavScroll.reveal` 读的 offsetTop 要相对这个滚动区，不然量到的是整列里的位置
          'relative flex flex-col gap-0.5 px-3.5 py-3',
          'console-wide:min-h-0 console-wide:flex-1 console-wide:overflow-y-auto console-wide:overscroll-contain',
          '[scrollbar-color:var(--uv-field)_transparent] [scrollbar-width:thin]',
          !list.findable && 'border-t border-line',
        )}
      >
        <span className="px-3 pb-1.5 font-mono text-[11px] tracking-[0.1em] text-muted">
          <FormattedMessage id="console.sidebar.yourSites" />
        </span>
        {/* 只有列表真的拿到了、而且是空的才说「没有站点」：加载中或加载失败时这么说是错的（失败的提示在外壳顶部） */}
        {sites.loaded && sites.sites.length === 0 ? (
          <span className="px-3 py-1 text-[12.5px] text-muted">
            <FormattedMessage id="console.sidebar.noSites" />
          </span>
        ) : null}
        {list.items.map((site) => {
          const open = site.site_id === openId;
          return (
            <div key={site.site_id} data-open-site={open ? '' : undefined}>
              <SiteTree site={site} open={open} currentPage={currentPage} search={reportSearch} />
            </div>
          );
        })}
        {list.noMatch ? (
          <div role="status" className="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-1.5 text-[12.5px] text-muted">
            <span className="max-w-full truncate">
              <FormattedMessage id="console.sidebar.findNoMatch" values={{ query: query.trim() }} />
            </span>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cursor-pointer font-semibold text-brand-text hover:text-brand-text-h"
            >
              <FormattedMessage id="console.sidebar.findReset" />
            </button>
          </div>
        ) : null}
      </nav>

      <div className="flex shrink-0 flex-col gap-2 border-t border-line px-3.5 pt-3 pb-3.5">
        <PlanBlock />
        {/* Flow v2：安装指南已有真页面（06），Help 改成 Contact support（没有帮助中心，就是一封邮件）。2026-12-08 并成一行两半，省出高度给中间 */}
        <div className="flex gap-0.5">
          <Link to="/docs/install-analytics-script" className={help}>
            <FormattedMessage id="console.sidebar.installGuide" />
          </Link>
          <a href={`mailto:${SiteConfig.SUPPORT_EMAIL}`} className={help}>
            <FormattedMessage id="console.sidebar.contactSupport" />
          </a>
        </div>
      </div>
    </aside>
  );
});

export default Sidebar;
