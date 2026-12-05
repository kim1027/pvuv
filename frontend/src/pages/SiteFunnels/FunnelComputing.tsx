import type React from 'react';
import { Card } from '@/components/Card';

/**
 * 16c：选中漏斗的步骤还在算（长区间、新建或改过之后第一次看）。说在算什么、大概多久、可以走开；
 * 下面三条由长到短的骨架是步骤的样子。`FunnelsStore` 每 3 秒静默再问，算好就换成 16.2。
 */
export const FunnelComputing: React.FC<{ name: string; days: number }> = ({ name, days }) => (
  <Card as="section" role="status" data-screen-label="16c Computing" className="flex flex-col gap-3.5 p-6">
    <span className="text-[15px] font-semibold text-ink">
      Working out {name} over {days} days…
    </span>
    <span className="text-[13px] leading-relaxed text-body">
      Following every visitor through the steps takes a moment for long ranges — usually under 20 seconds. You can leave this page; it’ll be
      ready when you’re back, and the next time is instant.
    </span>
    <div aria-hidden="true" className="flex flex-col gap-2.5">
      {['100%', '42%', '12%'].map((width) => (
        <div key={width} className="skeleton h-[34px]" style={{ width }} />
      ))}
    </div>
  </Card>
);
