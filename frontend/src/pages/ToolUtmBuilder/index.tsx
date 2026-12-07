import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import ToolLayout from '@/layouts/ToolLayout';
import ToolClosing from '@/layouts/ToolLayout/ToolClosing';
import ToolFaq from '@/layouts/ToolLayout/ToolFaq';
import ToolHero from '@/layouts/ToolLayout/ToolHero';
import ToolRelated from '@/layouts/ToolLayout/ToolRelated';
import UtmBuilderCard from '@/pages/ToolUtmBuilder/builder/UtmBuilderCard';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import ChannelRulesSection from '@/pages/ToolUtmBuilder/sections/ChannelRulesSection';
import ScenarioSection from '@/pages/ToolUtmBuilder/sections/ScenarioSection';
import WhereSection from '@/pages/ToolUtmBuilder/sections/WhereSection';
import { ToolUtmBuilderSeo } from '@/pages/ToolUtmBuilder/seo';
import { useStores } from '@/stores';

/**
 * 免费工具页「UTM 生成器」`/utm-builder`（设计稿 T1 `ToolUtmBuilder`，版本 `1796628523-cca9`；2026-12-07 用户「4 做，其他的按建议」：
 * 每个长尾词一张真能用的工具页）。内容门槛照系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b：
 * 首屏工具 · 渠道怎么判 · 五个投放场景（各配参数表、链接与渠道）· 在 Uvmeter 里去哪看（W5 操作步骤）· 本页问答 · 链出 · 收尾。
 * SEO 在 `ToolUtmBuilderSeo`；进来的链接：页脚 TOOLS 栏（每个公开页都有）。
 *
 * 首屏、问答、Related、收尾用 `layouts/ToolLayout` 的共用件（2026-12-07 从本页原来的 `ToolIntro` / `FaqSection` / `RelatedSection` 合过去，
 * 公开产物与合并前逐字一致）。首段带同义词 UTM link generator（选词存档 §2.4）与渠道名单，`.md` 里靠这一段说清工具做什么（生成器本身不进 `.md`）。
 *
 * 公开页是访客视图：生成器的初始状态是空的，预渲染与实时 SSR 一致；离开页面时清掉生成器（`UtmBuilderStore.dispose`）。
 * 刻意没做（设计稿文件头）：另外三张还没做的工具的「即将推出」列表、工具总览页、注册墙、竞品名。
 */
const ToolUtmBuilder = () => {
  const { utmBuilder } = useStores();
  const intl = useIntl();
  useEffect(() => utmBuilder.dispose, [utmBuilder]);

  return (
    <ToolLayout>
      <ToolHero
        id={ToolUtmBuilderContent.TOOL_ID}
        name={ToolUtmBuilderSeo.navName(intl)}
        h1={ToolUtmBuilderSeo.h1(intl)}
        lead={<FormattedMessage id="tools.utm.intro.lead" values={{ brand: SiteConfig.NAME }} />}
      >
        <UtmBuilderCard />
      </ToolHero>
      <ChannelRulesSection />
      {ToolUtmBuilderContent.SCENARIOS.map((scenario) => (
        <ScenarioSection key={scenario.id} scenario={scenario} />
      ))}
      <WhereSection />
      <ToolFaq title={intl.formatMessage({ id: 'tools.utm.faq.title' })} items={ToolUtmBuilderContent.faq(intl)} />
      {/* 卡上的字是设计稿的（锚文本带对方的主词：traffic sources report、add the analytics script to your website、首页的
          web analytics and conversion tracking），不用 `DocsCatalog` 的短名 */}
      <ToolRelated
        wide
        cards={[
          {
            to: DocsCatalog.TRAFFIC.path,
            title: intl.formatMessage({ id: 'tools.utm.related.traffic.title' }),
            text: intl.formatMessage({ id: 'tools.utm.related.traffic.text' }),
          },
          {
            to: DocsCatalog.INSTALL.path,
            title: intl.formatMessage({ id: 'tools.utm.related.install.title' }),
            text: intl.formatMessage({ id: 'tools.utm.related.install.text' }),
          },
          {
            to: '/',
            title: intl.formatMessage({ id: 'tools.utm.related.home.title' }),
            text: intl.formatMessage({ id: 'tools.utm.related.home.text' }),
          },
        ]}
      />
      <ToolClosing title={{ id: 'tools.utm.closing.title' }} text={{ id: 'tools.utm.closing.text' }} />
    </ToolLayout>
  );
};

export default ToolUtmBuilder;
