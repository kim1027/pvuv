import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import ClosingBand from '@/layouts/PublicLayout/ClosingBand';
import PublicLayout from '@/layouts/PublicLayout';
import ToolFaq from '@/layouts/ToolLayout/ToolFaq';
import ToolHero from '@/layouts/ToolLayout/ToolHero';
import ToolRelated from '@/layouts/ToolLayout/ToolRelated';
import FunnelCalcCard from '@/pages/ToolFunnelCalculator/calculator/FunnelCalcCard';
import { ToolFunnelCalculatorContent } from '@/pages/ToolFunnelCalculator/content';
import BuildSection from '@/pages/ToolFunnelCalculator/sections/BuildSection';
import FormulasSection from '@/pages/ToolFunnelCalculator/sections/FormulasSection';
import ScenarioSection from '@/pages/ToolFunnelCalculator/sections/ScenarioSection';
import { ToolFunnelCalculatorSeo } from '@/pages/ToolFunnelCalculator/seo';
import { useStores } from '@/stores';

/**
 * 免费工具页「漏斗计算器」`/conversion-funnel-calculator`（设计稿 T2 `ToolFunnelCalculator`，版本 `1796634678-b5fd`，2026-12-07 用户「确认」）。
 * 首屏计算器 · 算式（How is funnel drop-off calculated?）· 四个漏斗配方（各配步骤表、要发的事件与 SAMPLE 数字）·
 * 在 Uvmeter 里建出来（W5 操作步骤）· 本页问答 · 链出 · 收尾。SEO 在 `ToolFunnelCalculatorSeo`。
 * 进来的链接：页脚 TOOLS 栏、首页 #conversions 下的一行、漏斗文档建好之后的一行、T3 的 Related。
 *
 * 公开页是访客视图：计算器的初始状态是两行空的，预渲染与实时 SSR 一致；离开页面时清掉（`FunnelCalcStore.dispose`）。
 */
const ToolFunnelCalculator = () => {
  const { funnelCalc } = useStores();
  const intl = useIntl();
  useEffect(() => funnelCalc.dispose, [funnelCalc]);
  const brand = { brand: SiteConfig.NAME };

  return (
    <PublicLayout current="tools">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-12 px-6 pt-9 pb-[72px]">
        <ToolHero
          id={ToolFunnelCalculatorContent.TOOL_ID}
          name={ToolFunnelCalculatorSeo.navName(intl)}
          h1={ToolFunnelCalculatorSeo.h1(intl)}
          lead={<FormattedMessage id="tools.funnel.intro.lead" values={brand} />}
        >
          <FunnelCalcCard />
        </ToolHero>
        <FormulasSection />
        {ToolFunnelCalculatorContent.SCENARIOS.map((scenario) => (
          <ScenarioSection key={scenario.id} scenario={scenario} />
        ))}
        <BuildSection />
        <ToolFaq
          title={intl.formatMessage({ id: 'tools.funnel.faq.title' })}
          items={ToolFunnelCalculatorContent.faq(intl, SiteConfig.NAME)}
        />
        <ToolRelated
          cards={[
            {
              to: DocsCatalog.FUNNELS.path,
              title: intl.formatMessage({ id: 'tools.funnel.related.doc.title' }),
              text: intl.formatMessage({ id: 'tools.funnel.related.doc.text' }),
            },
            {
              to: ToolCatalog.RATE_CALCULATOR.path,
              title: intl.formatMessage({ id: 'tools.funnel.related.rate.title' }),
              text: intl.formatMessage({ id: 'tools.funnel.related.rate.text' }),
            },
            {
              to: DocsCatalog.GOALS.path,
              title: intl.formatMessage({ id: 'tools.funnel.related.goals.title' }),
              text: <FormattedMessage id="tools.funnel.related.goals.text" />,
            },
            {
              to: '/',
              title: intl.formatMessage({ id: 'tools.funnel.related.home.title' }),
              text: intl.formatMessage({ id: 'tools.funnel.related.home.text' }, brand),
            },
          ]}
        />
        <ClosingBand
          title={intl.formatMessage({ id: 'tools.funnel.closing.title' })}
          text={intl.formatMessage(
            { id: 'tools.funnel.closing.text' },
            { ...brand, pageviews: PlanCatalog.pageviewsText(PlanCatalog.free()) },
          )}
          action={intl.formatMessage({ id: 'tools.common.closingAction' })}
        />
      </main>
    </PublicLayout>
  );
};

export default ToolFunnelCalculator;
