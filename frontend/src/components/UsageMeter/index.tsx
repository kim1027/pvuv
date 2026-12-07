import type React from 'react';
import { useIntl } from 'react-intl';
import { Cx } from '@/core/ui/cx';
import type { UsageLevel, UsageMeter } from '@/stores/billing/domain';

/**
 * 用量的状态色（设计稿 10 / W0 套餐块）：正常是链接紫，到 80% 琥珀，超过 100% 红。**判定色只给数据**（clean / bot…），这里不借。
 */
export class UsageTone {
  static readonly BAR: Readonly<Record<UsageLevel, string>> = { ok: 'bg-brand-text', near: 'bg-amber', over: 'bg-red' };
  /** 百分比文字：正常时退成 muted，只有要注意时才上色。 */
  static readonly TEXT: Readonly<Record<UsageLevel, string>> = { ok: 'text-muted', near: 'text-amber', over: 'text-red' };
}

/**
 * 用量进度条（侧栏套餐块 6px、Plan & usage 10px）。只在有上限时出现：内测期间没有上限，界面只报数、不画它。
 *
 * 读屏走一个视觉隐藏的原生 `<meter>`（语义最准，biome 也要求用原生元素）；看得见的是两层 span —— 原生 meter 的样式
 * 各浏览器要各写一套伪元素，且没法按用量档换色。
 * @param meter 本月用量相对套餐量
 * @param thick Plan & usage 页上的粗条
 */
export const UsageMeterBar: React.FC<{ meter: UsageMeter; thick?: boolean }> = ({ meter, thick }) => {
  const intl = useIntl();
  return (
    <>
      <meter className="sr-only" aria-label={intl.formatMessage({ id: 'common.usageMeter.label' })} min={0} max={meter.limit} value={meter.used} />
      <span aria-hidden="true" className={Cx.join('block w-full bg-line', thick ? 'h-2.5 rounded-[5px]' : 'h-1.5 rounded-[3px]')}>
        <span
          className={Cx.join('block h-full', thick ? 'rounded-[5px]' : 'rounded-[3px]', UsageTone.BAR[meter.level])}
          style={{ width: meter.width }}
        />
      </span>
    </>
  );
};
