import { createFileRoute } from '@tanstack/react-router';
import Home from '@/pages/Home';
import { HomeSeo } from '@/pages/Home/seo';

/** `/zh`：中文首页（与 `routes/index.tsx` 同一个页面组件；语言包由外壳 `routes/zh.tsx` 备好）。 */
export const Route = createFileRoute('/zh/')({
  head: () => HomeSeo.head('zh'),
  component: Home,
});
