import type React from 'react';
import { useId } from 'react';
import { useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { CopyButton } from '@/components/CopyButton';

interface ResultBoxProps {
  /** 等宽小标题（设计稿 T1：YOUR LINK）。 */
  label: string;
  /** 工具算出来的结果；null = 还不能出（显示 `waiting`，复制按钮变暗）。 */
  value: string | null;
  /** 还不能出结果时说还差什么（设计稿：「Add utm_campaign to finish the link.」）。也是复制按钮变暗的理由，挂在它的 `aria-describedby` 上。 */
  waiting: React.ReactNode;
  /** 复制按钮的字。 */
  copyLabel: string;
  /** 复制成功的 toast。 */
  copiedMessage: string;
  /** 复制按钮旁边的次要操作（「Clear」）与一句说明。 */
  children?: React.ReactNode;
}

/**
 * 工具页的结果框（KitV2 09 ResultBox，2026-12-07，UTM 生成器起）：结果放在深色代码块里（两种模式都深色，挂 `theme-dark`，同 `CodeSnippet`），
 * 下面是这一屏唯一的主按钮「复制」（`CopyButton`：还不能复制时变暗并 `aria-disabled`，2026-12-07 抽出给计算器共用）。
 * 结果还没出来时是虚线框 + 还差什么。结果区是 `aria-live="polite"`：边填边变，读屏能听到新的链接。
 */
export const ResultBox: React.FC<ResultBoxProps> = ({ label, value, waiting, copyLabel, copiedMessage, children }) => {
  const intl = useIntl();
  const waitId = useId();

  return (
    <div className="flex flex-col gap-2.5">
      <Kicker tone="muted">{label}</Kicker>
      {value ? (
        <output
          aria-live="polite"
          className="theme-dark block min-h-[76px] rounded-[12px] border border-line bg-code p-3.5 font-mono text-[13px] leading-relaxed break-all text-code-ink"
        >
          {value}
        </output>
      ) : (
        <div id={waitId} className="min-h-[76px] rounded-[12px] border border-dashed border-field p-3.5 text-[13px] leading-relaxed text-muted">
          {waiting}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <CopyButton
          value={value}
          label={copyLabel}
          copiedMessage={copiedMessage}
          failedMessage={intl.formatMessage({ id: 'tools.resultBox.copyFailed' })}
          describedBy={waitId}
        />
        {children}
      </div>
    </div>
  );
};
