import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { SiteConfig } from '@/core/site/config';
import ClosingBand from '@/layouts/PublicLayout/ClosingBand';
import PublicLayout from '@/layouts/PublicLayout';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import ChannelRulesSection from '@/pages/ToolUtmBuilder/sections/ChannelRulesSection';
import FaqSection from '@/pages/ToolUtmBuilder/sections/FaqSection';
import RelatedSection from '@/pages/ToolUtmBuilder/sections/RelatedSection';
import ScenarioSection from '@/pages/ToolUtmBuilder/sections/ScenarioSection';
import ToolIntro from '@/pages/ToolUtmBuilder/sections/ToolIntro';
import WhereSection from '@/pages/ToolUtmBuilder/sections/WhereSection';
import { useStores } from '@/stores';

/**
 * 免费工具页「UTM 生成器」`/utm-builder`（设计稿 T1 `ToolUtmBuilder`，版本 `1796628523-cca9`；2026-12-07 用户「4 做，其他的按建议」：
 * 每个长尾词一张真能用的工具页）。内容门槛照系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b：
 * 首屏工具 · 渠道怎么判 · 五个投放场景（各配参数表、链接与渠道）· 在 Uvmeter 里去哪看（W5 操作步骤）· 本页问答 · 链出 · 收尾。
 * SEO 在 `ToolUtmBuilderSeo`；进来的链接：页脚 TOOLS 栏（每个公开页都有）。
 *
 * 公开页是访客视图：生成器的初始状态是空的，预渲染与实时 SSR 一致；离开页面时清掉生成器（`UtmBuilderStore.dispose`）。
 * 刻意没做（设计稿文件头）：另外三张还没做的工具的「即将推出」列表、工具总览页、注册墙、竞品名。
 */
const ToolUtmBuilder = () => {
  const { utmBuilder } = useStores();
  const intl = useIntl();
  useEffect(() => utmBuilder.dispose, [utmBuilder]);

  return (
    <PublicLayout current="tools">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-12 px-6 pt-9 pb-[72px]">
        <ToolIntro />
        <ChannelRulesSection />
        {ToolUtmBuilderContent.SCENARIOS.map((scenario) => (
          <ScenarioSection key={scenario.id} scenario={scenario} />
        ))}
        <WhereSection />
        <FaqSection />
        <RelatedSection />
        <ClosingBand
          title={intl.formatMessage({ id: 'tools.utm.closing.title' })}
          text={intl.formatMessage(
            { id: 'tools.utm.closing.text' },
            { brand: SiteConfig.NAME, pageviews: PlanCatalog.pageviewsText(PlanCatalog.free()) },
          )}
          action={intl.formatMessage({ id: 'tools.utm.closing.action' })}
        />
      </main>
    </PublicLayout>
  );
};

export default ToolUtmBuilder;
