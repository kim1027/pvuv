import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Card } from '@/components/Card';

/**
 * 16c：选中漏斗的步骤还在算（长区间、新建或改过之后第一次看）。说在算什么、大概多久、可以走开；
 * 下面三条由长到短的骨架是步骤的样子。`FunnelsStore` 每 3 秒静默再问，算好就换成 16.2。
 */
export const FunnelComputing: React.FC<{ name: string; days: number }> = ({ name, days }) => (
  <Card as="section" role="status" data-screen-label="16c Computing" className="flex flex-col gap-3.5 p-6">
    <span className="text-[15px] font-semibold text-ink">
      <FormattedMessage id="funnels.computing.title" values={{ name, days }} />
    </span>
    <span className="text-[13px] leading-relaxed text-body">
      <FormattedMessage id="funnels.computing.body" />
    </span>
    <div aria-hidden="true" className="flex flex-col gap-2.5">
      {['100%', '42%', '12%'].map((width) => (
        <div key={width} className="skeleton h-[34px]" style={{ width }} />
      ))}
    </div>
  </Card>
);
