import { createFileRoute } from '@tanstack/react-router';
import { AuthDocumentTitle } from '@/components/AuthLayout/document-title';
import VerifyEmail from '@/pages/VerifyEmail';
import { RouteGuards } from '@/routes/-guards';

/**
 * `/verify-email#token=…`：确认信里的链接（设计稿 02m / 02n，2026-12-05）。确认即登录。不限游客：在别的账号登录着时
 * 点了确认链接，换成刚确认的这个账号（与点 Google 登录同理）。只在浏览器渲染，不收录。渲染前准备界面语言。
 */
export const Route = createFileRoute('/verify-email')({
  ssr: false,
  beforeLoad: RouteGuards.prepareLocale,
  head: () => AuthDocumentTitle.head('verify'),
  component: VerifyEmail,
});
