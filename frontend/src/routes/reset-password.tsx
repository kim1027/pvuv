import { createFileRoute } from '@tanstack/react-router';
import { SiteConfig } from '@/core/site/config';
import ResetPassword from '@/pages/ResetPassword';

/**
 * `/reset-password#token=…`：重设信里的链接（设计稿 02q / 02r，2026-12-05）。不限游客：已登录的人点了重设信也该能设密码
 * （设完会登出其它设备）。只在浏览器渲染，不收录。
 */
export const Route = createFileRoute('/reset-password')({
  ssr: false,
  head: () => ({ meta: [{ title: `Set a new password — ${SiteConfig.NAME}` }, { name: 'robots', content: 'noindex' }] }),
  component: ResetPassword,
});
