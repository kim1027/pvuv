import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import ResetPassword from '@/pages/ResetPassword';
import { RouteGuards } from '@/routes/-guards';

/**
 * `/reset-password#token=…`：重设信里的链接（设计稿 02q / 02r，2026-12-05）。不限游客：已登录的人点了重设信也该能设密码
 * （设完会登出其它设备）。只在浏览器渲染，不收录。渲染前准备界面语言（中文重设信点进来是中文页）。
 */
export const Route = createFileRoute('/reset-password')({
  ssr: false,
  beforeLoad: RouteGuards.prepareLocale,
  head: () => AuthDocumentTitle.head('reset'),
  component: ResetPassword,
});
