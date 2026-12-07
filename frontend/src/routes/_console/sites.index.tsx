import { createFileRoute } from '@tanstack/react-router';
import { ConsoleDocumentTitle } from '@/layouts/ConsoleLayout/document-title';
import Sites from '@/pages/Sites';

/** `/sites`：站点列表（设计稿 03）。标题与页面的 H1 同名。 */
export const Route = createFileRoute('/_console/sites/')({
  head: () => ({ meta: [{ title: ConsoleDocumentTitle.of({ id: 'sites.list.title' }) }] }),
  component: Sites,
});
