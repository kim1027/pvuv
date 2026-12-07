import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { SiteConfig } from '@/core/site/config';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

/** 诚实边界的一张卡：等宽小标题 + 几条。 */
const BoundaryCard = ({ kicker, children }: { kicker: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-surface px-5 py-[18px]">
    <Kicker tone="muted">{kicker}</Kicker>
    {children}
  </div>
);

/**
 * 「Will I see AI crawlers like GPTBot in Uvmeter?」（设计稿 T4 `#boundary`，用户 2026-12-07「爬虫页写明不执行脚本的爬虫不进报表」）：
 * 一段直说「多半看不到」，两张卡分开「看得到并单列的」与「根本看不到的」，再指去服务器 / CDN 日志。
 * 说「most」不说「all」：公开来源说主要的 AI 爬虫不执行 JavaScript（选词存档 §3），但不是每一个。字在语言包 `tools.crawlers.boundary.*`。
 */
const BoundarySection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  const list = 'm-0 flex flex-col gap-2 pl-[18px] text-sm leading-relaxed';
  return (
    <section id="boundary" className="flex flex-col gap-[18px] border-t border-line pt-10">
      <div className="flex max-w-[860px] flex-col gap-2.5">
        <ToolHeading>{intl.formatMessage({ id: 'tools.crawlers.boundary.title' }, brand)}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">{intl.formatMessage({ id: 'tools.crawlers.boundary.text' }, brand)}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-3.5">
        <BoundaryCard kicker={intl.formatMessage({ id: 'tools.crawlers.boundary.sees' }, brand)}>
          <ul className={list}>
            <li>{intl.formatMessage({ id: 'tools.crawlers.boundary.sees.crawlers' }, brand)}</li>
            <li>{intl.formatMessage({ id: 'tools.crawlers.boundary.sees.bots' })}</li>
          </ul>
        </BoundaryCard>
        <BoundaryCard kicker={intl.formatMessage({ id: 'tools.crawlers.boundary.misses' }, brand)}>
          <ul className={list}>
            <li>
              <FormattedMessage id="tools.crawlers.boundary.misses.noJs" />
            </li>
            <li>{intl.formatMessage({ id: 'tools.crawlers.boundary.misses.files' })}</li>
          </ul>
          <p className="m-0 text-[13px] leading-relaxed text-muted">{intl.formatMessage({ id: 'tools.crawlers.boundary.logs' }, brand)}</p>
        </BoundaryCard>
      </div>
    </section>
  );
};

export default BoundarySection;
