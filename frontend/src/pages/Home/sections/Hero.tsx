import { type MessageDescriptor, useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { LlmsMarkup } from '@/core/prerender/domain';
import { SiteConfig } from '@/core/site/config';
import { VerdictMeta } from '@/core/stats/verdict';
import EntryLink from '@/layouts/PublicLayout/EntryLink';

/**
 * 首屏示意卡的数（明确标 SAMPLE DATA，不冒充真实客户数据）。设计稿 01（2026-12-07 改版）里这几个数互相对得上：
 * 11,282 个真人 pageview 约来自 7,435 个真人访客，Signup 342 = 其中 4.6%，Purchase 58 单 = $1,682，另有 21 次来自机器人的转化没算。
 * 数字是示意卡的画面、写死成英文写法（各语言同一张卡）；目标名是示意的字，在语言包 `home.hero.sample.*`。
 */
class HeroSample {
  static readonly HUMAN_PAGEVIEWS = '11,282';
  static readonly NOT_COUNTED = '1,198';
  static readonly SHARES: Record<string, number> = { clean: 90.4, suspect: 4.1, bot: 3.6, crawler: 1.9 };
  static readonly GOALS: ReadonlyArray<{ name: MessageDescriptor; value: string }> = [
    { name: { id: 'home.hero.sample.signup' }, value: '342 · 4.6%' },
    { name: { id: 'home.hero.sample.purchase' }, value: '58 · $1,682' },
  ];
}

/**
 * 首屏（设计稿 01 Home，2026-12-07 改版）：唯一的 H1（主词 web analytics + conversion tracking）+ 两句直接回答 + 主按钮；
 * 右边是一张示意卡（流量质量 + 转化目标，标 SAMPLE DATA），硬阴影是主色（brand 填充色）。
 *
 * 改版前的 H1 是「Protect your AdSense account from invalid traffic」：广告防护还没做，首屏却拿它当承诺；
 * 2026-12-07 用户「AdSense 先不提，等我们把功能上了」，主词改成已经做好的统计 + 转化（选词 `docs/seo/2026-12-07-en-home-longtail-serp.md` §4.3）。
 * 示意卡右上那个数从「Kept away from your ads」改成「Not counted」，底部从「TOP SIGNALS」换成目标（转化是这一页的另一半主词）。
 * 文案在语言包 `home.hero.*`。
 */
const Hero = () => {
  const intl = useIntl();
  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-6 pt-[72px] pb-14">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
        <Kicker>{intl.formatMessage({ id: 'home.hero.kicker' })}</Kicker>
        <h1 className="m-0 font-display text-[52px] leading-[1.05] font-bold tracking-[-0.03em] text-ink max-sm:text-[38px]">
          {intl.formatMessage({ id: 'home.hero.title' })}
        </h1>
        {/* 首段两句就是 GEO 的直接回答：第一句说是什么、怎么做到，第二句带上 conversion analysis（不进 title：太长，且它的第一页是指南） */}
        <p className="m-0 max-w-[580px] text-[17px] leading-relaxed">{intl.formatMessage({ id: 'home.hero.lead' }, { brand: SiteConfig.NAME })}</p>
        <div className="flex flex-wrap gap-3">
          <EntryLink className={`${ButtonStyle.of('primary', 'l')} no-underline hover:text-on-brand`}>
            {intl.formatMessage({ id: 'home.startFree' })}
          </EntryLink>
          <a href="#how" className={`${ButtonStyle.of('ghost', 'l')} no-underline hover:text-ink`}>
            {intl.formatMessage({ id: 'home.hero.seeHow' })}
          </a>
        </div>
        {/* v2：不做自托管（2026-12-03），v1 这句「数据在你自己的 Cloudflare 账号和数据库」作废，改报免费额度 */}
        <p className="m-0 text-[13px] text-muted">
          {intl.formatMessage({ id: 'home.hero.note' }, { pageviews: PlanCatalog.pageviewsText(intl, PlanCatalog.free()) })}
        </p>
      </div>

      {/* 示意卡整块不进 Markdown 版（LlmsMarkup）：假数字读成文字，AI 引擎会当成真实数据引用 */}
      <figure {...LlmsMarkup.SKIP} className="m-0 min-w-0 flex-[1_1_420px]">
        <div className="flex flex-col gap-[18px] rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.1em] text-muted">{intl.formatMessage({ id: 'home.hero.sample.kicker' })}</span>
            <Tag>{intl.formatMessage({ id: 'home.hero.sample.tag' })}</Tag>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-muted">{intl.formatMessage({ id: 'home.hero.sample.human' })}</span>
              <span className="font-display text-[34px] font-bold tracking-[-0.02em] text-ink">{HeroSample.HUMAN_PAGEVIEWS}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-muted">{intl.formatMessage({ id: 'home.hero.sample.notCounted' })}</span>
              <span className="font-display text-[34px] font-bold tracking-[-0.02em] text-ink">{HeroSample.NOT_COUNTED}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <div role="img" aria-label={intl.formatMessage({ id: 'home.hero.sample.qualityLabel' }, HeroSample.SHARES)} className="flex h-3.5 gap-0.5">
              {VerdictMeta.ORDER.map((look, i) => (
                <div
                  key={look.verdict}
                  className={`${look.swatch} ${i === 0 ? 'rounded-l' : ''} ${i === VerdictMeta.ORDER.length - 1 ? 'rounded-r' : ''}`}
                  style={{ flex: `${HeroSample.SHARES[look.verdict]} 1 0` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3.5 text-xs">
              {VerdictMeta.ORDER.map((look) => (
                <span key={look.verdict} className="inline-flex items-center gap-1.5">
                  <span className={`size-2.5 rounded-[3px] ${look.swatch}`} />
                  {intl.formatMessage(look.name)} {HeroSample.SHARES[look.verdict]}%
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-line2 pt-3.5 text-[13px]">
            <span className="font-mono text-[10px] tracking-[0.1em] text-muted">{intl.formatMessage({ id: 'home.hero.sample.goals' })}</span>
            {HeroSample.GOALS.map((goal) => (
              <div key={goal.value} className="flex justify-between gap-3">
                <span>{intl.formatMessage(goal.name)}</span>
                <span className="font-mono text-ink">{goal.value}</span>
              </div>
            ))}
            <span className="text-xs text-muted">{intl.formatMessage({ id: 'home.hero.sample.botConversions' })}</span>
          </div>
        </div>
        <figcaption className="mt-3.5 text-xs text-muted">{intl.formatMessage({ id: 'home.hero.sample.caption' })}</figcaption>
      </figure>
    </section>
  );
};

export default Hero;
