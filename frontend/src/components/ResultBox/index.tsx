import { observer } from 'mobx-react';
import type React from 'react';
import { useId } from 'react';
import { useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { Clipboard } from '@/core/ui/clipboard';
import { Cx } from '@/core/ui/cx';
import { useStores } from '@/stores';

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
 * 下面是这一屏唯一的主按钮「复制」。结果还没出来时是虚线框 + 还差什么，主按钮变暗并 `aria-disabled`
 * —— 不用 `disabled`：禁用的按钮拿不到焦点，读屏用户就听不到它为什么不能按。
 *
 * 复制成功报 toast（成功用 toast，是本站规则）；剪贴板不可用时提示手动选中复制，不假装成功（`Clipboard`）。
 * 结果区是 `aria-live="polite"`：边填边变，读屏能听到新的链接。
 */
export const ResultBox: React.FC<ResultBoxProps> = observer(({ label, value, waiting, copyLabel, copiedMessage, children }) => {
  const { ui } = useStores();
  const intl = useIntl();
  const waitId = useId();
  const copy = async () => {
    if (!value) return;
    const copied = await Clipboard.write(value);
    ui.toast(copied ? copiedMessage : intl.formatMessage({ id: 'tools.resultBox.copyFailed' }));
  };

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
        <button
          type="button"
          onClick={copy}
          aria-disabled={value ? undefined : true}
          aria-describedby={value ? undefined : waitId}
          // 变暗写成 aria-disabled: 变体：变体类排在普通类之后，才压得住 ButtonStyle 里的 cursor-pointer 与悬停色
          className={Cx.join(
            ButtonStyle.of('primary', 'l'),
            'aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:hover:bg-brand',
          )}
        >
          {copyLabel}
        </button>
        {children}
      </div>
    </div>
  );
});
