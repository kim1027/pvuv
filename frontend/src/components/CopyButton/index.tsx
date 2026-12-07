import { observer } from 'mobx-react';
import type React from 'react';
import { ButtonStyle } from '@/components/Button';
import { Clipboard } from '@/core/ui/clipboard';
import { Cx } from '@/core/ui/cx';
import { useStores } from '@/stores';

interface CopyButtonProps {
  /** 要复制的字；null = 还不能复制（按钮变暗、`aria-disabled`）。 */
  value: string | null;
  /** 按钮上的字（「Copy link」「Copy results」）。 */
  label: string;
  /** 复制成功的 toast。 */
  copiedMessage: string;
  /** 剪贴板不可用时的 toast（各工具说法不同：链接能让人自己选中复制，图表结果不能）。 */
  failedMessage: string;
  /** 不能复制时说明为什么的那段字的 id（挂 `aria-describedby`，读屏能听到）。 */
  describedBy?: string;
}

/**
 * 工具卡上唯一的主按钮「复制」（KitV2 09 ResultBox 的 primary rule，2026-12-07 从 `ResultBox` 抽出，T2 / T3 计算器的「Copy results」共用）：
 * 还不能复制时**不藏起来**，变暗并 `aria-disabled` —— 不用 `disabled`：禁用的按钮拿不到焦点，读屏用户就听不到它为什么不能按。
 * 复制成功报 toast（成功用 toast，是本站规则）；剪贴板不可用时提示，不假装成功（`Clipboard`）。
 */
export const CopyButton: React.FC<CopyButtonProps> = observer(({ value, label, copiedMessage, failedMessage, describedBy }) => {
  const { ui } = useStores();
  const copy = async () => {
    if (!value) return;
    const copied = await Clipboard.write(value);
    ui.toast(copied ? copiedMessage : failedMessage);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-disabled={value ? undefined : true}
      aria-describedby={value ? undefined : describedBy}
      // 变暗写成 aria-disabled: 变体：变体类排在普通类之后，才压得住 ButtonStyle 里的 cursor-pointer 与悬停色
      className={Cx.join(ButtonStyle.of('primary', 'l'), 'aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:hover:bg-brand')}
    >
      {label}
    </button>
  );
});
