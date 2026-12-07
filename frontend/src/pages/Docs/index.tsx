import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';
import DocsLayout from '@/layouts/DocsLayout';
import { DocsContent } from '@/pages/Docs/content';
import {
  CheckSection,
  CookiesSection,
  DomainSection,
  EventsSection,
  ExcludeSection,
  HoneypotSection,
  ReferenceSection,
  SpaSection,
} from '@/pages/Docs/sections/GuideSections';
import PasteScript from '@/pages/Docs/sections/PasteScript';
import { DocsSeo } from '@/pages/Docs/seo';
import { useStores } from '@/stores';

/**
 * 安装指南 `/docs/install-analytics-script`（设计稿 06，Flow v2 2026-12-03 产品负责人「加一个页面，将如何使用我们的 insight」）。
 * 版式 2026-12-07 抽成 `DocsLayout` 给五篇文档共用；「Goals & revenue」「Signed-in users」两节同日搬到各自的文档页。SEO 决定在 `DocsSeo`。
 *
 * 已登录的人看到的代码里直接填好自己站点的 ID：选哪个站点在这一层记（`#paste` 与 `#spa` 两处代码都要用），
 * 站点列表只在浏览器确认是已登录之后才去取；预渲染与访客看到的是占位符版。
 */
const Docs = observer(() => {
  const { auth, sites } = useStores();
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (auth.isLoggedIn) void sites.ensureLoaded();
  }, [auth.isLoggedIn, sites]);

  // 没选过就用第一个站点；选过的站点被删了（find 不到）也退回第一个
  const site = auth.isLoggedIn ? ((picked ? sites.find(picked) : undefined) ?? sites.sites[0]) : undefined;
  const siteId = site?.site_id ?? DocsContent.PLACEHOLDER_ID;

  return (
    <DocsLayout
      seo={DocsSeo}
      readMinutes={6}
      toc={DocsContent.TOC}
      lead={
        <p>
          To add Uvmeter to your website, paste one script tag into the <code>&lt;head&gt;</code> of every page. Within a minute your first
          visit shows up on the dashboard, already labelled clean, suspect, bot or crawler.
        </p>
      }
    >
      <PasteScript site={site} onPick={setPicked} />
      <CheckSection />
      <EventsSection />
      <SpaSection siteId={siteId} />
      <ExcludeSection />
      <HoneypotSection />
      <DomainSection />
      <CookiesSection />
      <ReferenceSection />
    </DocsLayout>
  );
});

export default Docs;
