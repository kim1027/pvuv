import type React from 'react';
import { type MessageDescriptor, useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/**
 * 三步（设计稿 01 Home，2026-12-07 改版）。H2 写成人会问的问题（GEO：H2 按人怎么问来写）。
 * 改版前第 3 步是「Load ads only for trusted visitors」（广告防护，SOON）：2026-12-07 用户「AdSense 先不提」，换成已上线的转化分析，
 * 三步都已上线，所以不再有 SOON 标记。
 * Flow v2：第 1 步不说「no cookies banner tricks」（insight.js 确实种一个一方 cookie，见隐私政策），链到安装指南。
 * 文案在语言包 `home.how.*`；第 1 步句中的 `<link>` 是安装指南。
 */
class HowSteps {
  static readonly STEPS: ReadonlyArray<{ n: string; title: MessageDescriptor; text: MessageDescriptor }> = [
    { n: '01', title: { id: 'home.how.step1.title' }, text: { id: 'home.how.step1.text' } },
    { n: '02', title: { id: 'home.how.step2.title' }, text: { id: 'home.how.step2.text' } },
    { n: '03', title: { id: 'home.how.step3.title' }, text: { id: 'home.how.step3.text' } },
  ];
}

const HowItWorks = () => {
  const intl = useIntl();
  const values = { link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.INSTALL.path}>{chunks}</Link> };
  return (
    <section id="how" className="border-y border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-16">
        <SectionHeading
          kicker={intl.formatMessage({ id: 'home.how.kicker' })}
          title={intl.formatMessage({ id: 'home.how.title' }, { brand: SiteConfig.NAME })}
          lead={intl.formatMessage({ id: 'home.how.lead' })}
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {HowSteps.STEPS.map((step) => (
            <div key={step.n} className="flex flex-col gap-2.5 rounded-card border border-line bg-ground p-6">
              <span className="font-mono text-xs text-brand-text">{step.n}</span>
              <h3 className="m-0 font-display text-xl font-bold text-ink">{intl.formatMessage(step.title)}</h3>
              <p className="m-0 text-sm leading-relaxed">{intl.formatMessage(step.text, values)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
