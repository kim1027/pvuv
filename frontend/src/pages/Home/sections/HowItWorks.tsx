import { Link } from '@tanstack/react-router';
import type React from 'react';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/**
 * 三步（设计稿 01 Home，2026-12-07 改版）。H2 写成人会问的问题（GEO：H2 按人怎么问来写）。
 * 改版前第 3 步是「Load ads only for trusted visitors」（广告防护，SOON）：2026-12-07 用户「AdSense 先不提」，换成已上线的转化分析，
 * 三步都已上线，所以不再有 SOON 标记。
 * Flow v2：第 1 步不说「no cookies banner tricks」（insight.js 确实种一个一方 cookie，见隐私政策），链到安装指南。
 */
class HowSteps {
  static readonly STEPS: ReadonlyArray<{ n: string; title: string; text: React.ReactNode }> = [
    {
      n: '01',
      title: 'Add one script tag',
      text: (
        <>
          Paste the snippet into your site’s head. It reports pageviews, your events and a few yes/no browser signals — never raw
          fingerprints. The <Link to={DocsCatalog.INSTALL.path}>install guide</Link> covers every setup.
        </>
      ),
    },
    {
      n: '02',
      title: 'Every visit gets a verdict',
      text: 'A 0–100 score and a verdict: clean, suspect, bot or crawler. Only clean visits count; the rest are listed beside them, not thrown away.',
    },
    {
      n: '03',
      title: 'Measure what converts',
      text: 'Turn signups and purchases into goals, line up the steps into a funnel, and see which sources and campaigns bring people who stay.',
    },
  ];
}

const HowItWorks = () => (
  <section id="how" className="border-y border-line bg-surface">
    <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-16">
      <SectionHeading
        kicker="How it works"
        title={`How does ${SiteConfig.NAME} work?`}
        lead="Add one script tag. Every pageview is checked before it reaches a report, and goals, funnels and retention are worked out from the same human-only visits."
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {HowSteps.STEPS.map((step) => (
          <div key={step.n} className="flex flex-col gap-2.5 rounded-card border border-line bg-ground p-6">
            <span className="font-mono text-xs text-brand-text">{step.n}</span>
            <h3 className="m-0 font-display text-xl font-bold text-ink">{step.title}</h3>
            <p className="m-0 text-sm leading-relaxed">{step.text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
