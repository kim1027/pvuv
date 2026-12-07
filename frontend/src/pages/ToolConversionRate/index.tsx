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
import RateCalcCard from '@/pages/ToolConversionRate/calculator/RateCalcCard';
import { ToolConversionRateContent } from '@/pages/ToolConversionRate/content';
import FormulaSection from '@/pages/ToolConversionRate/sections/FormulaSection';
import InUvmeterSection from '@/pages/ToolConversionRate/sections/InUvmeterSection';
import ScenarioSection from '@/pages/ToolConversionRate/sections/ScenarioSection';
import SessionsSection from '@/pages/ToolConversionRate/sections/SessionsSection';
import { ToolConversionRateSeo } from '@/pages/ToolConversionRate/seo';
import { useStores } from '@/stores';

/**
 * 免费工具页「转化率计算器」`/conversion-rate-calculator`（设计稿 T3 `ToolConversionRate`，版本 `1796634678-b5fd`，2026-12-07 用户「确认」）。
 * 首屏计算器 · 公式 · 按访客还是按会话（含机器人怎样带偏）· 四个目标配方 · 在 Uvmeter 里看（W5 操作步骤）· 本页问答 · 链出 · 收尾。
 * SEO 在 `ToolConversionRateSeo`。进来的链接：页脚 TOOLS 栏、首页 #conversions 下的一行、目标文档 #counting 的一行、T2 的 Related 与问答。
 *
 * 公开页是访客视图：计算器初始是空的，预渲染与实时 SSR 一致；离开页面时清掉（`RateCalcStore.dispose`）。
 */
const ToolConversionRate = () => {
  const { rateCalc } = useStores();
  const intl = useIntl();
  useEffect(() => rateCalc.dispose, [rateCalc]);
  const brand = { brand: SiteConfig.NAME };

  return (
    <PublicLayout current="tools">
      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-auto flex-col gap-12 px-6 pt-9 pb-[72px]">
        <ToolHero
          id={ToolConversionRateContent.TOOL_ID}
          name={ToolConversionRateSeo.navName(intl)}
          h1={ToolConversionRateSeo.h1(intl)}
          lead={<FormattedMessage id="tools.rate.intro.lead" values={brand} />}
        >
          <RateCalcCard />
        </ToolHero>
        <FormulaSection />
        <SessionsSection />
        {ToolConversionRateContent.SCENARIOS.map((scenario) => (
          <ScenarioSection key={scenario.id} scenario={scenario} />
        ))}
        <InUvmeterSection />
        <ToolFaq title={intl.formatMessage({ id: 'tools.rate.faq.title' })} items={ToolConversionRateContent.faq(intl, SiteConfig.NAME)} />
        <ToolRelated
          cards={[
            {
              to: DocsCatalog.GOALS.path,
              title: intl.formatMessage({ id: 'tools.rate.related.goals.title' }),
              text: intl.formatMessage({ id: 'tools.rate.related.goals.text' }),
            },
            {
              to: ToolCatalog.FUNNEL_CALCULATOR.path,
              title: intl.formatMessage({ id: 'tools.rate.related.funnel.title' }),
              text: intl.formatMessage({ id: 'tools.rate.related.funnel.text' }),
            },
            {
              to: DocsCatalog.INSTALL.path,
              title: intl.formatMessage({ id: 'tools.rate.related.install.title' }),
              text: <FormattedMessage id="tools.rate.related.install.text" />,
            },
            {
              to: '/',
              title: intl.formatMessage({ id: 'tools.rate.related.home.title' }),
              text: intl.formatMessage({ id: 'tools.rate.related.home.text' }, brand),
            },
          ]}
        />
        <ClosingBand
          title={intl.formatMessage({ id: 'tools.rate.closing.title' })}
          text={intl.formatMessage({ id: 'tools.rate.closing.text' }, { ...brand, pageviews: PlanCatalog.pageviewsText(PlanCatalog.free()) })}
          action={intl.formatMessage({ id: 'tools.common.closingAction' })}
        />
      </main>
    </PublicLayout>
  );
};

export default ToolConversionRate;
