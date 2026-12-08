import type React from 'react';
import { useIntl } from 'react-intl';
import { FindField } from '@/components/FindField';

/**
 * 「Find a site」筛选框（设计稿 W0 SidebarV2 + KitV2 12b，Notes OPEN 25，2026-12-08 用户「确认」按建议）。
 *
 * 只有站点 ≥ 10 个时由侧栏放出来（`SiteNavList.findable`），夹在顶部区与站点滚动区之间、不随列表滚走。
 * 框本身是共用的 `FindField`（11.1 的「Find a page」同一个）；这里只给侧栏的留白与文案。
 * 框里的字不记住（刷新即空），由侧栏持有；它只过滤侧栏列表，不改站点数据。
 *
 * @param value 框里的原文
 * @param onChange 输入或清空时给出新值
 */
export const SiteFinderField: React.FC<{ value: string; onChange: (value: string) => void }> = ({ value, onChange }) => {
  const intl = useIntl();
  return (
    <search className="block shrink-0 border-t border-line px-3.5 pt-3 pb-0.5">
      <FindField
        value={value}
        onChange={onChange}
        label={intl.formatMessage({ id: 'console.sidebar.findSite' })}
        clearLabel={intl.formatMessage({ id: 'console.sidebar.findClear' })}
      />
    </search>
  );
};
