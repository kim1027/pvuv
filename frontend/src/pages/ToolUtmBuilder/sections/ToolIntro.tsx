import { Link } from '@tanstack/react-router';
import { Kicker } from '@/components/Card';
import { SiteConfig } from '@/core/site/config';
import UtmBuilderCard from '@/pages/ToolUtmBuilder/builder/UtmBuilderCard';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import { ToolUtmBuilderSeo } from '@/pages/ToolUtmBuilder/seo';

/**
 * 首屏（设计稿 T1 `#tool`）：面包屑 · FREE TOOL · 唯一的 H1 · 两句直接回答（GEO：这页给你什么、怎么做到；AI 摘取与精选摘要都摘这一段）· 生成器。
 * 首段带同义词 UTM link generator（选词存档 §2.4）与渠道名单，`.md` 里靠这一段说清工具做什么（生成器本身不进 `.md`）。
 */
const ToolIntro = () => (
  <header id={ToolUtmBuilderContent.TOOL_ID} className="flex flex-col gap-6">
    <div className="flex max-w-[820px] flex-col gap-3.5">
      <nav aria-label="Breadcrumb" className="flex gap-2 text-[13px] text-muted">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span className="text-body">{ToolUtmBuilderSeo.NAME}</span>
      </nav>
      <Kicker>Free tool</Kicker>
      <h1 className="m-0 font-display text-[44px] leading-[1.08] font-bold tracking-[-0.03em] text-ink max-md:text-[34px]">
        {ToolUtmBuilderSeo.H1}
      </h1>
      <p className="m-0 text-[17px] leading-[1.65]">
        This free UTM builder (a UTM link generator) adds <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code> to any
        page address and gives you the tagged link to copy. It also shows which channel {SiteConfig.NAME} will count the visit in — Paid, Email,
        Social, AI, Search or Referral — with the same rules as the Sources report.
      </p>
    </div>
    <UtmBuilderCard />
  </header>
);

export default ToolIntro;
