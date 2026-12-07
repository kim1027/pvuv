import type React from 'react';
import { type MessageDescriptor, useIntl } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { SiteConfig } from '@/core/site/config';
import ClosingBand from '@/layouts/PublicLayout/ClosingBand';

/**
 * 工具页收尾横幅（设计稿 T1–T4 同一种 `ClosingBand`）：标题与一句话由各页给，按钮字共用 `tools.common.closingAction`。
 * 那句话里的参数四页一样：`{brand}` 与免费档额度 `{pageviews}`（`PlanCatalog` 格式化好，不在语言包里手写数字），所以在这里给一次。
 *
 * @param title 收尾标题（语言包 key）
 * @param text 收尾那句话（语言包 key，可用 `{brand}` / `{pageviews}`）
 */
const ToolClosing: React.FC<{ title: MessageDescriptor; text: MessageDescriptor }> = ({ title, text }) => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <ClosingBand
      title={intl.formatMessage(title, brand)}
      text={intl.formatMessage(text, { ...brand, pageviews: PlanCatalog.pageviewsText(intl, PlanCatalog.free()) })}
      action={intl.formatMessage({ id: 'tools.common.closingAction' })}
    />
  );
};

export default ToolClosing;
