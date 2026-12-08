import type React from 'react';
import { useEffect, useRef } from 'react';

export interface PopoverProps {
  /** 菜单开着没有（开关状态在调用方手里：选一项后关、再点按钮关都是调用方的事）。 */
  open: boolean;
  /** 点到外面、按 Esc 时调。 */
  onClose: () => void;
  /** 展开按钮：按 Esc 关掉后焦点回到它。 */
  trigger: React.RefObject<HTMLButtonElement | null>;
  /** 展开按钮与菜单本身（菜单定位相对这一层：`absolute top-[calc(100%+6px)] right-0`）。 */
  children: React.ReactNode;
}

/**
 * 顶条上点开的小菜单的外壳（W2 主题切换、W0 账号菜单）：一层 `relative inline-flex` 包住按钮与菜单，开着时点到这一层以外、
 * 或按 Esc 就关（Esc 后焦点回到按钮）。
 *
 * 2026-12-07 i18n 第 3 期从 `ThemeToggle` 抽出来：顶条账号菜单（Language）要同一套关闭规则（设计稿 W0「菜单与主题菜单（W2）同一套样式，
 * 一次只开一个」）。「一次只开一个」靠的正是这里：点另一个菜单的按钮就是点到了这一层以外，这一个先关。
 * 只管关闭，不管键盘漫游：两处都是「展开按钮 + 一组按钮」而不是 `role="menu"`（理由见 `ThemeToggle`）。
 */
export const Popover: React.FC<PopoverProps> = ({ open, onClose, trigger, children }) => {
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (wrapper.current?.contains(event.target as Node)) return;
      onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onClose();
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, trigger]);

  return (
    <div ref={wrapper} className="relative inline-flex">
      {children}
    </div>
  );
};
