import { createFileRoute } from '@tanstack/react-router';
import { AppLocale } from '@/core/locale';
import { SiteConfig } from '@/core/site/config';
import NotFound from '@/pages/NotFound';

/** 认不出的地址（Worker 对这些路径回 404 状态码，见 worker.ts）。标题按界面语言（语言包 `common.notFound.documentTitle`）。 */
export const Route = createFileRoute('/$')({
  ssr: false,
  head: () => ({
    meta: [
      { title: AppLocale.intl().formatMessage({ id: 'common.notFound.documentTitle' }, { brand: SiteConfig.NAME }) },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: NotFound,
});
