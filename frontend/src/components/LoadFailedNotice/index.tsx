import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import type { DashboardFailure } from '@/stores/dashboard';

/**
 * 统计「没加载出来」（设计稿 04c，报表 11–14 同一句）：说清是哪种失败、数据没事、采集照常，给重试。
 * `unreachable` = 服务器没及时响应（重试多半有用）；`server` = 服务器答了但出错，不能也说成「没响应」。
 */
export const LoadFailedNotice: React.FC<{ title: string; failure: DashboardFailure | null; onRetry: () => void }> = ({
  title,
  failure,
  onRetry,
}) => (
  <Notice
    title={title}
    action={
      <Button kind="ghost" onClick={onRetry}>
        <FormattedMessage id="common.tryAgain" />
      </Button>
    }
  >
    <FormattedMessage id={failure === 'unreachable' ? 'common.loadFailed.unreachable' : 'common.loadFailed.server'} />
  </Notice>
);
