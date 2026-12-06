import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useRef } from 'react';
import type { TurnstileHandle } from '@/core/auth/turnstile';
import { useStores } from '@/stores';

/**
 * Cloudflare Turnstile 小部件的位置（设计稿 02s：Cloudflare 要人确认时出现在提交按钮上方）。「interaction-only」模式下
 * 平时是空的，不占地方；真出现时是 Cloudflare 自己的控件，只能选主题，跟着页面的浅色 / 深色。
 *
 * 换主题不重画：Cloudflare 的控件渲染后改不了主题，挂载时取一次就够（这个控件极少出现）。
 * @param handle 页面持有的令牌句柄（`TurnstileHandle`），提交时向它要令牌
 * @param action 表单名（`sign-in` / `sign-up` / `forgot` / `resend`），Cloudflare 面板与后端日志按它区分
 */
export const Turnstile: React.FC<{ handle: TurnstileHandle; action: string }> = observer(({ handle, action }) => {
  const { theme } = useStores();
  const ref = useRef<HTMLDivElement>(null);

  // 依赖里刻意没有 theme.mode：只在挂载时渲染一次（见上：主题变了也不重画）
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    void handle.mount(el, action, theme.mode);
    return () => handle.unmount();
  }, [handle, action]);

  return <div ref={ref} className="empty:hidden" />;
});
