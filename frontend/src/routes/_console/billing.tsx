import { createFileRoute } from '@tanstack/react-router';
import { SiteConfig } from '@/core/site/config';
import Billing from '@/pages/Billing';

/**
 * `/billing`：Plan & usage（设计稿 10 / 10j–10l）。地址与后端 `CheckoutService::SUCCESS_PATH` 强耦合（付完款回到这里），改了要一起改。
 */
export const Route = createFileRoute('/_console/billing')({
  head: () => ({ meta: [{ title: `Plan & usage — ${SiteConfig.NAME}` }] }),
  component: Billing,
});
