import { Outlet, useLocation, useNavigate } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import BetaNoticeStrip from '@/layouts/ConsoleLayout/BetaNoticeStrip';
import NewSiteDialog from '@/layouts/ConsoleLayout/NewSiteDialog';
import Sidebar from '@/layouts/ConsoleLayout/Sidebar';
import TopStrip from '@/layouts/ConsoleLayout/TopStrip';
import { useStores } from '@/stores';

/**
 * 控制台外壳（设计稿 W0，照 museify 的 Sidebar + TopStrip）：左侧栏固定 280px，右边顶条 + 页面。
 * 窄于 841px（侧栏 280 + 内容最窄 560）时侧栏占满一行、内容换到下面，不做抽屉。原来靠 `flex-wrap` 自然折行；2026-12-08 侧栏改成
 * 宽屏 sticky + 一屏高后，折行点必须和「侧栏要不要单独滚动」是同一个判断，所以改成同一个媒体查询（`console-wide`）。
 *
 * 新建站点弹窗挂在这里：侧栏的「+ New site」在任何页面都能打开它。
 * 会话中途失效（任一接口 401 → `AuthStore.markSignedOut`）时，这里把人送去登录页并带回跳地址。
 *
 * 站点列表由外壳加载，所以「列表没加载出来」的提示 + 重试也放在外壳（顶条下面），而不是每个页面各判一次：
 * 侧栏、列表页、设置页都依赖这份列表，失败时它们各自只会是空的，原因与出路统一在这里给。
 */
const ConsoleLayout = observer(() => {
  const { auth, sites, billing } = useStores();
  const intl = useIntl();
  const navigate = useNavigate();
  const location = useLocation();
  const listError = sites.loaded ? null : sites.state.of('list').errorMsg;
  // 10k 通知条：只在通知期、没关过、且不在 Plan & usage（那里有完整的说明条）时出现
  const endsAt = auth.beta.phase === 'ending' ? auth.freeBetaEndsAt : null;
  const showBetaNotice = endsAt !== null && location.pathname !== '/billing' && !billing.isNoticeHidden(endsAt);

  useEffect(() => {
    void sites.ensureLoaded();
  }, [sites]);

  useEffect(() => {
    if (auth.resolved && !auth.isLoggedIn) {
      void navigate({ to: '/login', search: { redirect: location.href }, replace: true });
    }
  }, [auth.resolved, auth.isLoggedIn]);

  return (
    <div className="flex min-h-screen flex-col console-wide:flex-row">
      {/* 宽版式：整列 sticky、一屏高，只有侧栏中间的站点区滚动（设计稿 MainV2 .uv-side-col，2026-12-08）；窄版式堆在内容上面 */}
      <div className="min-w-0 shrink-0 border-b border-line bg-sunken console-wide:sticky console-wide:top-0 console-wide:h-screen console-wide:w-[280px] console-wide:border-r console-wide:border-b-0">
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopStrip />
        {showBetaNotice && endsAt ? <BetaNoticeStrip endsAt={endsAt} /> : null}
        {listError ? (
          <div className="px-8 pt-7">
            <Notice
              title={intl.formatMessage({ id: 'console.sitesLoadFailed' })}
              action={
                <Button kind="ghost" onClick={sites.load}>
                  <FormattedMessage id="common.tryAgain" />
                </Button>
              }
            >
              {listError}
            </Notice>
          </div>
        ) : null}
        <Outlet />
      </div>
      {sites.createOpen ? <NewSiteDialog /> : null}
    </div>
  );
});

export default ConsoleLayout;
