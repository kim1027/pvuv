import type React from 'react';
import { useIntl } from 'react-intl';
import { Tag } from '@/components/Tag';

/**
 * 场景里的一行示例数字（设计稿 T2 / T3 场景右栏）：蓝色 SAMPLE 标签 + 等宽数字。示意数字必须标出来（`docs/standards/seo-geo.md` 第 4 条），
 * 标签与数字在同一行、进 `.md`（读者不看图也知道这是示例）。
 */
const SampleLine: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const intl = useIntl();
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Tag>{intl.formatMessage({ id: 'tools.common.sample' })}</Tag>
      <span className="font-mono text-[13px] text-ink">{children}</span>
    </div>
  );
};

export default SampleLine;
